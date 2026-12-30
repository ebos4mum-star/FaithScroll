import type { ProviderAdapter, MediaRef, PlayerEvent } from '../../types';
import { TIKTOK_EMBED_ORIGIN, hostMatches, parseJson, safeParseUrl } from '../common';

const ID_RE = /^\d{8,25}$/;

/**
 * Player `onPlayerError` codes. The four in TikTok's own published table (developers.tiktok.com/doc/embed-player,
 * checked 2026-12-24): 1001 INVALID_VIDEO (permanently gone/invalid id), 2001 SERVER_ERROR, 3001 PLAYBACK_ERROR,
 * 3002 AUTOPLAY_ERROR (browser blocked autoplay). Plus one NOT in that table but confirmed live in production
 * testing this session (2026-12-24): 2005 TOO_MANY_REQUESTS \u2014 TikTok's own documented "usage limits ... on a
 * per-domain basis" (same page) manifesting as an explicit error rather than silence. Verified directly outside
 * this app entirely: a bare HTML page with the exact iframe + postMessage protocol below, opened in a real
 * browser and pointed at this official player/v1 URL for three different video ids (the app's three disabled
 * TikTok rows, plus a brand-new id never touched before from @tiktok's own account), reproduced the identical
 * sequence every time \u2014 onPlayerReady fires almost immediately, then onPlayerError{errorCode:2005} fires a
 * moment later. That rules out a bug in this file or in any one video: the player genuinely initializes and then
 * TikTok's own backend declines to serve the video, for reasons outside the app's control. It does NOT rule out
 * that the current network/IP used for that test is itself already rate-limited (heavy repeated testing traffic
 * is exactly what a per-domain/per-client usage limit is meant to catch) \u2014 a physical device on an ordinary
 * residential/cellular network, never tested from before, is the only way to tell "every requester hits this
 * limit immediately" from "this particular developer network already used up its quota". See docs/TikTok
 * playback investigation notes for the full reasoning and that open question.
 *
 * FOLLOW-UP (2026-12-24): the above was tested from a real browser, which always has a genuine HTTP(S) origin.
 * The native app's WebView does not -- inline HTML loaded via `source={{html, baseUrl}}` never actually serves
 * anything at that baseUrl, so TikTok's player got no origin to validate and simply never responded (a harsher,
 * silent failure, confirmed directly in the iOS Simulator with the real app). `buildSource` below now points
 * the WebView at a real, hosted page instead (see TIKTOK_EMBED_ORIGIN in common.ts and public/embed/tiktok/),
 * matching the same shape of fix the web app already uses successfully for TikTok (EmbedPlayer.web.tsx embeds
 * the TikTok iframe directly inside the real, served faithscroll-app.pages.dev page).
 */
/** The official TikTok player URL (documented parameters). Autoplay is host-driven: we send mute then play after onPlayerReady. */
export function tiktokPlayerSrc(id: string, loop: boolean): string {
  const q = new URLSearchParams({ controls: '1', loop: loop ? '1' : '0', autoplay: '0', music_info: '1', description: '1', rel: '0', native_context_menu: '0', closed_caption: '1' });
  return `https://www.tiktok.com/player/v1/${id}?${q.toString()}`;
}
/** postMessage command for the TikTok player (documented message protocol). */
export function tiktokCommand(cmd: 'play' | 'pause' | 'mute' | 'unmute') {
  return { 'x-tiktok-player': true, type: { play: 'play', pause: 'pause', mute: 'mute', unmute: 'unMute' }[cmd], value: undefined };
}
/** Maps a message from the TikTok player to the raw form `parseMessage` understands; null when it is not a TikTok player message. */
export function tiktokWebMessage(data: unknown): string | null {
  let d = data;
  if (typeof d === 'string') { try { d = JSON.parse(d); } catch { return null; } }
  const m = d as { 'x-tiktok-player'?: boolean; type?: string; value?: unknown } | null;
  if (!m || m['x-tiktok-player'] !== true || typeof m.type !== 'string') return null;
  return JSON.stringify({ p: 'tt', t: m.type, v: m.value });
}

/** Host of TIKTOK_EMBED_ORIGIN, computed once so allowedHosts stays in sync with it automatically. */
const EMBED_HOST = safeParseUrl(TIKTOK_EMBED_ORIGIN)?.hostname ?? 'faithscroll-app.pages.dev';

export const tiktok: ProviderAdapter = {
  id: 'tiktok',
  displayName: 'TikTok',
  // tiktok.com and friends: the player iframe itself navigates there. EMBED_HOST: FaithScroll's own hosted
  // embed page (public/embed/tiktok/) that the WebView's very first, outer navigation goes to -- see the
  // TIKTOK_EMBED_ORIGIN comment in common.ts for why a real served page is required at all.
  allowedHosts: ['tiktok.com', 'tiktokcdn.com', 'tiktokv.com', 'byteoversea.com', 'ibytedtos.com', EMBED_HOST],
  capabilities: {
    autoplay: 'documented', // `autoplay` param + postMessage `play`; browser policy may raise AUTOPLAY_ERROR (3002)
    remotePlayPause: true,
    remoteMute: true,
    loop: 'param',
    events: true,
    carousel: true, // image posts: onImageChange / navigateTo
    noOverlay: true, // conservative: treat player + attribution as untouchable
    minSize: { width: 0, height: 0 }, // none documented
  },

  parse(url): MediaRef | null {
    const u = safeParseUrl(url);
    if (!u || !hostMatches(u.hostname, 'tiktok.com')) return null;
    const parts = u.pathname.split('/').filter(Boolean);
    // /@user/video/ID  |  /@user/photo/ID
    if (parts[0]?.startsWith('@') && (parts[1] === 'video' || parts[1] === 'photo') && ID_RE.test(parts[2] ?? '')) {
      return {
        provider: 'tiktok',
        format: parts[1] === 'photo' ? 'photo' : 'video',
        id: parts[2],
        url: url.trim(),
      };
    }
    // /player/v1/ID
    if (parts[0] === 'player' && parts[1] === 'v1' && ID_RE.test(parts[2] ?? '')) {
      return { provider: 'tiktok', format: 'video', id: parts[2], url: url.trim() };
    }
    // vm.tiktok.com / vt.tiktok.com short links cannot be resolved offline -> reject (caller shows guidance)
    return null;
  },

  aspectRatio: () => 9 / 16,

  buildSource(ref, opts) {
    // Loaded as a real navigation (`source={{uri}}`), not inline HTML: see the TIKTOK_EMBED_ORIGIN comment in
    // common.ts for why TikTok specifically needs a genuinely served page and every other provider here does
    // not. The hosted page (public/embed/tiktok/) re-validates `id` itself before using it for anything.
    const q = new URLSearchParams({ id: ref.id, loop: opts.loop ? '1' : '0' });
    return { uri: `${TIKTOK_EMBED_ORIGIN}/embed/tiktok?${q.toString()}`, baseUrl: TIKTOK_EMBED_ORIGIN };
  },

  commandScript: (cmd) => `window.__fsCmd&&window.__fsCmd('${cmd}');true;`,

  parseMessage(raw): PlayerEvent | null {
    const m = parseJson(raw);
    if (!m || m.p !== 'tt') return null;
    switch (m.t) {
      case 'onPlayerReady':
        return { type: 'ready' };
      case 'onStateChange': {
        // -1 init, 0 ended, 1 playing, 2 paused, 3 buffering
        const s = m.v as number;
        if (s === 1) return { type: 'state', state: 'playing' };
        if (s === 2) return { type: 'state', state: 'paused' };
        if (s === 3) return { type: 'state', state: 'buffering' };
        if (s === 0) return { type: 'state', state: 'ended' };
        return null;
      }
      case 'onMute':
        return { type: 'muted', muted: !!m.v };
      case 'onImageChange':
        return { type: 'imageIndex', index: Number(m.v) };
      case 'onPlayerError': {
        const v = (m.v ?? {}) as { errorCode?: number | string; errorType?: string };
        const code = v.errorCode;
        return {
          type: 'error',
          code: `tt-${code ?? 'unknown'}`,
          // Only 1001 (INVALID_VIDEO) means the post itself is gone/invalid. Every other known code, 2005
          // included, is a transient condition on TikTok's side (rate limit, server hiccup, autoplay policy,
          // the frame never responding) \u2014 worth a retry, not a permanent "this post no longer exists".
          unavailable: code === 1001,
          message:
            code === 1001
              ? 'This TikTok post is unavailable or was removed.'
              : code === 2005
                ? 'TikTok temporarily rate\u2011limited this video (error 2005, TOO_MANY_REQUESTS) \u2014 this is TikTok\u2019s own usage limit, not a FaithScroll problem. Wait and try again, or open it directly on TikTok.'
                : code === 2001
                  ? 'TikTok\u2019s servers failed to serve this video (error 2001).'
                  : code === 3001
                    ? 'TikTok\u2019s player failed during playback (error 3001).'
                    : code === 3002
                      ? 'Autoplay was blocked for this video (error 3002). Tap play to start it.'
                      : (v.errorType as string | undefined),
        };
      }
    }
    return null;
  },
};
