import { IDLE_LIMIT_MS, KEEP_LIMIT_MS, clearAuthStorage, expiryReason, getKeepSignedIn, markSignedIn, noteActivity, readClock, setKeepSignedIn, webSessionStore, type WebStorages } from '../src/community/webSession';
import { wipeBrowserData } from '../src/web/wipe';

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), clear: () => m.clear(), get length() { return m.size; }, key: (i: number) => [...m.keys()][i] ?? null, m };
};
const mk = () => { const local = mem(), session = mem(); return { local, session, s: { local, session } as unknown as WebStorages }; };

describe('browser session storage (default = this tab only)', () => {
  it('stores the token in sessionStorage by default and never in localStorage', async () => {
    const { local, session, s } = mk();
    const store = webSessionStore(s);
    await store.set('sb-token', 'secret');
    expect(session.m.size).toBe(1); expect(local.m.size).toBe(0);
    expect(await store.get('sb-token')).toBe('secret');
  });
  it('"keep me signed in" moves existing tokens to localStorage and back, leaving no second copy', async () => {
    const { local, session, s } = mk();
    const store = webSessionStore(s);
    await store.set('sb-token', 'secret');
    setKeepSignedIn(true, s, 1000);
    expect(getKeepSignedIn(s)).toBe(true);
    expect([...local.m.keys()].some((k) => k.startsWith('fs.auth.sb-token'))).toBe(true);
    expect(session.m.size).toBe(0);
    expect(await store.get('sb-token')).toBe('secret');
    setKeepSignedIn(false, s);
    expect(getKeepSignedIn(s)).toBe(false);
    expect([...local.m.keys()].filter((k) => k.includes('sb-token'))).toEqual([]);
    expect(await store.get('sb-token')).toBe('secret');
  });
  it('clearAuthStorage and remove erase tokens from both storages', async () => {
    const { local, session, s } = mk();
    const store = webSessionStore(s);
    await store.set('a', '1'); setKeepSignedIn(true, s); await store.set('b', '2');
    clearAuthStorage(s);
    expect([...local.m.keys(), ...session.m.keys()]).toEqual([]);
  });
  it('falls back to memory when storage is blocked', async () => {
    const store = webSessionStore({ local: null, session: null });
    await store.set('a', '1'); expect(await store.get('a')).toBe('1'); await store.remove('a'); expect(await store.get('a')).toBeNull();
  });
});

describe('expiry policy', () => {
  it('session-only ends after 30 minutes idle; activity resets it', () => {
    expect(expiryReason({ keep: false, now: 1000 + IDLE_LIMIT_MS - 1, lastActive: 1000, signedInAt: 0 })).toBeNull();
    expect(expiryReason({ keep: false, now: 1000 + IDLE_LIMIT_MS + 1, lastActive: 1000, signedInAt: 0 })).toBe('idle');
  });
  it('kept sessions end after 30 days regardless of activity', () => {
    expect(expiryReason({ keep: true, now: KEEP_LIMIT_MS - 1, lastActive: KEEP_LIMIT_MS - 1, signedInAt: 0 })).toBeNull();
    expect(expiryReason({ keep: true, now: KEEP_LIMIT_MS + 1, lastActive: KEEP_LIMIT_MS, signedInAt: 0 })).toBe('age');
  });
  it('the clock survives a reload via storage', () => {
    const { s } = mk();
    markSignedIn(s, 5000); noteActivity(s, 9000);
    expect(readClock(s)).toMatchObject({ keep: false, lastActive: 9000, signedInAt: 5000 });
  });
});

describe('Clear data from this browser (shared computers)', () => {
  it('removes sign-in, library database, caches, workers and settings', async () => {
    const { local, session, s } = mk();
    await webSessionStore(s).set('t', 'x'); local.setItem('faithscroll.embedConsent.v1', '{}'); local.setItem('other', '1');
    const calls: string[] = [];
    const done = await wipeBrowserData({ local, session, deleteDatabase: async (n) => void calls.push('db:' + n), cacheKeys: async () => ['a', 'b'], deleteCache: async (k) => void calls.push('cache:' + k), unregisterWorkers: async () => void calls.push('sw') });
    expect(calls).toEqual(['db:faithscroll', 'cache:a', 'cache:b', 'sw', 'db:faithscroll']); // the database is deleted twice, in case a snapshot was mid-write
    expect(done).toEqual(['sign-in', 'library', 'caches', 'workers', 'library again', 'settings']);
    expect(local.m.size + session.m.size).toBe(0);
  });
  it('keeps going if one step fails', async () => {
    const { local, session } = mk(); local.setItem('x', '1');
    const done = await wipeBrowserData({ local, session, deleteDatabase: async () => { throw new Error('blocked'); } });
    expect(done).toContain('settings'); expect(local.m.size).toBe(0);
  });
});
