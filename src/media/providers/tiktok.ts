import type { ProviderAdapter, MediaRef, PlayerEvent } from '../../types';
import { APP_ORIGIN, BRIDGE_POST, PAGE_CSS, hostMatches, parseJson, safeParseUrl } from '../common';

const ID_RE = /^\d{8,25}$/;

/** Player `onPlayerError` codes (TikTok Embed Player docs): 1001 INVALID_VIDEO, 2001 SERVER_ERROR, 3001 PLAYBACK, 3002 AUTOPLAY. */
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

export const tiktok: ProviderAdapter = {
  id: 'tiktok',
  displayName: 'TikTok',
  allowedHosts: ['tiktok.com', 'tiktokcdn.com', 'tiktokv.com', 'byteoversea.com', 'ibytedtos.com'],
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
    const src = tiktokPlayerSrc(ref.id, !!opts.loop); // music + creator attribution stay on (music_info, description)
    const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>${PAGE_CSS}iframe{border:0;width:100%;height:100%}</style></head><body>
<iframe id="f" src="${src}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen
  onload="onFrameLoad()" onerror="onFrameError()"></iframe>
<script>
${BRIDGE_POST}
var f=document.getElementById('f'),watchdog=null,gotPlayerMsg=false;
// A silent timeout here (no onPlayerReady, no onPlayerError, nothing) has one real cause distinguishable from here:
// the OUTER page (ours) loads fine, so WebView's own onError/onHttpError never fire; only the TikTok iframe itself
// never responds. That almost always means TikTok's player endpoint rate-limited or blocked this request before it
// ever sent a frame \u2014 report that specifically and quickly, instead of a generic 20-second "couldn't load".
function onFrameError(){post({p:'tt',t:'onPlayerError',v:{errorCode:'frame-network',errorType:'TikTok\\u2019s player frame failed to load (network error).'}});}
function onFrameLoad(){
  watchdog=setTimeout(function(){
    if(!gotPlayerMsg)post({p:'tt',t:'onPlayerError',v:{errorCode:'frame-silent',errorType:'TikTok\\u2019s player loaded but never confirmed playback. This usually means TikTok rate\\u2011limited or blocked this request, not an app problem \\u2014 wait and try again later, or open it directly on TikTok.'}});
  },6000);
}
window.addEventListener('message',function(e){var d=e.data;
  if(typeof d==='string'){try{d=JSON.parse(d);}catch(x){return;}}
  if(d&&d['x-tiktok-player']){gotPlayerMsg=true;if(watchdog){clearTimeout(watchdog);watchdog=null;}post({p:'tt',t:d.type,v:d.value});}});
window.__fsCmd=function(c){var t={play:'play',pause:'pause',mute:'mute',unmute:'unMute'}[c];if(!t)return;
  f.contentWindow.postMessage({'x-tiktok-player':true,type:t,value:undefined},'*');};
</script></body></html>`;
    return { html, baseUrl: APP_ORIGIN };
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
        const v = (m.v ?? {}) as { errorCode?: number; errorType?: string };
        return {
          type: 'error',
          code: `tt-${v.errorCode ?? 'unknown'}`,
          unavailable: v.errorCode === 1001,
          message: v.errorType,
        };
      }
    }
    return null;
  },
};
