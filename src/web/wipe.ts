import { clearAuthStorage } from '../community/webSession';
import { beginWipe } from './wipeState';

export interface WipeEnv {
  local?: Pick<Storage, 'clear'> | null;
  session?: Pick<Storage, 'clear'> | null;
  deleteDatabase?: (name: string) => Promise<void>;
  cacheKeys?: () => Promise<string[]>;
  deleteCache?: (k: string) => Promise<unknown>;
  unregisterWorkers?: () => Promise<void>;
}

const browserEnv = (): WipeEnv => ({
  local: typeof localStorage === 'undefined' ? null : localStorage,
  session: typeof sessionStorage === 'undefined' ? null : sessionStorage,
  deleteDatabase: typeof indexedDB === 'undefined' ? undefined : (name) => new Promise((ok) => { const r = indexedDB.deleteDatabase(name); r.onsuccess = r.onerror = r.onblocked = () => ok(); }),
  cacheKeys: typeof caches === 'undefined' ? undefined : () => caches.keys(),
  deleteCache: typeof caches === 'undefined' ? undefined : (k) => caches.delete(k),
  unregisterWorkers: typeof navigator === 'undefined' || !navigator.serviceWorker ? undefined : async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); },
});

/**
 * "Clear data from this browser" for shared computers: removes the sign-in token, the on-device library (IndexedDB), saved choices, and every cache
 * and service worker this site created. Server data (an account) is untouched; signing out is separate. Returns the steps that ran.
 */
export async function wipeBrowserData(given?: WipeEnv): Promise<string[]> {
  if (!given) beginWipe(); // the real browser: nothing may write personal data back while or after it is erased
  const env = given ?? browserEnv();
  const done: string[] = [];
  const step = async (name: string, f: () => Promise<unknown> | unknown) => { try { await f(); done.push(name); } catch { /* keep going: wipe as much as possible */ } };
  await step('sign-in', () => clearAuthStorage({ local: env.local as never, session: env.session as never }));
  await step('library', () => env.deleteDatabase?.('faithscroll'));
  await step('caches', async () => { for (const k of (await env.cacheKeys?.()) ?? []) await env.deleteCache?.(k); });
  await step('workers', () => env.unregisterWorkers?.());
  await step('library again', () => env.deleteDatabase?.('faithscroll')); // in case a snapshot was already being written when the first delete ran
  await step('settings', () => { env.local?.clear(); env.session?.clear(); });
  return done;
}
