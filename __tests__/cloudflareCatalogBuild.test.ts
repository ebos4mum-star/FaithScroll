/**
 * The Cloudflare Pages catalog build (scripts/cloudflare-catalog-build.mjs) end to end, with REAL Ed25519 signing, the app's REAL sync and verification code,
 * a local HTTP server standing in for the live catalog, and a fictional private content root. Reviewer names below are FICTIONAL TEST FIXTURES.
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import { execFileSync, spawn } from 'node:child_process';
import { createServer, type Server } from 'node:http';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { generateSigningKey } from '../src/catalog/sign';
import { parseTrustedKeys } from '../src/catalog/signature';
import { syncCatalog } from '../src/catalog/sync';
import { CatalogStore } from '../src/catalog/store';
import { Repository } from '../src/db/repository';
import type { SqlDb } from '../src/db/types';
import { LOCATIONS } from '../src/data/locations';
import type { OwnerEntry } from '../src/content/validate';

// This suite is a REAL end-to-end test: several `it`s spawn 2-3 separate child Node processes (one full
// `cloudflare-catalog-build.mjs` run each), plus real git commands and file I/O. Jest's default 5000ms
// per-test timeout is too tight for that under any real system load (confirmed: the failures were always
// a `jest-circus` "Exceeded timeout of 5000 ms" on the test doing 3 builds, which then starves the later
// tests in the same describe block of the state they depend on -- not an app-code bug or real flakiness).
jest.setTimeout(30000);

const memoryDb = (): SqlDb => {
  const raw = new DatabaseSync(':memory:');
  return {
    execAsync: async (sql) => void raw.exec(sql),
    runAsync: async (sql, p = []) => { const r = raw.prepare(sql).run(...p); return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) }; },
    getAllAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => raw.prepare(sql).all(...p) as T[],
    getFirstAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => (raw.prepare(sql).get(...p) as T) ?? null,
  };
};
const REVIEWED = { by: 'Fictional Secret Reviewer', on: '2027-01-01' };
const key = generateSigningKey();
const wrongKey = generateSigningKey();
const NOTE = 'PRIVATE-NOTE-do-not-publish';
const mk = (id: string, yt: string, over: Partial<OwnerEntry> = {}): OwnerEntry => ({
  id, status: 'ready', url: `https://www.youtube.com/shorts/${yt}`, title: `Story ${id}`, creator: { name: 'A Creator' }, ownerConfirmedEmbedRights: true, durationSec: 45, notes: NOTE,
  newPack: { ...(LOCATIONS.capernaum as object), id: `${id}-pack`, review: { biblical: REVIEWED, historical: REVIEWED, theological: REVIEWED } } as OwnerEntry['newPack'],
  mediaReview: { watchedBy: 'Fictional Secret Reviewer', watchedOn: '2027-01-01', attributionConfirmed: true, embeddingRightsConfirmed: true, evidence: 'Fictional evidence note' },
  approval: { by: 'Fictional Approver Person', on: '2027-01-01' },
  scriptureLinks: [{ reference: 'Mark 1:21-28', relation: 'direct' }],
  ...over,
});
const draft = (id: string, yt: string) => mk(id, yt, { status: 'draft', approval: undefined, mediaReview: undefined, ownerConfirmedEmbedRights: false });

let base = '';
let liveDir = '';
let server: Server;
let liveUrl = '';
const root = () => join(base, 'private');
const setEntries = (entries: OwnerEntry[]) => writeFileSync(join(root(), 'content', 'entries.json'), JSON.stringify({ version: 1, entries }));
const dist = () => join(root(), 'content', 'dist');
const filesOf = (d: string): Record<string, string> => {
  const out: Record<string, string> = {};
  const walk = (p: string) => readdirSync(p).forEach((n) => { const f = join(p, n); statSync(f).isDirectory() ? walk(f) : (out[relative(d, f).split('\\').join('/')] = readFileSync(f, 'utf8')); });
  if (existsSync(d)) walk(d);
  return out;
};
function build(env: Record<string, string> = {}): Promise<{ code: number; log: string }> {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [join(__dirname, '..', 'scripts', 'cloudflare-catalog-build.mjs')], { cwd: root(), env: { ...process.env, CATALOG_SIGNING_KEY: key.privatePem, LIVE_CATALOG_URL: liveUrl, ...env } });
    let log = ''; p.stdout.on('data', (d) => (log += d)); p.stderr.on('data', (d) => (log += d));
    p.on('close', (code) => resolve({ code: code ?? -1, log }));
  });
}
/** "Deploying" = what Cloudflare does after a successful build: the output becomes the live catalog. */
const deploy = () => { rmSync(liveDir, { recursive: true, force: true }); cpSync(dist(), liveDir, { recursive: true }); };
const apps = async (publicKey = key.publicKey) => {
  const db = memoryDb(); await new Repository(db).init([]); const store = new CatalogStore(db);
  const sync = () => syncCatalog({ fetchText: async (u) => { const f = filesOf(liveDir)[u.slice('https://cat.example/'.length)]; if (f === undefined) throw new Error('HTTP 404'); return f; }, baseUrl: 'https://cat.example/', store, appVersion: '1.0.0', trustedKeys: parseTrustedKeys(`k1:${publicKey}`), now: () => Date.now() });
  return { store, sync };
};
const liveVersion = () => (existsSync(join(liveDir, 'manifest.json')) ? JSON.parse(readFileSync(join(liveDir, 'manifest.json'), 'utf8')).version : 0);

beforeAll(async () => {
  base = mkdtempSync(join(tmpdir(), 'fs-cfbuild-')); liveDir = join(base, 'live'); mkdirSync(liveDir);
  mkdirSync(join(root(), 'content', 'library'), { recursive: true });
  cpSync(join(__dirname, '..', 'content', 'library', 'packs.json'), join(root(), 'content', 'library', 'packs.json'));
  server = createServer((req, res) => { const f = filesOf(liveDir)[(req.url ?? '/').slice(1).split('?')[0]]; if (f === undefined) { res.statusCode = 404; res.end(); } else res.end(f); });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  liveUrl = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;
});
afterAll(() => { server.close(); rmSync(base, { recursive: true, force: true }); });

describe('Cloudflare catalog build: signing, verification, leak prevention, recovery', () => {
  it('refuses to run without the signing secret, and never prints the key', async () => {
    setEntries([]);
    const r = await build({ CATALOG_SIGNING_KEY: '' });
    expect(r.code).toBe(1); expect(r.log).toMatch(/CATALOG_SIGNING_KEY secret is missing/);
    const ok = await build();
    expect(ok.code).toBe(0);
    expect(ok.log).not.toContain('PRIVATE KEY'); expect(ok.log).not.toContain(key.privatePem.split('\n')[1]);
  });

  it('only published (ready) entries are released; the six-style drafts never are', async () => {
    setEntries([mk('alpha', '5t6EEYsx81E'), draft('draft-one', 'DWifaEKjjtc'), draft('draft-two', 'Cxqe8_Ufjo8'), mk('rej', 'AAAAAAAAAA1', { status: 'rejected' })]);
    const r = await build(); if (r.code !== 0) console.log(r.log); expect(r.code).toBe(0);
    const m = JSON.parse(readFileSync(join(dist(), 'manifest.json'), 'utf8'));
    expect(m.items.map((i: { id: string }) => i.id)).toEqual(['alpha']);
    deploy();
  });

  it('the output carries only public files and no confidential text, reviewer names or key material', () => {
    const files = filesOf(dist());
    for (const name of Object.keys(files)) expect(name).toMatch(/^(manifest\.json|manifest\.sig\.json|_headers|robots\.txt|items\/(post|trivia)\/[\w.-]+\.json)$/);
    const all = Object.values(files).join('\n');
    for (const s of [NOTE, 'Fictional Secret Reviewer', 'Fictional Approver Person', 'Fictional evidence note', 'PRIVATE KEY', key.privatePem.split('\n')[1], 'entries.json']) expect(all).not.toContain(s);
    expect(files['_headers']).toContain('Access-Control-Allow-Origin: *');
    expect(files['robots.txt']).toContain('Disallow: /');
    expect(existsSync(join(root(), 'content', 'releases'))).toBe(false); // confidential snapshots are deleted, never deployed
  });

  it('a device holding the public key accepts the signed release; a different key or a tampered file is rejected', async () => {
    const good = await apps(); expect(await (await good).sync()).toMatchObject({ status: 'updated', version: 1 });
    const other = await apps(wrongKey.publicKey); const res = await other.sync();
    expect(res.status).not.toBe('updated');
    // Tamper with the live manifest after signing.
    const m = join(liveDir, 'manifest.json'); const orig = readFileSync(m, 'utf8');
    writeFileSync(m, orig.replace('"version": 1', '"version": 9'));
    const t = await apps(); expect((await t.sync()).status).not.toBe('updated');
    writeFileSync(m, orig);
  });

  it('a new release is numbered above the live one, restored from the live catalog; an unchanged rebuild keeps the version', async () => {
    const same = await build(); expect(same.code).toBe(0); expect(same.log).toMatch(/stays at version 1/);
    setEntries([mk('alpha', '5t6EEYsx81E'), mk('beta', 'DWifaEKjjtc')]);
    const r = await build(); expect(r.code).toBe(0); expect(r.log).toMatch(/version 2/);
    deploy();
    const a = await apps(); expect(await a.sync()).toMatchObject({ status: 'updated', version: 2 });
  });

  it('failed-deployment recovery: an invalid release fails the build, the live catalog stays, and the next good build continues in order', async () => {
    const before = liveVersion(); expect(before).toBe(2);
    const bad = mk('gamma', 'Cxqe8_Ufjo8'); delete (bad as Partial<OwnerEntry>).mediaReview;
    setEntries([mk('alpha', '5t6EEYsx81E'), mk('beta', 'DWifaEKjjtc'), bad]);
    const fail = await build(); expect(fail.code).toBe(1); // Pages keeps serving the previous deployment when a build fails
    expect(liveVersion()).toBe(2);
    const stillGood = await apps(); expect((await stillGood.sync()).status).not.toBe('error');
    setEntries([mk('alpha', '5t6EEYsx81E'), mk('beta', 'DWifaEKjjtc'), mk('gamma', 'Cxqe8_Ufjo8')]);
    const ok = await build(); expect(ok.code).toBe(0); expect(ok.log).toMatch(/version 3/);
    deploy(); expect(liveVersion()).toBe(3);
  });

  it('an unpublished entry is withdrawn in the next release', async () => {
    setEntries([mk('alpha', '5t6EEYsx81E'), mk('beta', 'DWifaEKjjtc', { status: 'unpublished' }), mk('gamma', 'Cxqe8_Ufjo8')]);
    expect((await build()).code).toBe(0); deploy();
    const m = JSON.parse(readFileSync(join(liveDir, 'manifest.json'), 'utf8'));
    expect(m.version).toBe(4); expect(m.items.map((i: { id: string }) => i.id)).not.toContain('beta'); expect(m.removed.map((i: { id: string }) => i.id)).toContain('beta');
  });

  it('refuses to build on an incomplete live baseline (a missing item file) instead of publishing a broken release', async () => {
    const items = Object.keys(filesOf(liveDir)).filter((f) => f.startsWith('items/post/'));
    rmSync(join(liveDir, items[0]));
    const r = await build(); expect(r.code).toBe(1); expect(r.log).toMatch(/incomplete baseline/);
  });
});

describe('content recovery from the private repository history (real git)', () => {
  const git = (...a: string[]) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: root(), encoding: 'utf8' }).trim();
  const commit = (entries: OwnerEntry[], msg: string) => { setEntries(entries); git('add', 'content/entries.json'); git('commit', '-q', '-m', msg); return git('rev-parse', 'HEAD'); };
  const published = () => JSON.parse(readFileSync(join(liveDir, 'manifest.json'), 'utf8'));
  let s1 = '', s2 = '';
  let v3Files: Record<string, string> = {};

  it('builds three releases from three commits', async () => {
    rmSync(liveDir, { recursive: true, force: true }); mkdirSync(liveDir);
    rmSync(join(root(), 'content', 'dist'), { recursive: true, force: true });
    git('init', '-q'); git('checkout', '-q', '-b', 'main');
    s1 = commit([mk('alpha', '5t6EEYsx81E')], 'state 1: alpha published');
    expect((await build()).code).toBe(0); deploy(); expect(liveVersion()).toBe(1);
    s2 = commit([mk('alpha', '5t6EEYsx81E'), mk('beta', 'DWifaEKjjtc')], 'state 2: alpha + beta');
    expect((await build()).code).toBe(0); deploy(); expect(liveVersion()).toBe(2);
    commit([mk('alpha', '5t6EEYsx81E'), mk('beta', 'DWifaEKjjtc', { status: 'unpublished' })], 'state 3: beta withdrawn');
    expect((await build()).code).toBe(0); deploy(); expect(liveVersion()).toBe(3);
    expect(published().items.map((i: { id: string }) => i.id)).toEqual(['alpha']);
  });

  it('restoring the approved state of commit 1 publishes a NEW, higher, signed release that devices accept', async () => {
    v3Files = filesOf(liveDir);
    const device = await apps(); expect(await device.sync()).toMatchObject({ version: 3 });
    // The restore is an ordinary new commit whose content equals the old state (history is never rewritten).
    setEntries(JSON.parse(git('show', `${s1}:content/entries.json`)).entries); git('add', 'content/entries.json'); git('commit', '-q', '-m', 'Restore saved content state 1');
    // (state 1 equals today's published set, so nothing changes: still version 3, no regression)
    const same = await build(); expect(same.code).toBe(0); expect(same.log).toMatch(/stays at version 3/);
    // Restore state 2 (re-publishes beta, which had been withdrawn): a higher version, and the tombstone is lifted.
    setEntries(JSON.parse(git('show', `${s2}:content/entries.json`)).entries); git('add', 'content/entries.json'); git('commit', '-q', '-m', 'Restore saved content state 2');
    const r = await build(); expect(r.code).toBe(0); expect(r.log).toMatch(/version 4/); deploy();
    expect(liveVersion()).toBe(4);
    expect(published().items.map((i: { id: string }) => i.id)).toEqual(['alpha', 'beta']);
    expect(await device.sync()).toMatchObject({ status: 'updated', version: 4 });
    expect(git('log', '--oneline').split('\n').length).toBe(5); // nothing was rewritten or lost
  });

  it('the anti-rollback protection is untouched: a device at version 4 ignores a replayed, validly signed version 3', async () => {
    const device = await apps(); expect(await device.sync()).toMatchObject({ version: 4 });
    rmSync(liveDir, { recursive: true, force: true });
    for (const [f, text] of Object.entries(v3Files)) { mkdirSync(join(liveDir, f, '..'), { recursive: true }); writeFileSync(join(liveDir, f), text); }
    expect(liveVersion()).toBe(3);
    expect((await device.sync()).status).not.toBe('updated');
    expect((await device.store.state()).version).toBe(4);
  });
});
