/**
 * End-to-end publishing workflow against a temporary project folder, with REAL Ed25519 signing and the app's REAL sync code and SQLite schema:
 * media URL -> biblical context -> Scripture -> prayer -> review/rights -> signed catalog -> app sync -> rollback as a newer signed release.
 * The "host" is an in-memory file map (no server exists yet). Reviewer names are FICTIONAL TEST FIXTURES; no real review happened.
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { generate, listReleases, planRollback, rollback, saveFile, readState } from '../admin/api';
import { generateSigningKey, signManifestText } from '../src/catalog/sign';
import { buildCatalog } from '../src/catalog/build';
import { parseTrustedKeys } from '../src/catalog/signature';
import { syncCatalog } from '../src/catalog/sync';
import { CatalogStore } from '../src/catalog/store';
import { Repository } from '../src/db/repository';
import type { SqlDb } from '../src/db/types';
import { CATALOG_POSTS } from '../src/data/posts';
import { LOCATIONS } from '../src/data/locations';
import { analyzeUrl } from '../src/admin/logic';
import type { OwnerEntry, OwnerFile } from '../src/content/validate';

function memoryDb(): SqlDb {
  const raw = new DatabaseSync(':memory:');
  return {
    execAsync: async (sql) => void raw.exec(sql),
    runAsync: async (sql, p = []) => { const r = raw.prepare(sql).run(...p); return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) }; },
    getAllAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => raw.prepare(sql).all(...p) as T[],
    getFirstAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => (raw.prepare(sql).get(...p) as T) ?? null,
  };
}
const REVIEWED = { by: 'Fictional Test Reviewer', on: '2027-01-01' };
const key = generateSigningKey();
let root = '';
let keyFile = '';
const BASE = 'https://cdn.example.org/fs/';

const mkEntry = (id: string, yt: string, over: Partial<OwnerEntry> = {}): OwnerEntry => ({
  id, status: 'ready', url: `https://www.youtube.com/watch?v=${yt}`, title: `Story ${id}`, creator: { name: 'A Creator' }, ownerConfirmedEmbedRights: true, durationSec: 45,
  newPack: { ...(LOCATIONS.capernaum as object), id: `${id}-pack`, review: { biblical: REVIEWED, historical: REVIEWED, theological: REVIEWED } } as OwnerEntry['newPack'],
  mediaReview: { watchedBy: 'Fictional Test Reviewer', watchedOn: '2027-01-01', attributionConfirmed: true, embeddingRightsConfirmed: true, evidence: 'Fixture' },
  scriptureLinks: [{ reference: 'Mark 1:21-28', relation: 'direct' }],
  ...over,
});
const setFile = (f: OwnerFile) => { const rev = readState(root).rev; saveFile(root, f, rev); };
const distFiles = (): Record<string, string> => {
  const out: Record<string, string> = {}; const base = join(root, 'content', 'dist');
  const walk = (d: string) => readdirSync(d).forEach((n) => { const p = join(d, n); statSync(p).isDirectory() ? walk(p) : (out[relative(base, p).split('\\').join('/')] = readFileSync(p, 'utf8')); });
  walk(base); return out;
};
const clientSync = async (store: CatalogStore) => syncCatalog({ fetchText: async (u) => { const f = distFiles()[u.slice(BASE.length)]; if (f === undefined) throw new Error('HTTP 404'); return f; }, baseUrl: BASE, store, appVersion: '1.0.0', trustedKeys: parseTrustedKeys(`k1:${key.publicKey}`), now: () => Date.now() });

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'fs-pub-'));
  mkdirSync(join(root, 'content'), { recursive: true });
  writeFileSync(join(root, 'content', 'entries.json'), JSON.stringify({ version: 1, entries: [] }));
  keyFile = join(root, 'key.pem'); writeFileSync(keyFile, key.privatePem);
  process.env.FAITHSCROLL_SIGNING_KEY_FILE = keyFile;
});
afterAll(() => { delete process.env.FAITHSCROLL_SIGNING_KEY_FILE; rmSync(root, { recursive: true, force: true }); });

describe('publishing workflow end to end', () => {
  const store = (async () => { const db = memoryDb(); await new Repository(db).init(CATALOG_POSTS); return new CatalogStore(db); })();

  it('step 1: a pasted media URL is recognised', () => {
    expect(analyzeUrl('https://www.youtube.com/watch?v=5t6EEYsx81E')).toMatchObject({ ok: true, platform: 'YouTube' });
  });

  it('steps 2-6: a fully reviewed entry publishes as a SIGNED v1 and every app syncs it', async () => {
    setFile({ version: 1, entries: [mkEntry('alpha', '5t6EEYsx81E')] });
    const r = generate(root, true);
    expect(r).toMatchObject({ ok: true, written: true, version: 1 });
    expect(Object.keys(distFiles())).toContain('manifest.sig.json');
    const res = await clientSync(await store);
    expect(res).toMatchObject({ status: 'updated', version: 1 });
  });

  it('an entry without reviewer sign-offs cannot be published (nothing is written)', () => {
    const bad = mkEntry('beta', 'DWifaEKjjtc'); delete (bad as Partial<OwnerEntry>).mediaReview;
    setFile({ version: 1, entries: [mkEntry('alpha', '5t6EEYsx81E'), bad] });
    const r = generate(root, true);
    expect(r.ok).toBe(false); expect(r.written).toBe(false);
    expect(readState(root).dist?.version).toBe(1);
  });

  it('release 2 adds a post; release 3 unpublishes it (tombstone); both sync in order', async () => {
    setFile({ version: 1, entries: [mkEntry('alpha', '5t6EEYsx81E'), mkEntry('gamma', 'Cxqe8_Ufjo8')] });
    expect(generate(root, true)).toMatchObject({ written: true, version: 2 });
    expect(await clientSync(await store)).toMatchObject({ status: 'updated', version: 2 });
    setFile({ version: 1, entries: [mkEntry('alpha', '5t6EEYsx81E'), mkEntry('gamma', 'Cxqe8_Ufjo8', { status: 'unpublished' })] });
    expect(generate(root, true)).toMatchObject({ written: true, version: 3 });
    expect(await clientSync(await store)).toMatchObject({ status: 'updated', version: 3 });
    expect(listReleases(root).map((x) => x.version)).toEqual([3, 2, 1]);
  });

  it('rollback: restoring release 2 requires confirming the republished item, then publishes a NEW signed version 4', async () => {
    const preview = planRollback(root, 2);
    expect(preview).toMatchObject({ ok: true, changed: true, newVersion: 4, currentVersion: 3 });
    expect(preview.republished).toEqual(['post:gamma']);
    expect(() => rollback(root, 2)).toThrow(/taken down since/);
    const r = rollback(root, 2, { confirmRepublish: true });
    expect(r).toMatchObject({ written: true, newVersion: 4 });
    expect(readState(root).dist?.version).toBe(4);
    // a device that already holds v3 accepts v4: the version only ever goes up, protection is intact
    expect(await clientSync(await store)).toMatchObject({ status: 'updated', version: 4 });
    expect(Object.keys(distFiles())).toContain('manifest.sig.json');
  });

  it('rollback protection is not weakened: a device at v4 rejects a replayed older (validly signed) v2', async () => {
    const s = await store;
    const old = JSON.parse(distFiles()['manifest.json']); // current v4 layout reused for shape
    expect(old.version).toBe(4);
    const c = buildCatalog({ posts: [CATALOG_POSTS[0]], trivia: [], version: 2 });
    const files = { ...c.files, 'manifest.sig.json': JSON.stringify(signManifestText(c.files['manifest.json'], key.privatePem, 'k1')) };
    const r = await syncCatalog({ fetchText: async (u) => { const f = files[u.slice(BASE.length) as keyof typeof files]; if (f === undefined) throw new Error('HTTP 404'); return f; }, baseUrl: BASE, store: s, appVersion: '1.0.0', trustedKeys: parseTrustedKeys(`k1:${key.publicKey}`), now: () => Date.now() });
    expect(r.status).toBe('rejected');
  });

  it('rollback refuses to write unsigned catalogs and restores entries.json if signing fails', () => {
    const before = readFileSync(join(root, 'content', 'entries.json'), 'utf8');
    setFile({ version: 1, entries: [mkEntry('alpha', '5t6EEYsx81E')] });
    const mid = readFileSync(join(root, 'content', 'entries.json'), 'utf8');
    delete process.env.FAITHSCROLL_SIGNING_KEY_FILE;
    expect(() => rollback(root, 1)).toThrow(/unsigned/);
    process.env.FAITHSCROLL_SIGNING_KEY_FILE = join(root, 'missing.pem');
    expect(() => rollback(root, 1, { confirmRepublish: true })).toThrow();
    expect(readFileSync(join(root, 'content', 'entries.json'), 'utf8')).toBe(mid);
    process.env.FAITHSCROLL_SIGNING_KEY_FILE = keyFile;
    expect(before).not.toBe('');
  });

  it('a release with no saved copy cannot be restored', () => {
    expect(() => planRollback(root, 99)).toThrow(/no saved copy/);
  });
});

describe('what can and cannot reach the production catalog', () => {
  const published = (): string[] => {
    const m = JSON.parse(distFiles()['manifest.json'] ?? '{}');
    return (m.items ?? []).filter((i: { kind: string }) => i.kind === 'post').map((i: { id: string }) => i.id);
  };
  const allDist = () => Object.values(distFiles()).join('\n');

  it('only entries marked ready (published) are in the catalog; draft, review, approved, rejected and unpublished never are', () => {
    const statuses = ['draft', 'review', 'approved', 'rejected', 'unpublished'] as const;
    const ids = ['yt01', 'yt02', 'yt03', 'yt04', 'yt05'];
    setFile({ version: 1, entries: [
      mkEntry('live', '5t6EEYsx81E'),
      ...statuses.map((s, i) => mkEntry(`not-${s}`, `AAAAAAAA${ids[i].slice(2)}${i}`.slice(0, 11), { status: s, approval: { by: 'Fictional Approver', on: '2027-01-01' } })),
    ] });
    generate(root, true);
    const ids2 = published();
    expect(ids2).toContain('live');
    for (const s of statuses) expect(ids2).not.toContain(`not-${s}`);
  });

  it('development sample posts never appear in a signed catalog', () => {
    const dev = CATALOG_POSTS.map((p) => p.id);
    const ids2 = published();
    for (const id of dev) expect(ids2).not.toContain(id);
  });

  it('reviewer names, evidence, approvals and notes never appear in anything that is uploaded', () => {
    setFile({ version: 1, entries: [mkEntry('live', '5t6EEYsx81E', { notes: 'PRIVATE-OWNER-NOTE', approval: { by: 'Secret Approver Name', on: '2027-01-01' } })] });
    generate(root, true);
    const out = allDist();
    for (const secret of ['Fictional Test Reviewer', 'Secret Approver Name', 'PRIVATE-OWNER-NOTE', 'Fixture', 'BEGIN PRIVATE KEY', key.privatePem.split('\n')[1]]) expect(out).not.toContain(secret);
  });
});
