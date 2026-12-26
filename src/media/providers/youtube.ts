import type { ProviderAdapter, MediaRef, PlayerEvent } from '../../types';
import { APP_ORIGIN, BRIDGE_POST, PAGE_CSS, hostMatches, parseJson, safeParseUrl } from '../common';

const ID_RE = /^[\w-]{11}$/;

/** Documented in the IFrame Player API `onError` reference. 100/101/150 = removed, private or embedding disabled. */
const UNAVAILABLE_CODES = new Set([100, 101, 150]);

/** Privacy-enhanced embed domain: YouTube sets no tracking cookies until the viewer plays (audit SEC-13). Verify on a device. */
export const YT_PRIVACY_HOST = 'https://www.youtube-nocookie.com';

export const youtube: ProviderAdapter = {
  id: 'youtube',
  displayName: 'YouTube',
  allowedHosts: ['youtube.com', 'youtube-nocookie.com', 'google.com', 'gstatic.com', 'ytimg.com'],
  capabilities: {
    autoplay: 'documented', // only when >50% visible, one autoplaying player per screen (Required Minimum Functionality)
    remotePlayPause: true,
    remoteMute: true,
    loop: 'param', // loop=1 + playlist=<same id>
    events: true,
    carousel: false,
    noOverlay: true, // developer policy: no overlays/frames in front of any part of the player
    minSize: { width: 200, height: 200 }, // viewport minimum; 480x270 recommended for 16:9
  },

  parse(url): MediaRef | null {
    const u = safeParseUrl(url);
    if (!u) return null;
    const host = u.hostname.replace(/^www\./, '').replace(/^m\./, '');
    let id: string | null = null;
    let short = false;
    if (host === 'youtu.be') {
      id = u.pathname.slice(1).split('/')[0];
    } else if (hostMatches(host, 'youtube.com') || hostMatches(host, 'youtube-nocookie.com')) {
      const parts = u.pathname.split('/').filter(Boolean);
      if (parts[0] === 'shorts') {
        id = parts[1];
        short = true;
      } else if (parts[0] === 'embed' || parts[0] === 'live') {
        id = parts[1];
      } else if (parts[0] === 'watch') {
        id = u.searchParams.get('v');
      }
    }
    if (!id || !ID_RE.test(id)) return null;
    return { provider: 'youtube', format: short ? 'short' : 'video', id, url: url.trim() };
  },

  aspectRatio: (ref) => (ref.format === 'short' ? 9 / 16 : 16 / 9),

  // YouTube's own documented, stable thumbnail CDN (i.ytimg.com) \u2014 the same host every official YouTube
  // embed and share card loads its thumbnail from. `hqdefault.jpg` is generated for every public video
  // (unlike `maxresdefault.jpg`, which many videos never get), so it is the one guaranteed to exist.
  thumbnailUrl: (ref) => `https://i.ytimg.com/vi/${ref.id}/hqdefault.jpg`,

  buildSource(ref, opts) {
    const cfg = JSON.stringify({
      videoId: ref.id,
      autoplay: opts.autoplay ? 1 : 0,
      mute: opts.muted ? 1 : 0,
      loop: opts.loop,
      origin: APP_ORIGIN,
      host: YT_PRIVACY_HOST,
      // A Shorts id, given a narrow/tall (9:16-ish) viewport, makes YouTube's own iframe player switch to its
      // *Shorts* skin: its own title/channel caption and a right-side like/comment rail baked into the embedded
      // page, on top of FaithScroll's identical-looking overlay in PostPage.tsx \u2014 the "duplicated caption and
      // toolbar" bug. The player itself only ever decides this from the box IT renders into, not the id, so the
      // fix is to always give it a normal 16:9 box (never a narrow one) and crop that to the real viewport with a
      // CSS scale transform; the player then never sees a Shorts-shaped box and never adds its own chrome.
      short: ref.format === 'short',
    });
    const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="strict-origin-when-cross-origin">
<style>${PAGE_CSS}#stage{position:absolute;top:50%;left:50%;width:100%;height:100%}#p{width:100%;height:100%}</style></head><body><div id="stage"><div id="p"></div></div>
<script>
${BRIDGE_POST}
var C=${cfg},player=null,BASE_W=640,BASE_H=360;
if(C.short){
  var stage=document.getElementById('stage');
  // The player pillarboxes a 9:16 Short inside this 16:9 box: the real video only occupies a
  // BASE_H-tall, (BASE_H*9/16)-wide strip at its centre. Covering the viewport with the OUTER
  // 640x360 box (rather than that inner strip) under-scales real portrait content and crops
  // it on both sides once the true video is accounted for \u2014 scale against the real strip instead.
  // A small safety margin: measured letterboxing isn't pixel-exact across devices, and a thin
  // margin on the long edge is far less harmful than cropping real portrait video content.
  var realW=BASE_H*9/16*1.08;
  var scale=Math.max(window.innerWidth/realW,window.innerHeight/BASE_H);
  stage.style.width=BASE_W+'px';stage.style.height=BASE_H+'px';
  stage.style.marginLeft=(-BASE_W/2)+'px';stage.style.marginTop=(-BASE_H/2)+'px';
  stage.style.transform='scale('+scale+')';
}
var tag=document.createElement('script');tag.src='https://www.youtube.com/iframe_api';document.head.appendChild(tag);
function onYouTubeIframeAPIReady(){
  var pv={playsinline:1,autoplay:C.autoplay,mute:C.mute,controls:1,rel:0,enablejsapi:1,origin:C.origin};
  if(C.loop){pv.loop=1;pv.playlist=C.videoId;}
  player=new YT.Player('p',{host:C.host,videoId:C.videoId,width:C.short?BASE_W:'100%',height:C.short?BASE_H:'100%',playerVars:pv,events:{
    onReady:function(){post({p:'yt',t:'ready',muted:player.isMuted()});},
    onStateChange:function(e){post({p:'yt',t:'state',s:e.data});},
    onError:function(e){post({p:'yt',t:'error',c:e.data});}
  }});
  setInterval(function(){
    if(!player||typeof player.getDuration!=='function')return;
    var d=player.getDuration();
    if(!d)return;
    post({p:'yt',t:'progress',f:Math.max(0,Math.min(1,player.getCurrentTime()/d))});
  },1000);
}
window.__fsCmd=function(c){if(!player)return;
  if(c==='play')player.playVideo();else if(c==='pause')player.pauseVideo();
  else if(c==='mute'){player.mute();post({p:'yt',t:'muted',m:true});}
  else if(c==='unmute'){player.unMute();post({p:'yt',t:'muted',m:false});}};
</script></body></html>`;
    return { html, baseUrl: APP_ORIGIN };
  },

  commandScript: (cmd) => `window.__fsCmd&&window.__fsCmd('${cmd}');true;`,

  parseMessage(raw): PlayerEvent | null {
    const m = parseJson(raw);
    if (!m || m.p !== 'yt') return null;
    switch (m.t) {
      case 'ready':
        return { type: 'ready' };
      case 'muted':
        return { type: 'muted', muted: !!m.m };
      case 'progress':
        return typeof m.f === 'number' ? { type: 'progress', fraction: m.f } : null;
      case 'state': {
        // -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued
        const s = m.s as number;
        if (s === 1) return { type: 'state', state: 'playing' };
        if (s === 2) return { type: 'state', state: 'paused' };
        if (s === 3) return { type: 'state', state: 'buffering' };
        if (s === 0) return { type: 'state', state: 'ended' };
        return null;
      }
      case 'error': {
        const code = Number(m.c);
        return {
          type: 'error',
          code: `yt-${code}`,
          unavailable: UNAVAILABLE_CODES.has(code),
          message:
            code === 153
              ? 'Missing Referer / client identification'
              : code === 101 || code === 150
                ? 'Owner disabled embedding'
                : code === 100
                  ? 'Video removed or private'
                  : undefined,
        };
      }
    }
    return null;
  },
};

/**
 * Web only: YouTube is embedded as a plain cross-origin iframe (no script of ours runs next to it) and controlled with YouTube's documented
 * postMessage protocol. Not verified against live playback in this repository.
 */
export function youtubeWebFrame(id: string, o: { origin: string; muted: boolean; loop: boolean }): string {
  const q = new URLSearchParams({ enablejsapi: '1', playsinline: '1', rel: '0', controls: '1', mute: o.muted ? '1' : '0', origin: o.origin });
  if (o.loop) { q.set('loop', '1'); q.set('playlist', id); }
  return `${YT_PRIVACY_HOST}/embed/${id}?${q.toString()}`;
}
/** Message to post to the YouTube frame right after it loads so it starts sending events. */
export const youtubeWebListen = () => JSON.stringify({ event: 'listening', id: 'fs', channel: 'widget' });
export function youtubeWebCommand(cmd: 'play' | 'pause' | 'mute' | 'unmute'): string {
  const func = { play: 'playVideo', pause: 'pauseVideo', mute: 'mute', unmute: 'unMute' }[cmd];
  return JSON.stringify({ event: 'command', func, args: [], id: 'fs', channel: 'widget' });
}
/** Maps YouTube's frame messages to our normalised events. Unknown messages return null. */
export function youtubeWebMessage(raw: unknown): PlayerEvent[] {
  const m = typeof raw === 'string' ? parseJson(raw) : null;
  if (!m || typeof m.event !== 'string') return [];
  const state = (s: number): PlayerEvent | null => (s === 1 ? { type: 'state', state: 'playing' } : s === 2 ? { type: 'state', state: 'paused' } : s === 3 ? { type: 'state', state: 'buffering' } : s === 0 ? { type: 'state', state: 'ended' } : null);
  const out: PlayerEvent[] = [];
  if (m.event === 'onReady') out.push({ type: 'ready' });
  else if (m.event === 'onStateChange' && typeof m.info === 'number') { const e = state(m.info); if (e) out.push(e); }
  else if (m.event === 'infoDelivery' && m.info && typeof m.info === 'object') {
    const i = m.info as { playerState?: number; muted?: boolean; currentTime?: number; duration?: number };
    if (typeof i.playerState === 'number') { const e = state(i.playerState); if (e) out.push(e); }
    if (typeof i.muted === 'boolean') out.push({ type: 'muted', muted: i.muted });
    if (typeof i.currentTime === 'number' && typeof i.duration === 'number' && i.duration > 0) {
      out.push({ type: 'progress', fraction: Math.max(0, Math.min(1, i.currentTime / i.duration)) });
    }
  } else if (m.event === 'onError') {
    const code = Number(m.info);
    out.push({ type: 'error', code: `yt-${code}`, unavailable: UNAVAILABLE_CODES.has(code) });
  }
  return out;
}
