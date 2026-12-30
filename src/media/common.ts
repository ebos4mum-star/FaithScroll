/**
 * Origin sent as the HTTP Referer for every embed WebView.
 * YouTube requires Referer-based API client identification (error 153 otherwise).
 * PLACEHOLDER: owner must replace with a domain they control before release.
 */
export const APP_ORIGIN = 'https://faithscroll.app';

/**
 * Where the native TikTok embed page (public/embed/tiktok/, deployed as part of the faithscroll-app
 * Cloudflare Pages project) is actually served from. TikTok's embed player never responds at all when the
 * surrounding WebView has no genuine HTTP(S) origin -- the case for every other provider's inline HTML loaded
 * via `source={{html, baseUrl}}` (`loadHTMLString:baseURL:` on iOS never really serves anything at that
 * baseURL). This is why TikTok alone is pointed at a real, served URL (`source={{uri}}`) instead.
 * TESTING (2026-12-24): an isolated Cloudflare Pages preview deployment, not the live site -- see
 * docs/TikTok playback investigation notes. Switch to the real production origin
 * (`https://faithscroll-app.pages.dev`, confirmed live and operational; `faithscroll.app` above is a
 * placeholder with no DNS record at all) only once the production deploy is approved and the page is
 * actually live there.
 */
export const TIKTOK_EMBED_ORIGIN = 'https://tiktok-embed-preview.faithscroll-app.pages.dev';

/** Posts a JSON message to React Native from inside the embed page. */
export const BRIDGE_POST = `function post(o){try{window.ReactNativeWebView.postMessage(JSON.stringify(o));}catch(e){}}`;

export const PAGE_CSS = `html,body{margin:0;padding:0;height:100%;background:#000;overflow:hidden}`;

export function safeParseUrl(url: string): URL | null {
  try {
    return new URL(url.trim());
  } catch {
    return null;
  }
}

export function hostMatches(host: string, domain: string): boolean {
  return host === domain || host.endsWith('.' + domain);
}

export function parseJson(raw: string): Record<string, unknown> | null {
  try {
    const v = JSON.parse(raw);
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Escape a value for embedding inside an HTML attribute. */
export function attr(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
