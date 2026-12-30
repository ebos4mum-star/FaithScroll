// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import { createHash } from 'crypto';
import { sha256, canonical } from '../src/catalog/hash';
import { buildCatalog } from '../src/catalog/build';
import { syncCatalog, parseManifest, compareSemver, validateRemotePost } from '../src/catalog/sync';
import { CatalogStore } from '../src/catalog/store';
import { Repository } from '../src/db/repository';
import { LibraryStore } from '../src/db/library';
import type { SqlDb } from '../src/db/types';
import { CATALOG_POSTS } from '../src/data/posts';
import { TRIVIA } from '../src/data/trivia';
import { snapshotFromPost } from '../src/notes/snapshot';
import type { Post } from '../src/types';

function memoryDb(): SqlDb {
  const raw = new DatabaseSync(':memory:');
  return {
    execAsync: async (sql) => void raw.exec(sql),
    runAsync: async (sql, p = []) => { const r = raw.prepare(sql).run(...p); return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) }; },
    getAllAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => raw.prepare(sql).all(...p) as T[],
    getFirstAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => (raw.prepare(sql).get(...p) as T) ?? null,
  };
}
const BASE = 'https://cdn.example.org/faithscroll/';
const hostFor = (files: Record<string, string>, log: string[] = []) => async (url: string) => {
  log.push(url);
  const path = url.slice(BASE.length);
  if (!(path in files)) throw new Error('HTTP 404');
  return files[path];
};
async function setup() {
  const db = memoryDb(); const repo = new Repository(db); await repo.init(CATALOG_POSTS);
  return { db, repo, store: new CatalogStore(db) };
}
const owner = (id: string, title = 'A new owner story'): Post => {
  const base = CATALOG_POSTS[0];
  return { ...base, media: { ...base.media }, id, title, pack: { ...base.pack, id: id + '-pack', name: 'New Place' }, biblicalLocation: 'New Place' };
};

describe('catalog hashing', () => {
  it('sha256 matches Node crypto for edge cases', () => {
    for (const s of ['', 'abc', 'The quick brown fox jumps over the lazy dog', 'é☃😀 mixed', 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(64), 'x'.repeat(1000)]) expect(sha256(s)).toBe(createHash('sha256').update(s).digest('hex'));
  });
  it('canonical JSON is key-order independent', () => {
    expect(canonical({ b: 1, a: [2, { d: 1, c: 2 }] })).toBe(canonical({ a: [2, { c: 2, d: 1 }], b: 1 }));
  });
  it('semver comparison', () => { expect(compareSemver('1.2.0', '1.10.0')).toBe(-1); expect(compareSemver('2.0.0', '1.9.9')).toBe(1); expect(compareSemver('1.0.0', '1.0.0')).toBe(0); });
});

describe('catalog builder + sync', () => {
  it('bundled catalog round-trips: every built-in post passes remote validation', () => {
    for (const p of CATALOG_POSTS) expect(validateRemotePost(JSON.parse(canonical(p)))?.id).toBe(p.id);
  });
  it('builds a verifiable manifest and rejects tampering', () => {
    const { manifest, files } = buildCatalog({ posts: [owner('extra-1')], trivia: [], version: 1, now: '2026-12-15T00:00:00Z' });
    expect(() => parseManifest(files['manifest.json'])).not.toThrow();
    expect(manifest.items[0].path).toMatch(/^items\/post\/extra-1\.[0-9a-f]{12}\.json$/);
    expect(() => parseManifest(JSON.stringify({ ...manifest, items: [] }))).toThrow(/integrity/);
    expect(() => parseManifest(JSON.stringify({ ...manifest, items: [{ ...manifest.items[0], path: 'items/post/../../x.json' }] }))).toThrow();
  });
  it('first sync downloads everything; second sync is a no-op; incremental sync fetches only changes', async () => {
    const { repo, store } = await setup();
    const v1 = buildCatalog({ posts: [owner('extra-1'), owner('extra-2')], trivia: [], version: 1 });
    const log: string[] = [];
    let r = await syncCatalog({ fetchText: hostFor(v1.files, log), baseUrl: BASE, store, appVersion: '1.0.0', allowUnsigned: true });
    expect(r).toMatchObject({ status: 'updated', downloaded: 2, version: 1 });
    expect((await repo.loadPosts()).map((p) => p.id)).toEqual(expect.arrayContaining([...CATALOG_POSTS.map((p) => p.id), 'extra-1', 'extra-2']));

    log.length = 0;
    r = await syncCatalog({ fetchText: hostFor(v1.files, log), baseUrl: BASE, store, appVersion: '1.0.0', allowUnsigned: true });
    expect(r.status).toBe('up-to-date'); expect(log).toEqual([BASE + 'manifest.json']);

    const v2 = buildCatalog({ posts: [owner('extra-1'), owner('extra-2', 'Edited title'), owner('extra-3')], trivia: [], version: 2 });
    log.length = 0;
    r = await syncCatalog({ fetchText: hostFor({ ...v1.files, ...v2.files }, log), baseUrl: BASE, store, appVersion: '1.0.0', allowUnsigned: true });
    expect(r).toMatchObject({ status: 'updated', downloaded: 2, version: 2 });
    expect(log.length).toBe(3); // manifest + the 2 changed/new items only
    const posts = await repo.loadPosts();
    expect(posts.find((p) => p.id === 'extra-2')!.title).toBe('Edited title');
  });
  it('withdrawn items are hidden (including bundled ones) but personal notes and saved references survive', async () => {
    const { db, repo, store } = await setup();
    const lib = new LibraryStore(db);
    const target = CATALOG_POSTS[0];
    const note = await repo.createNote(snapshotFromPost(target), 'My reflection on this place');
    await repo.setUserState(target.id, { saved: true, liked: true });
    await lib.savePrayer(target.pack.id);
    const v1 = buildCatalog({ posts: [owner('extra-1')], trivia: [], version: 1, removed: [{ kind: 'post', id: target.id }] });
    await syncCatalog({ fetchText: hostFor(v1.files), baseUrl: BASE, store, appVersion: '1.0.0', allowUnsigned: true });
    expect((await repo.loadPosts()).some((p) => p.id === target.id)).toBe(false);
    expect((await repo.getNote(note.uid))!.body).toBe('My reflection on this place');
    expect((await repo.getNote(note.uid))!.postTitle).toBe(target.title);
    expect((await repo.getUserStates())[target.id]).toEqual({ liked: true, saved: true });
    expect((await lib.savedPrayers())[0].packId).toBe(target.pack.id);
    // later version re-publishes it
    const v2 = buildCatalog({ posts: [owner('extra-1'), target], trivia: [], version: 2 });
    await syncCatalog({ fetchText: hostFor(v2.files), baseUrl: BASE, store, appVersion: '1.0.0', allowUnsigned: true });
    expect((await repo.loadPosts()).some((p) => p.id === target.id)).toBe(true);
    // dropped from the manifest entirely => treated as removed
    const v3 = buildCatalog({ posts: [target], trivia: [], version: 3 });
    await syncCatalog({ fetchText: hostFor(v3.files), baseUrl: BASE, store, appVersion: '1.0.0', allowUnsigned: true });
    expect((await repo.loadPosts()).some((p) => p.id === 'extra-1')).toBe(false);
  });
  it('adds and removes trivia', async () => {
    const { repo, store } = await setup();
    const q = { ...TRIVIA[0], id: 'new-q', question: 'A brand-new question for the catalog?' };
    await syncCatalog({ fetchText: hostFor(buildCatalog({ posts: [], trivia: [q], version: 1, removed: [{ kind: 'trivia', id: TRIVIA[1].id }] }).files), baseUrl: BASE, store, appVersion: '1.0.0', allowUnsigned: true });
    const ids = (await repo.loadTrivia()).map((x) => x.id);
    expect(ids).toContain('new-q'); expect(ids).not.toContain(TRIVIA[1].id);
  });
  it('never applies a partially corrupt, tampered or hostile catalog', async () => {
    const { repo, store } = await setup();
    const good = buildCatalog({ posts: [owner('extra-1'), owner('extra-2')], trivia: [], version: 1 });
    const tampered = { ...good.files }; const p2 = good.manifest.items[1].path; tampered[p2] = tampered[p2].replace('A new owner story', 'Injected');
    expect(await syncCatalog({ fetchText: hostFor(tampered), baseUrl: BASE, store, appVersion: '1.0.0', allowUnsigned: true })).toMatchObject({ status: 'rejected' });
    expect((await store.state()).version).toBe(0);
    expect((await repo.loadPosts()).some((p) => p.id === 'extra-1')).toBe(false); // first item was valid but nothing was applied

    const evil = owner('evil-1'); (evil.media as { url: string }).url = 'javascript:alert(1)';
    const hostile = buildCatalog({ posts: [evil], trivia: [], version: 1 });
    expect(await syncCatalog({ fetchText: hostFor(hostile.files), baseUrl: BASE, store, appVersion: '1.0.0', allowUnsigned: true })).toMatchObject({ status: 'rejected' });
    expect(await syncCatalog({ fetchText: hostFor(good.files), baseUrl: 'http://insecure.example/', store, appVersion: '1.0.0', allowUnsigned: true })).toMatchObject({ status: 'rejected', reason: expect.stringMatching(/https/) });
    const future = buildCatalog({ posts: [], trivia: [], version: 1, minAppVersion: '9.0.0' });
    expect(await syncCatalog({ fetchText: hostFor(future.files), baseUrl: BASE, store, appVersion: '1.0.0', allowUnsigned: true })).toMatchObject({ status: 'rejected' });
    expect(await syncCatalog({ fetchText: hostFor({ 'manifest.json': '{ nope' }), baseUrl: BASE, store, appVersion: '1.0.0', allowUnsigned: true })).toMatchObject({ status: 'rejected' });
  });
  it('stays fully usable offline and ignores downgrade attempts', async () => {
    const { repo, store } = await setup();
    const v2 = buildCatalog({ posts: [owner('extra-1')], trivia: [], version: 2 });
    await syncCatalog({ fetchText: hostFor(v2.files), baseUrl: BASE, store, appVersion: '1.0.0', allowUnsigned: true });
    const offline = await syncCatalog({ fetchText: async () => { throw new Error('Network request failed (fetch)'); }, baseUrl: BASE, store, appVersion: '1.0.0', allowUnsigned: true });
    expect(offline.status).toBe('offline');
    expect((await repo.loadPosts()).some((p) => p.id === 'extra-1')).toBe(true); // educational text still available
    const v1 = buildCatalog({ posts: [], trivia: [], version: 1 });
    expect((await syncCatalog({ fetchText: hostFor(v1.files), baseUrl: BASE, store, appVersion: '1.0.0', allowUnsigned: true })).status).toBe('rejected');
    expect((await repo.loadPosts()).some((p) => p.id === 'extra-1')).toBe(true);
  });
  it('bundled reseeding does not erase downloaded content', async () => {
    const { repo, store } = await setup();
    await syncCatalog({ fetchText: hostFor(buildCatalog({ posts: [owner('extra-1')], trivia: [], version: 1 }).files), baseUrl: BASE, store, appVersion: '1.0.0', allowUnsigned: true });
    const bundled = CATALOG_POSTS.slice(0, 5); // simulate an app update with different bundled content
    await repo.init(bundled);
    const ids = (await repo.loadPosts()).map((p) => p.id);
    expect(ids).toContain('extra-1'); expect(ids).toHaveLength(bundled.length + 1);
  });
});

import { maybeSyncCatalog, catalogBaseUrl } from '../src/catalog/auto';
import { APP_VERSION } from '../src/appInfo';
import app from '../app.json';

describe('automatic catalog refresh', () => {
  it('is off without a catalog URL, throttled, and silent on failure', async () => {
    const { repo } = await setup();
    expect(catalogBaseUrl({})).toBeNull(); expect(catalogBaseUrl({ EXPO_PUBLIC_CATALOG_URL: 'http://x.test/' })).toBeNull();
    const env = { EXPO_PUBLIC_CATALOG_URL: BASE, EXPO_PUBLIC_CATALOG_ALLOW_UNSIGNED: '1' };
    expect(await maybeSyncCatalog(repo, { env: {} })).toBeNull();
    const files = buildCatalog({ posts: [owner('auto-1')], trivia: [], version: 1 }).files;
    const calls: string[] = [];
    const f = hostFor(files, calls);
    expect((await maybeSyncCatalog(repo, { env, fetchText: f, now: () => 1000 }))?.status).toBe('updated');
    const n = calls.length;
    expect(await maybeSyncCatalog(repo, { env, fetchText: f, now: () => 2000 })).toBeNull(); // throttled
    expect(calls.length).toBe(n);
    expect((await maybeSyncCatalog(repo, { env, fetchText: async () => { throw new Error('offline'); }, now: () => 1000 + 13 * 3600_000 }))?.status).toBe('offline');
  });
  it('APP_VERSION matches app.json', () => expect(APP_VERSION).toBe(app.expo.version));
});
