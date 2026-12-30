// Real cryptography: signatures are produced by Node's Ed25519 (the owner's tooling) and verified by the app's verifier (@noble/curves).
// The network host is simulated by an in-memory file map; no real catalog server exists yet.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import { buildCatalog } from '../src/catalog/build';
import { generateSigningKey, signManifestText } from '../src/catalog/sign';
import { parseTrustedKeys, verifyManifestSignature } from '../src/catalog/signature';
import { syncCatalog } from '../src/catalog/sync';
import { CatalogStore } from '../src/catalog/store';
import { maybeSyncCatalog } from '../src/catalog/auto';
import { Repository } from '../src/db/repository';
import type { SqlDb } from '../src/db/types';
import { CATALOG_POSTS } from '../src/data/posts';
import type { Post } from '../src/types';

function memoryDb(): SqlDb {
  const db = new DatabaseSync(':memory:');
  return {
    execAsync: async (sql) => void db.exec(sql),
    runAsync: async (sql, p = []) => { const r = db.prepare(sql).run(...p); return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) }; },
    getAllAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => db.prepare(sql).all(...p) as T[],
    getFirstAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => (db.prepare(sql).get(...p) as T) ?? null,
  };
}
const BASE = 'https://cdn.example.org/fs/';
const host = (files: Record<string, string>) => async (url: string) => { const f = files[url.slice(BASE.length)]; if (f === undefined) throw new Error('HTTP 404'); return f; };
const post = (id: string): Post => ({ ...CATALOG_POSTS[0], id });
const freshStore = async () => { const db = memoryDb(); await new Repository(db).init(CATALOG_POSTS); return new CatalogStore(db); };
const key = generateSigningKey();
const other = generateSigningKey();
const trusted = parseTrustedKeys(`k1:${key.publicKey}`);
const signed = (opts: Parameters<typeof buildCatalog>[0], k = key, id = 'k1'): Record<string, string> => {
  const c = buildCatalog(opts);
  return { ...c.files, 'manifest.sig.json': JSON.stringify(signManifestText(c.files['manifest.json'], k.privatePem, id)) };
};
async function sync(files: Record<string, string>, over: Partial<Parameters<typeof syncCatalog>[0]> = {}, store?: CatalogStore) {
  const s = store ?? (await freshStore());
  const r = await syncCatalog({ fetchText: host(files), baseUrl: BASE, store: s, appVersion: '1.0.0', trustedKeys: trusted, ...over });
  return { r, s };
}
const T0 = Date.parse('2027-01-01T00:00:00Z');

describe('signed catalogs (audit SEC-06)', () => {
  it('accepts a correctly signed catalog', async () => {
    const { r } = await sync(signed({ posts: [post('a1')], trivia: [], version: 1, now: new Date(T0).toISOString() }), { now: () => T0 });
    expect(r).toMatchObject({ status: 'updated', downloaded: 1 });
  });
  it('rejects an unsigned catalog when a key is configured', async () => {
    const files = buildCatalog({ posts: [post('a1')], trivia: [], version: 1, now: new Date(T0).toISOString() }).files;
    expect((await sync(files, { now: () => T0 })).r).toMatchObject({ status: 'rejected', reason: expect.stringMatching(/not signed/) });
  });
  it('rejects a manifest edited after signing, even with a recomputed internal hash', async () => {
    const f = signed({ posts: [post('a1')], trivia: [], version: 1, now: new Date(T0).toISOString() });
    const m = JSON.parse(f['manifest.json']); m.minAppVersion = '1.0.1'; f['manifest.json'] = JSON.stringify(m, null, 2);
    expect((await sync(f, { now: () => T0 })).r).toMatchObject({ status: 'rejected', reason: expect.stringMatching(/signature/) });
  });
  it('rejects a catalog signed by a different key, or naming an unknown key id', async () => {
    const opts = { posts: [post('a1')], trivia: [], version: 1, now: new Date(T0).toISOString() };
    expect((await sync(signed(opts, other), { now: () => T0 })).r.status).toBe('rejected');
    expect((await sync(signed(opts, key, 'zzz'), { now: () => T0 })).r.status).toBe('rejected');
  });
  it('refuses to sync at all in a build with no key unless explicitly allowed (development)', async () => {
    const f = signed({ posts: [], trivia: [], version: 1 });
    expect((await sync(f, { trustedKeys: [] })).r).toMatchObject({ status: 'rejected', reason: expect.stringMatching(/no catalog signing key/) });
    expect((await sync(f, { trustedKeys: [], allowUnsigned: true })).r.status).toBe('updated');
  });
  it('rollback protection: an older or conflicting same-version signed catalog is ignored', async () => {
    const s = await freshStore();
    const now = new Date(T0).toISOString();
    await sync(signed({ posts: [post('a1')], trivia: [], version: 2, now }), { now: () => T0 }, s);
    expect((await sync(signed({ posts: [post('a1')], trivia: [], version: 1, now }), { now: () => T0 }, s)).r).toMatchObject({ status: 'rejected', reason: expect.stringMatching(/older/) });
    expect((await sync(signed({ posts: [post('a2')], trivia: [], version: 2, now }), { now: () => T0 }, s)).r).toMatchObject({ status: 'rejected', reason: expect.stringMatching(/conflicting/) });
  });
  it('freeze protection: an expired manifest is ignored', async () => {
    const f = signed({ posts: [post('a1')], trivia: [], version: 1, now: new Date(T0).toISOString(), validDays: 30 });
    expect((await sync(f, { now: () => T0 + 31 * 86400_000 })).r).toMatchObject({ status: 'rejected', reason: expect.stringMatching(/expired/) });
    expect((await sync(f, { now: () => T0 + 29 * 86400_000 })).r.status).toBe('updated');
  });
  it('a tampered item is still rejected by its hash even when the manifest signature is valid', async () => {
    const f = signed({ posts: [post('a1')], trivia: [], version: 1, now: new Date(T0).toISOString() });
    const path = Object.keys(f).find((k) => k.startsWith('items/post/'))!;
    f[path] = f[path].replace('"title"', '"title":"x","t2"');
    expect((await sync(f, { now: () => T0 })).r.status).toBe('rejected');
  });
  it('verifies only exact bytes and tolerates garbage input', () => {
    const text = '{"a":1}';
    const sig = signManifestText(text, key.privatePem, 'k1');
    expect(verifyManifestSignature(text, sig, trusted)).toBe(true);
    expect(verifyManifestSignature(text + ' ', sig, trusted)).toBe(false);
    expect(verifyManifestSignature(text, { ...sig, signature: 'AAAA' }, trusted)).toBe(false);
    expect(parseTrustedKeys('bad, k:short, k1:' + key.publicKey)).toHaveLength(1);
  });
  it('the app entry point fails closed: a catalog URL with no configured key never syncs', async () => {
    const repo = new Repository(memoryDb()); await repo.init(CATALOG_POSTS);
    const f = signed({ posts: [post('a1')], trivia: [], version: 1 });
    const r = await maybeSyncCatalog(repo, { env: { EXPO_PUBLIC_CATALOG_URL: BASE }, fetchText: host(f), force: true });
    expect(r?.status).toBe('rejected');
    const ok = await maybeSyncCatalog(repo, { env: { EXPO_PUBLIC_CATALOG_URL: BASE, EXPO_PUBLIC_CATALOG_PUBLIC_KEYS: `k1:${key.publicKey}` }, fetchText: host(f), force: true });
    expect(ok?.status).toBe('updated');
  });
});
