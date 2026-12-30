import type { ProviderAdapter, MediaRef, PlayerEvent } from '../../types';
import { APP_ORIGIN, BRIDGE_POST, PAGE_CSS, attr, hostMatches, parseJson, safeParseUrl } from '../common';

/**
 * Facebook video/post embeds via the JavaScript SDK (`fb-video`, `fb-post`).
 * Current official docs describe `data-autoplay` (muted, "does not apply to mobile devices") and
 * no host-side player control API, so remote play/pause/mute is NOT claimed. Pause = unmount.
 */
export const facebook: ProviderAdapter = {
  id: 'facebook',
  displayName: 'Facebook',
  allowedHosts: ['facebook.com', 'facebook.net', 'fbcdn.net', 'fb.watch'],
  capabilities: {
    autoplay: 'none', // documented autoplay excludes mobile devices
    remotePlayPause: false,
    remoteMute: false,
    loop: 'none',
    events: false,
    carousel: false,
    noOverlay: true,
    minSize: { width: 220, height: 0 }, // fb-video data-width min 220px
  },

  parse(url): MediaRef | null {
    const u = safeParseUrl(url);
    if (!u) return null;
    const host = u.hostname.replace(/^www\./, '').replace(/^m\./, '');
    const isReel = /\/reel\//.test(u.pathname);
    const isVideoPath = isReel || /\/(videos|watch)\b/.test(u.pathname) || u.searchParams.has('v');
    if (host === 'fb.watch') {
      return u.pathname.length > 1 ? { provider: 'facebook', format: 'video', id: u.href, url: url.trim() } : null;
    }
    if (!hostMatches(host, 'facebook.com') || u.pathname.length < 3) return null;
    const isPost = /\/(posts|photo|photos|permalink)\b/.test(u.pathname) || u.pathname.endsWith('photo.php');
    if (!isVideoPath && !isPost) return null;
    const canonical = `${u.origin}${u.pathname}${u.searchParams.has('v') ? `?v=${u.searchParams.get('v')}` : u.searchParams.has('fbid') ? `?fbid=${u.searchParams.get('fbid')}` : ''}`;
    return {
      provider: 'facebook',
      format: isReel ? 'reel' : isVideoPath ? 'video' : 'photo',
      id: canonical,
      url: url.trim(),
    };
  },

  aspectRatio: (ref) => (ref.format === 'reel' ? 9 / 16 : ref.format === 'video' ? 16 / 9 : 1),

  buildSource(ref) {
    const cls = ref.format === 'video' || ref.format === 'reel' ? 'fb-video' : 'fb-post';
    const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>${PAGE_CSS}body{overflow:auto;background:#111;display:flex}.fs{margin:auto;width:100%;height:100%}.fb-video,.fb-video span,.fb-video iframe{display:block!important;width:100%!important;height:100%!important}</style></head><body>
<div id="fb-root"></div>
<div class="fs"><div class="${cls}" data-href="${attr(ref.id)}" data-width="420" data-allowfullscreen="true" data-show-text="false"></div></div>
<script>
// The player needs a real pixel width (documented minimum 220). "auto" measured 0 inside this sandboxed frame, so the plugin collapsed.
var w=window.innerWidth;if(!w||w<220)w=420;
document.querySelector('.${cls}').setAttribute('data-width', String(Math.min(w, 560)));
</script>
<script async defer crossorigin="anonymous" src="https://connect.facebook.net/en_US/sdk.js#xfbml=1&version=v27.0"></script>
<script>
${BRIDGE_POST}
var n=0,t=setInterval(function(){n++;
  var f=document.querySelector('.fb_iframe_widget span[style*="height"],.fb_iframe_widget iframe');
  if(f){clearInterval(t);post({p:'fb',t:'ready'});}else if(n>40){clearInterval(t);}},500);
</script></body></html>`;
    return { html, baseUrl: APP_ORIGIN };
  },

  commandScript: () => null,

  parseMessage(raw): PlayerEvent | null {
    const m = parseJson(raw);
    if (m?.p === 'fb' && m.t === 'ready') return { type: 'ready' };
    return null;
  },
};
