import type { DailySeg, TabId } from '../state/session';

/** URL <-> app location for the web build. Pure so it is unit-tested without a browser. */
export type Route =
  | { kind: 'tab'; tab: TabId; /** Daily Faith section when opened through a legacy URL such as /prayer */ seg?: DailySeg }
  | { kind: 'post'; postId: string }
  | { kind: 'scripture'; reference: string };

const TAB_PATH: Record<TabId, string> = { home: '/', bible: '/bible', daily: '/daily', discover: '/discover', saved: '/saved', settings: '/settings' };
const PATH_TAB = Object.fromEntries(Object.entries(TAB_PATH).map(([t, p]) => [p, t])) as Record<string, TabId>;

export function pathFor(r: Route): string {
  if (r.kind === 'tab') return TAB_PATH[r.tab];
  if (r.kind === 'post') return `/post/${encodeURIComponent(r.postId)}`;
  return `/scripture/${encodeURIComponent(r.reference.replace(/\s+/g, '-'))}`;
}

export function parsePath(pathname: string): Route {
  const p = (pathname.replace(/\/+$/, '') || '/').replace(/\.html$/, '');
  // Old five-tab URLs keep working: Prayer now lives in Daily Faith, Profile became Settings.
  if (p === '/prayer') return { kind: 'tab', tab: 'daily', seg: 'prayer' };
  if (p === '/profile') return { kind: 'tab', tab: 'settings' };
  if (PATH_TAB[p]) return { kind: 'tab', tab: PATH_TAB[p] };
  const m = p.match(/^\/(post|story)\/([^/]+)$/);
  if (m) {
    try { return { kind: 'post', postId: decodeURIComponent(m[2]) }; } catch { /* fall through */ }
  }
  const s = p.match(/^\/scripture\/([^/]+)$/);
  if (s) {
    try { return { kind: 'scripture', reference: decodeURIComponent(s[1]).replace(/-/g, ' ') }; } catch { /* fall through */ }
  }
  return { kind: 'tab', tab: 'home' };
}

/** Absolute, shareable link to a post. `base` is the site origin (or empty for a relative path). */
export function shareUrl(base: string, r: Route): string {
  return base.replace(/\/+$/, '') + pathFor(r);
}
