import type { ProviderAdapter, MediaRef, PlayerEvent } from '../../types';
import { APP_ORIGIN, BRIDGE_POST, PAGE_CSS, attr, hostMatches, parseJson, safeParseUrl } from '../common';

const CODE_RE = /^[\w-]{5,20}$/;

/**
 * Instagram embeds use the documented blockquote + embed.js pattern.
 * embed.js exposes NO play/pause/mute API: playback is user-initiated and the host can only
 * mount/unmount. Autoplay-on-scroll is therefore NOT available.
 */
export const instagram: ProviderAdapter = {
  id: 'instagram',
  displayName: 'Instagram',
  allowedHosts: ['instagram.com', 'cdninstagram.com', 'fbcdn.net', 'facebook.com'],
  capabilities: {
    autoplay: 'none',
    remotePlayPause: false,
    remoteMute: false,
    loop: 'none',
    events: false, // we only detect render via DOM polling
    carousel: true, // carousel navigation happens inside the provider embed
    noOverlay: true,
    minSize: { width: 0, height: 0 },
  },

  parse(url): MediaRef | null {
    const u = safeParseUrl(url);
    if (!u || !hostMatches(u.hostname, 'instagram.com')) return null;
    const parts = u.pathname.split('/').filter(Boolean);
    // Allow /username/reel/CODE as well as /reel/CODE
    const i = parts.findIndex((p) => p === 'p' || p === 'reel' || p === 'reels' || p === 'tv');
    if (i < 0 || !CODE_RE.test(parts[i + 1] ?? '')) return null;
    const kind = parts[i];
    const clean = `https://www.instagram.com/${kind === 'reels' ? 'reel' : kind}/${parts[i + 1]}/`;
    return {
      provider: 'instagram',
      format: kind === 'p' ? 'photo' : 'reel', // /p/ may also be a carousel or video; unknown until rendered
      id: parts[i + 1],
      url: clean,
    };
  },

  aspectRatio: (ref) => (ref.format === 'reel' ? 9 / 16 : 4 / 5),

  buildSource(ref) {
    const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>${PAGE_CSS}body{overflow:auto;background:#111;display:flex}.instagram-media{margin:auto!important;min-width:0!important;width:100%!important;max-width:100%!important}</style></head><body>
<blockquote class="instagram-media" data-instgrm-permalink="${attr(ref.url)}" data-instgrm-version="14" data-instgrm-captioned
 style="background:#FFF;border:0;margin:0;padding:0;width:100%"></blockquote>
<script async src="https://www.instagram.com/embed.js"></script>
<script>
${BRIDGE_POST}
var n=0,t=setInterval(function(){n++;
  if(document.querySelector('iframe.instagram-media-rendered')){clearInterval(t);post({p:'ig',t:'ready'});}
  else if(n>40){clearInterval(t);}},500);
</script></body></html>`;
    return { html, baseUrl: APP_ORIGIN };
  },

  commandScript: () => null,

  parseMessage(raw): PlayerEvent | null {
    const m = parseJson(raw);
    if (m?.p === 'ig' && m.t === 'ready') return { type: 'ready' };
    return null;
  },
};
