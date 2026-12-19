import type { KeyValueStore } from './index';

/**
 * Browser sign-in policy (second security pass).
 *
 * A browser cannot hide a token from page scripts: there is no keychain, and an httpOnly cookie would need a server we do not run. So instead of one
 * long-lived token in localStorage, we reduce exposure:
 *  - Default: the session lives in sessionStorage (one tab; gone when the tab closes) and ends after 30 minutes without activity.
 *  - Opt-in "Keep me signed in on this browser": localStorage, for at most 30 days, for people on their own device.
 *  - Sign-out, expiry and account deletion remove the token from both places.
 * The strict CSP shipped in `_headers` (no inline or remote script) is the main defence against anything reading it.
 */
export const IDLE_LIMIT_MS = 30 * 60_000;
export const KEEP_LIMIT_MS = 30 * 24 * 3600_000;
const KEEP_FLAG = 'fs.auth.keep';
const SINCE = 'fs.auth.since';
const ACTIVE = 'fs.auth.active';
export const AUTH_PREFIX = 'fs.auth.';

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> & { length?: number; key?(i: number): string | null };
export interface WebStorages { local: Store | null; session: Store | null }
const safe = (k: string) => k.replace(/[^A-Za-z0-9._-]/g, '_');
const tryDo = <T,>(f: () => T, d: T): T => { try { return f(); } catch { return d; } };

export function browserStorages(): WebStorages {
  return { local: tryDo(() => (typeof localStorage === 'undefined' ? null : localStorage), null), session: tryDo(() => (typeof sessionStorage === 'undefined' ? null : sessionStorage), null) };
}
export const getKeepSignedIn = (s: WebStorages = browserStorages()) => tryDo(() => s.local?.getItem(KEEP_FLAG) === '1', false);

const authKeys = (st: Store | null): string[] => {
  if (!st || typeof st.length !== 'number' || !st.key) return [];
  const out: string[] = [];
  for (let i = 0; i < st.length; i++) { const k = st.key(i); if (k && k.startsWith(AUTH_PREFIX) && k !== KEEP_FLAG) out.push(k); }
  return out;
};

/** Token store that follows the keep-signed-in choice dynamically, so switching modes never leaves a copy behind. */
export function webSessionStore(s: WebStorages = browserStorages()): KeyValueStore {
  const mem = new Map<string, string>();
  const key = (k: string) => AUTH_PREFIX + safe(k);
  const active = () => (getKeepSignedIn(s) ? s.local : s.session) ?? null;
  const other = () => (getKeepSignedIn(s) ? s.session : s.local) ?? null;
  return {
    async get(k) { const st = active(); if (!st) return mem.get(k) ?? null; return tryDo(() => st.getItem(key(k)), mem.get(k) ?? null); },
    async set(k, v) {
      const st = active();
      if (!st) { mem.set(k, v); return; }
      try { st.setItem(key(k), v); } catch { mem.set(k, v); }
      tryDo(() => other()?.removeItem(key(k)), undefined); // never keep a second copy in the other storage
    },
    async remove(k) { mem.delete(k); for (const st of [s.local, s.session]) tryDo(() => st?.removeItem(key(k)), undefined); },
  };
}

/** Switch mode; existing token entries move with it (and are removed from the old place). */
export function setKeepSignedIn(on: boolean, s: WebStorages = browserStorages(), now = Date.now()): void {
  const from = on ? s.session : s.local, to = on ? s.local : s.session;
  tryDo(() => { if (on) s.local?.setItem(KEEP_FLAG, '1'); else s.local?.removeItem(KEEP_FLAG); }, undefined);
  for (const k of authKeys(from)) tryDo(() => { const v = from!.getItem(k); if (v !== null && to) to.setItem(k, v); from!.removeItem(k); }, undefined);
  if (on) tryDo(() => s.local?.setItem(SINCE, String(now)), undefined);
}

/** Removes every sign-in artefact (tokens, timestamps) from both storages. The keep-signed-in choice itself is also reset. */
export function clearAuthStorage(s: WebStorages = browserStorages()): void {
  for (const st of [s.local, s.session]) {
    for (const k of authKeys(st)) tryDo(() => st!.removeItem(k), undefined);
    tryDo(() => { st?.removeItem(KEEP_FLAG); st?.removeItem(SINCE); st?.removeItem(ACTIVE); }, undefined);
  }
}

export interface ExpiryInput { keep: boolean; now: number; lastActive: number; signedInAt: number }
/** Pure policy: why (if at all) the browser session must end now. */
export function expiryReason(i: ExpiryInput): 'idle' | 'age' | null {
  if (!i.keep) return i.now - i.lastActive > IDLE_LIMIT_MS ? 'idle' : null;
  return i.now - i.signedInAt > KEEP_LIMIT_MS ? 'age' : null;
}
export function noteActivity(s: WebStorages = browserStorages(), now = Date.now()) { tryDo(() => s.session?.setItem(ACTIVE, String(now)), undefined); }
export function readClock(s: WebStorages = browserStorages(), now = Date.now()): { keep: boolean; lastActive: number; signedInAt: number } {
  const num = (v: string | null | undefined, d: number) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : d; };
  return { keep: getKeepSignedIn(s), lastActive: num(tryDo(() => s.session?.getItem(ACTIVE), null), now), signedInAt: num(tryDo(() => s.local?.getItem(SINCE), null), now) };
}
export function markSignedIn(s: WebStorages = browserStorages(), now = Date.now()) {
  tryDo(() => { if (!s.local?.getItem(SINCE)) s.local?.setItem(SINCE, String(now)); }, undefined);
  noteActivity(s, now);
}
