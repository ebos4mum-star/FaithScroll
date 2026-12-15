/**
 * Origin sent as the HTTP Referer for every embed WebView.
 * YouTube requires Referer-based API client identification (error 153 otherwise).
 * PLACEHOLDER: owner must replace with a domain they control before release.
 */
export const APP_ORIGIN = 'https://faithscroll.app';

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
