import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { colors, lazyStyles, radius, space, type } from '../theme';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import type { MediaRef, PlayerEvent } from '../types';
import { adapterFor } from './registry';
import { initialPlayerState, isRevealed, playerReducer, type PlayerStatus } from './playerState';
import { safeParseUrl, hostMatches } from './common';
import { APP_ORIGIN } from './common';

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
  /** True only for the post that is >50% visible. Inactive players are paused (or unmounted by the parent). */
  active: boolean;
  muted: boolean;
  loop?: boolean;
  onMutedChange?: (muted: boolean) => void;
  onStatus?: (s: PlayerStatus) => void;
  onMetric?: (m: PlayerMetric) => void;
}

/**
 * Provider-agnostic player. The WebView fills the media rectangle exactly; nothing in this
 * component or its parents may be drawn over it (provider terms forbid obscuring controls/attribution).
 */
export function EmbedPlayer({ media, width, height, active, muted, loop = true, onMutedChange, onStatus, onMetric }: Props) {
  const adapter = adapterFor(media);
  const caps = adapter.capabilities;
  const [state, dispatch] = useReducer(playerReducer, muted, initialPlayerState);
  const [attempt, setAttempt] = useState(0);
  // react-native-webview 14 typings reject a typed ref under React 19 types; only injectJavaScript is needed.
  const webRef = useRef<{ injectJavaScript(js: string): void } | null>(null);
  const t0 = useRef(Date.now());
  const activeRef = useRef(active);
  const mutedRef = useRef(muted);
  activeRef.current = active;
  mutedRef.current = muted;

  // Build source once per media; autoplay is host-driven after `ready`.
  const source = useMemo(
    () => adapter.buildSource(media, { autoplay: false, muted: true, loop }),
    [adapter, media, loop],
  );

  const run = useCallback(
    (cmd: Parameters<typeof adapter.commandScript>[0]) => {
      const js = adapter.commandScript(cmd);
      if (js) webRef.current?.injectJavaScript(js);
    },
    [adapter],
  );

  // Lifecycle: mount -> loading, with a hard timeout.
  useEffect(() => {
    t0.current = Date.now();
    dispatch({ type: 'LOAD' });
    onMetric?.({ kind: 'mount', provider: media.provider, id: media.id });
    const timer = setTimeout(() => dispatch({ type: 'TIMEOUT' }), LOAD_TIMEOUT_MS);
    return () => {
      clearTimeout(timer);
      onMetric?.({ kind: 'unmount', provider: media.provider, id: media.id, ms: Date.now() - t0.current });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [media.provider, media.id, attempt]);

  useEffect(() => onStatus?.(state.status), [state.status, onStatus]);

  // Apply mute + play/pause whenever readiness, activity or mute state changes.
  useEffect(() => {
    if (!isRevealed(state.status) || !caps.remotePlayPause) return;
    if (caps.remoteMute) run(muted ? 'mute' : 'unmute');
    run(active ? 'play' : 'pause');
  }, [active, muted, state.status === 'ready', caps.remotePlayPause, caps.remoteMute, run]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleEvent = useCallback(
    (e: PlayerEvent) => {
      dispatch({ type: 'EVENT', event: e });
      if (e.type === 'ready') onMetric?.({ kind: 'ready', provider: media.provider, id: media.id, ms: Date.now() - t0.current });
      if (e.type === 'error') onMetric?.({ kind: 'error', provider: media.provider, id: media.id, detail: e.code });
      if (e.type === 'muted' && e.muted !== mutedRef.current) onMutedChange?.(e.muted);
    },
    [media.provider, media.id, onMetric, onMutedChange],
  );

  const onMessage = useCallback(
    (ev: WebViewMessageEvent) => {
      const parsed = adapter.parseMessage(ev.nativeEvent.data);
      if (parsed) handleEvent(parsed);
    },
    [adapter, handleEvent],
  );

  const allowNavigation = useCallback(
    (req: { url: string }) => {
      if (req.url === 'about:blank' || req.url.startsWith(APP_ORIGIN)) return true;
      const u = safeParseUrl(req.url);
      if (u && u.protocol === 'https:' && adapter.allowedHosts.some((h) => hostMatches(u.hostname, h))) return true;
      // Audit SEC-13: nothing outside the provider is loaded, and the embed can never open the user's browser by itself
      // (ad redirects, tracking URLs). Opening a link is always the user's own tap on the app's "Open in …" button.
      return false;
    },
    [adapter],
  );

  if (state.status === 'unavailable') {
    return (
      <Fallback
        width={width}
        height={height}
        title="This post is no longer available"
        body={state.errorMessage ?? 'It may have been removed, made private, or its owner disabled embedding.'}
        cta={`Open on ${adapter.displayName}`}
        onPress={() => Linking.openURL(media.url).catch(() => {})}
      />
    );
  }
  if (state.status === 'error') {
    return (
      <Fallback
        width={width}
        height={height}
        title="Couldn't load this post"
        body={`${adapter.displayName} player error${state.errorCode ? ` (${state.errorCode})` : ''}.`}
        cta="Try again"
        onPress={() => setAttempt((n) => n + 1)}
        secondary={{ label: `Open on ${adapter.displayName}`, onPress: () => Linking.openURL(media.url).catch(() => {}) }}
      />
    );
  }

  const revealed = isRevealed(state.status);
  return (
    <View style={{ width, height, backgroundColor: '#000' }}>
      {/* Skeleton sits BEHIND the WebView and is never drawn over provider UI. */}
      {!revealed && (
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          <ActivityIndicator color="#C9A24B" />
          <Text style={styles.loadingText}>Loading from {adapter.displayName}…</Text>
        </View>
      )}
      <WebView
        key={`${media.provider}:${media.id}:${attempt}`}
        ref={webRef as never}
        style={{ width, height, backgroundColor: 'transparent', opacity: revealed ? 1 : 0 }}
        source={source.html ? { html: source.html, baseUrl: source.baseUrl } : { uri: source.uri ?? 'about:blank' }}
        originWhitelist={['https://*', 'about:*']}
        javaScriptEnabled
        domStorageEnabled
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback
        allowsFullscreenVideo
        setSupportMultipleWindows={false}
        scrollEnabled={media.provider === 'instagram' || media.provider === 'facebook'}
        nestedScrollEnabled
        bounces={false}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        // YouTube is embedded on its privacy-enhanced domain and needs no third-party cookies. Meta and TikTok players may need them to load (verify on device).
        thirdPartyCookiesEnabled={media.provider !== 'youtube'}
        incognito={media.provider === 'youtube'}
        onMessage={onMessage}
        onShouldStartLoadWithRequest={allowNavigation}
        onError={() => dispatch({ type: 'EVENT', event: { type: 'error', code: 'webview-error', unavailable: false } })}
        onHttpError={(e) =>
          dispatch({
            type: 'EVENT',
            event: { type: 'error', code: `http-${e.nativeEvent.statusCode}`, unavailable: e.nativeEvent.statusCode === 404 },
          })
        }
      />
    </View>
  );
}

function Fallback(p: {
  width: number;
  height: number;
  title: string;
  body: string;
  cta: string;
  onPress: () => void;
  secondary?: { label: string; onPress: () => void };
}) {
  return (
    <View style={[styles.fallback, { width: p.width, height: p.height }]}>
      <Text style={styles.fbTitle}>{p.title}</Text>
      <Text style={styles.fbBody}>{p.body}</Text>
      <Pressable style={styles.fbBtn} onPress={p.onPress} accessibilityRole="button">
        <Text style={styles.fbBtnText}>{p.cta}</Text>
      </Pressable>
      {p.secondary && (
        <Pressable onPress={p.secondary.onPress} accessibilityRole="link">
          <Text style={styles.fbLink}>{p.secondary.label}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = lazyStyles(() => StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', gap: space.sm },
  loadingText: { color: '#8C8678', fontSize: type.caption },
  fallback: { backgroundColor: '#14120F', alignItems: 'center', justifyContent: 'center', padding: space.xl, gap: space.sm },
  fbTitle: { color: '#F3EBD8', fontSize: type.bodyLg, fontWeight: '600', textAlign: 'center' },
  fbBody: { color: '#A39B87', fontSize: type.small, textAlign: 'center' },
  fbBtn: { backgroundColor: '#C9A24B', paddingHorizontal: space.lg, paddingVertical: space.sm, borderRadius: radius.pill, marginTop: space.xs },
  fbBtnText: { color: colors.onGold, fontWeight: '700' },
  fbLink: { color: '#C9A24B', fontSize: type.small, marginTop: space.xs },
}));
