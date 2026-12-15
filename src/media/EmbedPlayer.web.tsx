import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, lazyStyles } from '../theme';
import type { MediaRef, PlayerEvent } from '../types';
import { adapterFor } from './registry';
import { initialPlayerState, isRevealed, playerReducer, type PlayerStatus } from './playerState';
import { APP_ORIGIN } from './common';
import { hasEmbedConsent, setEmbedConsent } from './embedConsent';

export const LOAD_TIMEOUT_MS = 20_000;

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

/** The same provider HTML the apps use, with a bridge so its posted events reach the page. */
export function webSrcDoc(html: string, origin: string, token: string): string {
  const bridge = `<script>window.ReactNativeWebView={postMessage:function(d){parent.postMessage({fsEmbed:${JSON.stringify(token)},d:d},${JSON.stringify(origin)});}};</script>`;
  return html.split(APP_ORIGIN).join(origin).replace(/<head>/i, '<head>' + bridge);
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
  const [state, dispatch] = useReducer(playerReducer, muted, initialPlayerState);
  const [attempt, setAttempt] = useState(0);
  const frame = useRef<HTMLIFrameElement | null>(null);
  const token = useRef(Math.random().toString(36).slice(2));
  const t0 = useRef(Date.now());
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const origin = typeof location !== 'undefined' ? location.origin : APP_ORIGIN;

  const srcDoc = useMemo(() => {
    const s = adapter.buildSource(media, { autoplay: false, muted: true, loop });
    return s.html ? webSrcDoc(s.html, origin, token.current) : null;
  }, [adapter, media, loop, origin]);

  const run = useCallback((cmd: Parameters<typeof adapter.commandScript>[0]) => {
    const js = adapter.commandScript(cmd);
    const w = frame.current?.contentWindow as (Window & { eval?: (s: string) => unknown }) | null | undefined;
    try { if (js && w?.eval) w.eval(js); } catch { /* frame not ready */ }
  }, [adapter]);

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
      const m = ev.data as { fsEmbed?: string; d?: string } | null;
      if (!m || m.fsEmbed !== token.current || ev.source !== frame.current?.contentWindow || typeof m.d !== 'string') return;
      const parsed = adapter.parseMessage(m.d);
      if (parsed) handleEvent(parsed);
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [adapter, handleEvent]);

  useEffect(() => {
    if (!isRevealed(state.status) || !caps.remotePlayPause) return;
    if (caps.remoteMute) run(muted ? 'mute' : 'unmute');
    run(active ? 'play' : 'pause');
  }, [active, muted, state.status === 'ready', caps.remotePlayPause, caps.remoteMute, run]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = () => { try { window.open(media.url, '_blank', 'noopener,noreferrer'); } catch { /* ignore */ } };

  if (!consent || !srcDoc) {
    return (
      <View style={[styles.fallback, { width, height }]} testID="embed-consent">
        <Text style={styles.fbTitle}>Play from {adapter.displayName}</Text>
        <Text style={styles.fbBody}>
          This video is hosted by {adapter.displayName}. Loading it connects your browser to {adapter.displayName}, which may set cookies or collect
          data under its own policy. Nothing is loaded until you choose.
        </Text>
        <Pressable style={styles.fbBtn} accessibilityRole="button" onPress={() => { setEmbedConsent(media.provider, true); setConsent(true); }}>
          <Text style={styles.fbBtnText}>Play video</Text>
        </Pressable>
        <Pressable onPress={open} accessibilityRole="link"><Text style={styles.fbLink}>Open on {adapter.displayName}</Text></Pressable>
      </View>
    );
  }
  if (state.status === 'unavailable' || state.status === 'error') {
    const gone = state.status === 'unavailable';
    return (
      <View style={[styles.fallback, { width, height }]}>
        <Text style={styles.fbTitle}>{gone ? 'This post is no longer available' : "Couldn't load this post"}</Text>
        <Text style={styles.fbBody}>{gone ? state.errorMessage ?? 'It may have been removed, made private, or its owner disabled embedding.' : `${adapter.displayName} player error${state.errorCode ? ` (${state.errorCode})` : ''}.`}</Text>
        {!gone && <Pressable style={styles.fbBtn} onPress={() => setAttempt((n) => n + 1)} accessibilityRole="button"><Text style={styles.fbBtnText}>Try again</Text></Pressable>}
        <Pressable onPress={open} accessibilityRole="link"><Text style={styles.fbLink}>Open on {adapter.displayName}</Text></Pressable>
      </View>
    );
  }
  const revealed = isRevealed(state.status);
  return (
    <View style={{ width, height, backgroundColor: '#000' }}>
      {!revealed && (
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          <ActivityIndicator color="#C9A24B" />
          <Text style={styles.loadingText}>Loading from {adapter.displayName}…</Text>
        </View>
      )}
      {React.createElement('iframe', {
        key: `${media.provider}:${media.id}:${attempt}`,
        ref: frame,
        title: `${adapter.displayName} video`,
        srcDoc,
        sandbox: 'allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox',
        allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
        allowFullScreen: true,
        referrerPolicy: 'strict-origin-when-cross-origin',
        style: { width, height, border: 0, opacity: revealed ? 1 : 0, display: 'block' },
      })}
    </View>
  );
}

const styles = lazyStyles(() => StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', gap: 8 },
  loadingText: { color: '#8C8678', fontSize: 12 },
  fallback: { backgroundColor: '#14120F', alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  fbTitle: { color: '#F3EBD8', fontSize: 16, fontWeight: '600', textAlign: 'center' },
  fbBody: { color: '#A39B87', fontSize: 13, textAlign: 'center', maxWidth: 360 },
  fbBtn: { backgroundColor: '#C9A24B', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 999, marginTop: 6 },
  fbBtnText: { color: colors.onGold, fontWeight: '700' },
  fbLink: { color: '#C9A24B', fontSize: 13, marginTop: 4 },
}));
