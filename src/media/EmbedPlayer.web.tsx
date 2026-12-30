import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { MediaCard, MediaLoading } from './MediaCard';
import { openExternal } from '../web/openExternal';
import { IS_PREVIEW } from '../web/preview';
import { View } from 'react-native';
import { colors } from '../theme';
import type { MediaRef, PlayerEvent } from '../types';
import { adapterFor } from './registry';
import { initialPlayerState, isRevealed, playerReducer, type PlayerStatus } from './playerState';
import { APP_ORIGIN } from './common';
import { hasEmbedConsent, setEmbedConsent, subscribeEmbedConsent } from './embedConsent';
import { tiktokCommand, tiktokPlayerSrc, tiktokWebMessage } from './providers/tiktok';
import { youtubeWebCommand, youtubeWebFrame, youtubeWebListen, youtubeWebMessage } from './providers/youtube';

export const LOAD_TIMEOUT_MS = 20_000;
const YT_ORIGIN = 'https://www.youtube-nocookie.com';
const TT_ORIGIN = 'https://www.tiktok.com';

export interface PlayerMetric {
  kind: 'mount' | 'ready' | 'unmount' | 'error' | 'status';
  provider: string;
  id: string;
  ms?: number;
  status?: PlayerStatus;
  detail?: string;
}

interface Props {
  media: MediaRef;
  width: number;
  height: number;
  active: boolean;
  muted: boolean;
  loop?: boolean;
  onMutedChange?: (muted: boolean) => void;
  onStatus?: (s: PlayerStatus) => void;
  onMetric?: (m: PlayerMetric) => void;
}

/** URL-safe base64 of UTF-8 text (btoa-safe), used to hand the provider page to the sandbox host in the URL fragment. */
export function b64url(text: string): string {
  const bin = unescape(encodeURIComponent(text));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Where the iframe loads from. YouTube and TikTok: a plain cross-origin frame (no script of ours beside it; TikTok's player needs its own origin for storage, which an opaque
 * sandbox inherited into its nested frame took away, so it never rendered). Everything else: our static
 * sandbox host `/embed/frame.html`, loaded WITHOUT allow-same-origin, so third-party code runs in an opaque origin with no access to this site's
 * storage, cookies or DOM (browser security review, 2nd pass).
 */
export function embedFrameUrl(media: MediaRef, o: { origin: string; token: string; muted: boolean; loop: boolean }): { src: string; sandbox: string; kind: 'direct' | 'host' } | null {
  const adapter = adapterFor(media);
  if (media.provider === 'youtube') return { src: youtubeWebFrame(media.id, o), kind: 'direct', sandbox: 'allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox' };
  if (media.provider === 'tiktok') return { src: tiktokPlayerSrc(media.id, o.loop), kind: 'direct', sandbox: 'allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox' };
  const s = adapter.buildSource(media, { autoplay: false, muted: true, loop: o.loop });
  if (!s.html) return null;
  const html = s.html.split(APP_ORIGIN).join(o.origin);
  return { src: `/embed/frame.html#${b64url(JSON.stringify({ h: html, o: o.origin, t: o.token }))}`, kind: 'host', sandbox: 'allow-scripts allow-presentation allow-popups allow-popups-to-escape-sandbox' };
}

/**
 * Web player: a sandboxed official-embed iframe. Nothing loads from the provider until the viewer taps
 * "Play video" (consent is remembered per provider in this browser). Muted autoplay is attempted only after
 * consent; if the browser blocks it, the provider's own controls remain. We never try to bypass autoplay rules.
 */
export function EmbedPlayer({ media, width, height, active, muted, loop = true, onMutedChange, onStatus, onMetric }: Props) {
  const adapter = adapterFor(media);
  const caps = adapter.capabilities;
  const [consent, setConsent] = useState(() => hasEmbedConsent(media.provider));
  useEffect(() => { setConsent(hasEmbedConsent(media.provider)); return subscribeEmbedConsent(() => setConsent(hasEmbedConsent(media.provider))); }, [media.provider]);
  const [state, dispatch] = useReducer(playerReducer, muted, initialPlayerState);
  const [attempt, setAttempt] = useState(0);
  const frame = useRef<HTMLIFrameElement | null>(null);
  const token = useRef(Math.random().toString(36).slice(2));
  const t0 = useRef(Date.now());
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const origin = typeof location !== 'undefined' ? location.origin : APP_ORIGIN;

  const frameSpec = useMemo(() => embedFrameUrl(media, { origin, token: token.current, muted: true, loop }), [media, loop, origin]);

  const run = useCallback((cmd: 'play' | 'pause' | 'mute' | 'unmute') => {
    const w = frame.current?.contentWindow;
    if (!w || !frameSpec) return;
    try {
      if (frameSpec.kind === 'direct') { if (media.provider === 'tiktok') w.postMessage(tiktokCommand(cmd), TT_ORIGIN); else w.postMessage(youtubeWebCommand(cmd), YT_ORIGIN); }
      else w.postMessage({ fsCmd: cmd }, '*'); // the sandbox host has an opaque origin; it checks that we are its parent
    } catch { /* frame not ready */ }
  }, [frameSpec]);

  useEffect(() => {
    if (!consent) return;
    t0.current = Date.now();
    dispatch({ type: 'LOAD' });
    onMetric?.({ kind: 'mount', provider: media.provider, id: media.id });
    const timer = setTimeout(() => dispatch({ type: 'TIMEOUT' }), LOAD_TIMEOUT_MS);
    return () => { clearTimeout(timer); onMetric?.({ kind: 'unmount', provider: media.provider, id: media.id, ms: Date.now() - t0.current }); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [media.provider, media.id, attempt, consent]);

  useEffect(() => onStatus?.(state.status), [state.status, onStatus]);

  const handleEvent = useCallback((e: PlayerEvent) => {
    dispatch({ type: 'EVENT', event: e });
    if (e.type === 'ready') onMetric?.({ kind: 'ready', provider: media.provider, id: media.id, ms: Date.now() - t0.current });
    if (e.type === 'error') onMetric?.({ kind: 'error', provider: media.provider, id: media.id, detail: e.code });
    if (e.type === 'muted' && e.muted !== mutedRef.current) onMutedChange?.(e.muted);
  }, [media.provider, media.id, onMetric, onMutedChange]);

  useEffect(() => {
    const onMsg = (ev: MessageEvent) => {
      if (ev.source !== frame.current?.contentWindow) return;
      if (frameSpec?.kind === 'direct' && media.provider === 'tiktok') {
        if (ev.origin !== TT_ORIGIN) return;
        const raw = tiktokWebMessage(ev.data); const parsed = raw ? adapter.parseMessage(raw) : null;
        if (parsed) handleEvent(parsed);
        return;
      }
      if (frameSpec?.kind === 'direct') {
        if (ev.origin !== YT_ORIGIN) return;
        for (const e of youtubeWebMessage(ev.data)) handleEvent(e);
        return;
      }
      const m = ev.data as { fsEmbed?: string; d?: string } | null;
      if (!m || m.fsEmbed !== token.current || typeof m.d !== 'string') return;
      const parsed = adapter.parseMessage(m.d);
      if (parsed) handleEvent(parsed);
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [adapter, handleEvent, frameSpec, media.provider]);

  useEffect(() => {
    if (!isRevealed(state.status) || !caps.remotePlayPause) return;
    if (caps.remoteMute) run(muted ? 'mute' : 'unmute');
    run(active ? 'play' : 'pause');
  }, [active, muted, state.status === 'ready', caps.remotePlayPause, caps.remoteMute, run]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = () => openExternal(media.url);

  if (IS_PREVIEW) {
    return (
      <MediaCard width={width} height={height} testID="embed-preview" eyebrow="Private preview" title={`Watch on ${adapter.displayName}`}
        body={`This preview runs inside a viewer that blocks embedded players, so the video opens on ${adapter.displayName}. In the real web and mobile apps it plays right here after you tap Play.`}
        cta={`Open on ${adapter.displayName}`} onPress={open} />
    );
  }
  if (!consent || !frameSpec) {
    return (
      <MediaCard width={width} height={height} testID="embed-consent" eyebrow={`Hosted by ${adapter.displayName}`} title={`Play from ${adapter.displayName}`}
        body={`${adapter.displayName} may set cookies and see your IP address once the video loads. Nothing loads until you tap Play, and you will only be asked once. You can change this in Settings → Privacy.`}
        cta="Play video" onPress={() => { setEmbedConsent(media.provider, true); setConsent(true); }}
        secondary={{ label: `Open on ${adapter.displayName}`, onPress: open }} />
    );
  }
  if (state.status === 'unavailable' || state.status === 'error') {
    const gone = state.status === 'unavailable';
    return (
      <MediaCard width={width} height={height} icon={gone ? 'close' : 'help'} title={gone ? 'This post is no longer available' : "Couldn't load this post"}
        body={gone ? state.errorMessage ?? 'It may have been removed, made private, or its owner disabled embedding.' : typeof navigator !== 'undefined' && navigator.onLine === false ? 'You are offline. Videos need a connection; everything else in FaithScroll still works. Swipe up for the next story, or try again when you are back online.' : `${adapter.displayName} could not load this video${state.errorCode ? ` (${state.errorCode})` : ''}. Swipe up for the next story, or try again.`}
        cta={gone ? undefined : 'Try again'} onPress={gone ? undefined : () => setAttempt((n) => n + 1)}
        secondary={{ label: `Open on ${adapter.displayName}`, onPress: open }} />
    );
  }
  const revealed = isRevealed(state.status);
  return (
    <View style={{ width, height, backgroundColor: colors.mediaBg }}>
      {!revealed && <MediaLoading label={`Loading from ${adapter.displayName}…`} />}
      {React.createElement('iframe', {
        key: `${media.provider}:${media.id}:${attempt}`,
        ref: frame,
        title: `${adapter.displayName} video`,
        src: frameSpec.src,
        sandbox: frameSpec.sandbox,
        onLoad: () => { if (frameSpec.kind === 'direct' && media.provider === 'youtube') { const w = frame.current?.contentWindow; w?.postMessage(youtubeWebListen(), YT_ORIGIN); } },
        allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
        allowFullScreen: true,
        referrerPolicy: 'strict-origin-when-cross-origin',
        style: { width, height, border: 0, opacity: revealed ? 1 : 0, display: 'block', transition: 'opacity 350ms ease' },
      })}
    </View>
  );
}

