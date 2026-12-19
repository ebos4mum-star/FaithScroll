import type { Post } from '../types';
import { isPostReviewed } from '../content/review';

/** Pure builders for the static web site pieces (story pages, sitemap, manifest). Unit-tested; used by scripts/build-web.mjs. */

export const SITE_NAME = 'FaithScroll';
const esc = (s: string | undefined) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Only reviewed posts are public/indexable. `includeDev` keeps sample content for local/preview builds and marks it noindex. */
export function publicPosts(posts: Post[], opts: { includeDev?: boolean; withdrawn?: string[] } = {}): { post: Post; reviewed: boolean }[] {
  const gone = new Set(opts.withdrawn ?? []);
  return posts
    .filter((p) => !gone.has(p.id))
    .map((post) => ({ post, reviewed: isPostReviewed(post) }))
    .filter((x) => x.reviewed || opts.includeDev);
}

export function storyDescription(post: Post): string {
  const first = post.pack.story[0] ?? post.pack.spiritual;
  const t = first.length > 180 ? first.slice(0, 177).replace(/\s+\S*$/, '') + '…' : first;
  return t;
}

/** Visible, crawlable story text (our own educational writing; never Bible text beyond per-post licensed quotes, which are not included here). */
export function storyBody(post: Post, reviewed: boolean): string {
  const p = post.pack;
  const li = (items: string[]) => items.map((x) => `<li>${esc(x)}</li>`).join('');
  return `<article id="static-story" data-story="${esc(post.id)}"><div class="ss-col">
<p class="ss-brand">FaithScroll</p>
<h1>${esc(post.title)}</h1>
<p class="ss-place">${esc(p.name)} · ${esc(p.region)} · today: ${esc(p.modernSetting)}</p>
${reviewed ? '' : '<p class="ss-note"><strong>Pending expert review.</strong> This sample page is for development only.</p>'}
${p.story.map((x, i) => `<p${i === 0 ? ' class="ss-lede"' : ''}>${esc(x)}</p>`).join('\n')}
<h2>Biblical heritage</h2><ul>${li(p.heritage.map((c) => c.text))}</ul>
<h2>Historical context</h2><ul>${li(p.historicalContext.map((c) => c.text))}</ul>
<h2>Living it today</h2><ul>${li(p.application)}</ul>
<p class="ss-small">Passages: ${esc(p.scripture.map((s) => s.reference).join('; '))}. Read them in your own Bible.</p>
<p class="ss-small">Video by ${esc(post.creator.name)} on ${esc(post.sourcePlatform)}.</p>
<p><a class="ss-cta" href="/post/${encodeURIComponent(post.id)}">Watch in FaithScroll</a></p>
</div></article>`;
}

/** Pre-launch: every page, header and robots file tells search engines to stay away. Lifted only by building with `--launch`. */
export const NOINDEX_META = '<meta name="robots" content="noindex,nofollow">';
export const PRELAUNCH_ROBOTS_TXT = 'User-agent: *\nDisallow: /\n';

/** Turns the app's index.html into a story page: unique title/description/Open Graph tags, canonical URL, crawlable text. */
export function storyPage(indexHtml: string, post: Post, opts: { origin: string; reviewed: boolean; prelaunch?: boolean }): string {
  const url = `${opts.origin.replace(/\/+$/, '')}/story/${encodeURIComponent(post.id)}`;
  const desc = esc(storyDescription(post));
  const title = esc(`${post.title} · ${SITE_NAME}`);
  const head = [
    `<link rel="canonical" href="${esc(url)}">`,
    `<meta name="description" content="${desc}">`,
    `<meta property="og:type" content="article"><meta property="og:site_name" content="${SITE_NAME}">`,
    `<meta property="og:title" content="${esc(post.title)}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${esc(url)}">`,
    `<meta name="twitter:card" content="summary">`,
    opts.reviewed && !opts.prelaunch ? '' : indexHtml.includes('name="robots"') ? '' : NOINDEX_META,
    `<style>body>noscript{display:none}#root:empty{display:none}#root:not(:empty)~#static-story{display:none}#static-story{--bg:#F6F1E6;--fg:#23201A;--dim:#585243;--gold:#85621A;--rule:#DFD5BE;background:var(--bg);color:var(--fg);min-height:100vh;font:18px/1.65 'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif}@media(prefers-color-scheme:dark){#static-story{--bg:#12110E;--fg:#F1EAD9;--dim:#ABA38D;--gold:#C7A65E;--rule:#312E26}}#static-story .ss-col{max-width:640px;margin:0 auto;padding:48px 24px 72px}#static-story .ss-brand{font:700 12px/1 system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--gold);margin:0 0 16px}#static-story h1{font-size:34px;line-height:1.15;font-weight:600;letter-spacing:-.01em;margin:0 0 12px}#static-story h2{font-size:22px;font-weight:600;margin:40px 0 12px}#static-story .ss-place,#static-story .ss-small{color:var(--dim);font:14px/1.5 system-ui,sans-serif}#static-story .ss-note{color:var(--gold);font:13px/1.5 system-ui,sans-serif}#static-story .ss-lede{font-size:20px}#static-story ul{padding-left:20px}#static-story li{margin-bottom:12px}#static-story .ss-cta{display:inline-block;margin-top:16px;padding:12px 24px;border-radius:999px;background:var(--gold);color:var(--bg);font:700 15px system-ui,sans-serif;text-decoration:none}</style>`,
  ].join('\n');
  return indexHtml
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description"[^>]*>\s*/, '')
    .replace('</head>', head + '\n</head>')
    .replace('<div id="root"></div>', `<div id="root"></div>\n${storyBody(post, opts.reviewed)}`);
}

export function sitemap(origin: string, posts: { post: Post; reviewed: boolean }[]): string {
  const o = origin.replace(/\/+$/, '');
  const urls = [`${o}/`, ...posts.filter((x) => x.reviewed).map((x) => `${o}/story/${encodeURIComponent(x.post.id)}`)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${esc(u)}</loc></url>`).join('\n')}\n</urlset>\n`;
}

export function webManifest() {
  return {
    name: 'FaithScroll', short_name: 'FaithScroll', description: 'Watch the Bible come alive', start_url: '/', scope: '/', display: 'standalone',
    orientation: 'portrait-primary', background_color: '#12110E', theme_color: '#12110E', categories: ['lifestyle', 'education'],
    icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
  };
}

/** Inject manifest link, theme colour, iOS home-screen tags and the service-worker registration into the app shell. */
export function pwaShell(indexHtml: string, opts: { prelaunch?: boolean } = {}): string {
  return (opts.prelaunch ? indexHtml.replace('</head>', NOINDEX_META + '\n</head>') : indexHtml)
    .replace('</head>', `<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/icons/icon-192.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="FaithScroll">\n</head>`)
    .replace('</body>', `<script src="/register-sw.js" defer></script>\n</body>`);
}

export const APP_HTML_PATHS = ['/', '/index.html', '/bible', '/discover', '/saved', '/settings', '/prayer', '/daily', '/profile', '/post/*', '/scripture/*', '/story/*'];

/** Policy for the app's HTML documents: no inline or remote script at all (only our own bundle and the sql.js WebAssembly). */
export function appCsp(opts: { supabaseHost?: string; catalogHost?: string } = {}): string {
  const connect = ["'self'", opts.supabaseHost ? `https://${opts.supabaseHost}` : '', opts.catalogHost ? `https://${opts.catalogHost}` : ''].filter(Boolean).join(' ');
  return [
    "default-src 'none'", "base-uri 'none'", "object-src 'none'", "form-action 'none'", "frame-ancestors 'none'", "manifest-src 'self'", "worker-src 'self'",
    "script-src 'self' 'wasm-unsafe-eval'",
    // React Native Web writes styles at runtime; styles cannot run code, so inline styles are the one 'unsafe-inline' we accept.
    "style-src 'self' 'unsafe-inline'", "img-src 'self' data: https:", "font-src 'self' data:", `connect-src ${connect}`,
    // YouTube (privacy-enhanced domain) and TikTok load directly as cross-origin frames; Facebook and Instagram load inside our sandbox host (/embed/frame.html).
    "frame-src 'self' https://www.youtube-nocookie.com https://www.tiktok.com",
  ].join('; ');
}
/** Policy for the third-party embed sandbox host. It is loaded only with the iframe sandbox attribute lacking allow-same-origin (opaque origin). */
export function embedCsp(): string {
  return ["default-src 'none'", "base-uri 'none'", "form-action 'none'",
    "script-src 'self' 'unsafe-inline' https://www.tiktok.com https://*.tiktokcdn.com https://*.tiktokv.com https://www.instagram.com https://*.cdninstagram.com https://*.fbcdn.net https://connect.facebook.net https://www.facebook.com https://www.youtube.com https://s.ytimg.com https://www.gstatic.com",
    "style-src 'unsafe-inline' https:", "img-src https: data:", "media-src https:", "connect-src https:", "font-src https: data:", "frame-src https:"].join('; ');
}

const COMMON = ['X-Content-Type-Options: nosniff', 'Referrer-Policy: strict-origin-when-cross-origin', 'Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()', 'Cross-Origin-Opener-Policy: same-origin'];

/**
 * Headers for a static host (Netlify / Cloudflare Pages `_headers` syntax). Rules are listed per path rather than `/*` so the strict app policy and the
 * looser embed-host policy never overlap (overlapping rules would combine and the stricter one would win, breaking embeds).
 */
export function headersFile(opts: { supabaseHost?: string; catalogHost?: string; prelaunch?: boolean } = {}): string {
  const app = [`Content-Security-Policy: ${appCsp(opts)}`, 'Strict-Transport-Security: max-age=31536000', ...COMMON];
  const rules = APP_HTML_PATHS.map((p) => `${p}\n${app.map((h) => '  ' + h).join('\n')}`);
  rules.push(`/embed/*\n  Content-Security-Policy: ${embedCsp()}\n  Strict-Transport-Security: max-age=31536000\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin`);
  rules.push('/sw.js\n  Cache-Control: no-cache', '/register-sw.js\n  Cache-Control: no-cache', '/_expo/static/*\n  Cache-Control: public, max-age=31536000, immutable');
  // X-Robots-Tag is a different header from the policies above, so this catch-all does not interfere with them.
  if (opts.prelaunch) rules.push('/*\n  X-Robots-Tag: noindex, nofollow, noarchive');
  return rules.join('\n\n') + '\n';
}
