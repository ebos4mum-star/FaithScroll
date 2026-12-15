import { memoryKeyValueStore, migrateLegacyTokens, secureKeyValueStore, type SecureBackend } from '../src/community/secureStore';
import { heldPostIds, resetHoldsCache, withoutHeld } from '../src/catalog/holds';
import type { CommunityService } from '../src/community/types';
import type { Post } from '../src/types';

// Mocked native backend (a Map). This verifies our chunking/migration logic, NOT the real Keychain/Keystore (needs a device).
function fakeBackend() {
  const m = new Map<string, string>();
  const b: SecureBackend = {
    getItemAsync: async (k) => m.get(k) ?? null,
    setItemAsync: async (k, v) => { if (!/^[A-Za-z0-9._-]+$/.test(k)) throw new Error('bad key ' + k); m.set(k, v); },
    deleteItemAsync: async (k) => { m.delete(k); },
  };
  return { m, b };
}

describe('secure token storage', () => {
  it('round-trips a value larger than one chunk using only legal key characters', async () => {
    const { m, b } = fakeBackend();
    const s = secureKeyValueStore(b, 10);
    const v = 'x'.repeat(35) + '{"a":1}';
    await s.set('sb-proj:auth/token', v);
    expect(await s.get('sb-proj:auth/token')).toBe(v);
    expect(m.size).toBeGreaterThan(2);
  });
  it('overwrites and removes without leaving stale chunks', async () => {
    const { m, b } = fakeBackend();
    const s = secureKeyValueStore(b, 5);
    await s.set('k', 'a'.repeat(30));
    await s.set('k', 'short');
    expect(await s.get('k')).toBe('short');
    await s.remove('k');
    expect(await s.get('k')).toBeNull();
    expect(m.size).toBe(0);
  });
  it('returns null when a chunk is missing or the count is corrupt', async () => {
    const { m, b } = fakeBackend();
    const s = secureKeyValueStore(b, 5);
    await s.set('k', 'a'.repeat(20));
    m.delete('fs.k.1');
    expect(await s.get('k')).toBeNull();
    m.set('fs.k.n', '9999');
    expect(await s.get('k')).toBeNull();
  });
  it('memory fallback never persists', async () => {
    const a = memoryKeyValueStore();
    await a.set('k', 'v');
    expect(await a.get('k')).toBe('v');
    expect(await memoryKeyValueStore().get('k')).toBeNull();
  });
  it('migrates plaintext prefs into secure storage and deletes the plaintext copy', async () => {
    const prefs = new Map([['sb.tok', 'secret'], ['other', 'keep']]);
    const legacy = { getPref: async (k: string) => prefs.get(k) ?? null, deletePref: async (k: string) => { prefs.delete(k); } };
    const { b } = fakeBackend();
    const to = secureKeyValueStore(b);
    expect(await migrateLegacyTokens(legacy, to, ['tok', 'absent'])).toBe(1);
    expect(await to.get('tok')).toBe('secret');
    expect(prefs.has('sb.tok')).toBe(false);
    expect(prefs.get('other')).toBe('keep');
  });
});

describe('catalog holds', () => {
  const post = (id: string) => ({ id } as Post);
  const svc = (ids: string[] | Error, status = 'ready') => ({ status, catalogHeld: jest.fn(async () => { if (ids instanceof Error) throw ids; return ids; }) }) as unknown as CommunityService & { catalogHeld: jest.Mock };
  beforeEach(resetHoldsCache);
  it('removes held posts and caches the answer', async () => {
    const c = svc(['b']);
    expect((await withoutHeld([post('a'), post('b')], c, 1000)).map((p) => p.id)).toEqual(['a']);
    await withoutHeld([post('a')], c, 2000);
    expect(c.catalogHeld).toHaveBeenCalledTimes(1);
  });
  it('fails open when offline and does nothing without a backend', async () => {
    expect((await withoutHeld([post('a')], svc(new Error('offline')), 1)).length).toBe(1);
    resetHoldsCache();
    const off = svc(['a'], 'unavailable');
    expect((await heldPostIds(off)).size).toBe(0);
    expect(off.catalogHeld).not.toHaveBeenCalled();
  });
  it('refreshes after the TTL', async () => {
    const c = svc(['a']);
    await heldPostIds(c, 0); await heldPostIds(c, 11 * 60_000);
    expect(c.catalogHeld).toHaveBeenCalledTimes(2);
  });
});

describe('web token storage', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { webKeyValueStore } = require('../src/community/secureStore');
  it('persists in the provided browser storage and removes on sign-out', async () => {
    const m = new Map<string, string>();
    const store = webKeyValueStore({ getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) });
    await store.set('sb-token', 'abc');
    expect([...m.keys()].every((k) => k.startsWith('fs.auth.'))).toBe(true);
    expect(await store.get('sb-token')).toBe('abc');
    await store.remove('sb-token');
    expect(await store.get('sb-token')).toBeNull();
  });
  it('falls back to memory when storage throws (private mode)', async () => {
    const boom = () => { throw new Error('blocked'); };
    const store = webKeyValueStore({ getItem: boom, setItem: boom, removeItem: boom });
    await store.set('k', 'v');
    expect(await store.get('k')).toBe('v');
  });
  it('treats missing storage as memory', async () => {
    const store = webKeyValueStore(null);
    await store.set('k', 'v'); expect(await store.get('k')).toBe('v');
  });
});
