import type { KeyValueStore } from './index';

/** Minimal surface of expo-secure-store that we need (injectable so the logic is unit-tested without a device). */
export interface SecureBackend {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
}

/** SecureStore keys may only contain letters, digits, "." "-" "_". */
const safe = (k: string) => k.replace(/[^A-Za-z0-9._-]/g, '_');
/** iOS Keychain values above ~2 KB are discouraged, and a Supabase session JSON can be larger, so values are chunked. */
export const CHUNK = 1800;

/** Auth-token storage in the OS Keychain (iOS) / Keystore-backed storage (Android), chunked for size. */
export function secureKeyValueStore(b: SecureBackend, chunk = CHUNK): KeyValueStore {
  const countKey = (k: string) => `fs.${safe(k)}.n`;
  const partKey = (k: string, i: number) => `fs.${safe(k)}.${i}`;
  const clear = async (k: string) => {
    const n = Number(await b.getItemAsync(countKey(k)));
    if (Number.isInteger(n) && n > 0) for (let i = 0; i < n; i++) await b.deleteItemAsync(partKey(k, i));
    await b.deleteItemAsync(countKey(k));
  };
  return {
    async get(k) {
      const n = Number(await b.getItemAsync(countKey(k)));
      if (!Number.isInteger(n) || n < 1 || n > 64) return null;
      const parts: string[] = [];
      for (let i = 0; i < n; i++) { const p = await b.getItemAsync(partKey(k, i)); if (p === null) return null; parts.push(p); }
      return parts.join('');
    },
    async set(k, v) {
      await clear(k);
      const n = Math.max(1, Math.ceil(v.length / chunk));
      for (let i = 0; i < n; i++) await b.setItemAsync(partKey(k, i), v.slice(i * chunk, (i + 1) * chunk));
      await b.setItemAsync(countKey(k), String(n));
    },
    remove: clear,
  };
}

/** Volatile fallback when the secure store is unavailable (e.g. web). The session is simply not persisted; it is never written in the clear. */
export function memoryKeyValueStore(): KeyValueStore {
  const m = new Map<string, string>();
  return { get: async (k) => m.get(k) ?? null, set: async (k, v) => { m.set(k, v); }, remove: async (k) => { m.delete(k); } };
}

export interface LegacyPrefs { listPrefKeys?(prefix: string): Promise<string[]>; getPref(k: string): Promise<string | null>; deletePref(k: string): Promise<void> }

/** Moves a session left in plaintext SQLite prefs (builds before the audit remediation) into secure storage and deletes the plaintext copy. */
export async function migrateLegacyTokens(prefs: LegacyPrefs, to: KeyValueStore, keys: string[]): Promise<number> {
  let moved = 0;
  for (const k of keys) {
    const v = await prefs.getPref('sb.' + k);
    if (v !== null) { await to.set(k, v); await prefs.deletePref('sb.' + k); moved++; }
  }
  return moved;
}

/**
 * Browser: there is no keychain. The session lives in this origin's localStorage (what supabase-js does by default), so it survives reloads.
 * Trade-off (documented in docs/17): any script running on the site's origin could read it, which is why the site ships a strict CSP and no third-party scripts
 * in the page itself (embeds run in separate frames). Falls back to memory if storage is blocked.
 */
export function webKeyValueStore(storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null = (() => { try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; } })()): KeyValueStore {
  if (!storage) return memoryKeyValueStore();
  const fallback = memoryKeyValueStore();
  const key = (k: string) => `fs.auth.${safe(k)}`;
  return {
    async get(k) { try { return storage.getItem(key(k)); } catch { return fallback.get(k); } },
    async set(k, v) { try { storage.setItem(key(k), v); } catch { await fallback.set(k, v); } },
    async remove(k) { try { storage.removeItem(key(k)); } catch { /* ignore */ } await fallback.remove(k); },
  };
}

/** Real backend, loaded lazily; returns the in-memory fallback if the native module is missing. */
export function platformKeyValueStore(): KeyValueStore {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  if (require('react-native').Platform.OS === 'web') return require('./webSession').webSessionStore();
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const S = require('expo-secure-store') as SecureBackend & { isAvailableAsync?: () => Promise<boolean> };
    if (typeof S?.getItemAsync === 'function') return secureKeyValueStore(S);
  } catch { /* fall through */ }
  return memoryKeyValueStore();
}
