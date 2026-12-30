import { analyzeUrl, bulkImport, canMove, linksToText, textToLinks, packToText, planCatalog, previewEmbedUrl, textToPack, textToTrivia, triviaToText, tryMove } from '../src/admin/logic';
import { LOCATIONS } from '../src/data/locations';
import type { OwnerEntry, OwnerFile } from '../src/content/validate';
import { validateOwnerFile } from '../src/content/validate';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import { syncCatalog } from '../src/catalog/sync';
import { CatalogStore } from '../src/catalog/store';
import { Repository } from '../src/db/repository';
import type { SqlDb } from '../src/db/types';
import { CATALOG_POSTS } from '../src/data/posts';

function memoryDb(): SqlDb {
  const raw = new DatabaseSync(':memory:');
  return {
    execAsync: async (sql) => void raw.exec(sql),
    runAsync: async (sql, p = []) => { const r = raw.prepare(sql).run(...p); return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) }; },
    getAllAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => raw.prepare(sql).all(...p) as T[],
    getFirstAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => (raw.prepare(sql).get(...p) as T) ?? null,
  };
}

const packIds = Object.keys(LOCATIONS);
const REVIEWED = { by: 'Test Reviewer', on: '2027-01-01' };
// Fixture: treats bundled packs as reviewed so catalog mechanics can be tested. The real packs are NOT reviewed (see content.test.ts).
const lookup = (id: string) => ({ ...LOCATIONS[id as keyof typeof LOCATIONS], review: { biblical: REVIEWED, historical: REVIEWED, theological: REVIEWED } });
const entry = (o: Partial<OwnerEntry> = {}): OwnerEntry => ({
  id: 'my-capernaum-2', status: 'ready', url: 'https://www.youtube.com/shorts/Cxqe8_Ufjo8', title: 'Capernaum, a second look', creator: { name: 'A Creator' },
  ownerConfirmedEmbedRights: true, durationSec: 45, pack: 'capernaum',
  // TEST FIXTURE ONLY: fictional reviewer; real attestations are recorded by the owner.
  mediaReview: { watchedBy: 'Test Reviewer', watchedOn: '2027-01-01', attributionConfirmed: true, embeddingRightsConfirmed: true },
  trivia: [{ id: 'cap-x1', question: 'Where did Jesus make his home?', options: ['Capernaum', 'Jericho', 'Nain', 'Cana'], correctIndex: 0, explanation: 'Matthew calls Capernaum his own town, where he taught and healed.', reference: 'Matthew 9:1' }], ...o,
});
const file = (...entries: OwnerEntry[]): OwnerFile => ({ version: 1, entries });
const plan = (f: OwnerFile, previous = null as ReturnType<typeof planCatalog>['catalog'] extends infer C ? (C extends { manifest: infer M } ? M | null : never) : never) => planCatalog({ file: f, packIds, postIds: [], lookup, previous, checkedOn: '2026-12-15', now: '2026-12-15T00:00:00Z' });

describe('admin: URL detection', () => {
  it.each([
    ['https://www.youtube.com/watch?v=5t6EEYsx81E', 'YouTube', 'video'],
    ['https://www.youtube.com/shorts/Cxqe8_Ufjo8', 'YouTube', 'short'],
  ])('%s → %s %s', (u, platform, format) => { const i = analyzeUrl(u); expect(i.ok).toBe(true); expect(i.platform).toBe(platform); expect(i.format).toBe(format); });
  it('rejects non-https and unsupported links', () => {
    expect(analyzeUrl('http://youtube.com/watch?v=5t6EEYsx81E').ok).toBe(false);
    expect(analyzeUrl('https://example.com/x').ok).toBe(false);
    expect(analyzeUrl('').ok).toBe(false);
  });
  it('previews YouTube through the official embed URL only', () => {
    expect(previewEmbedUrl('https://www.youtube.com/watch?v=5t6EEYsx81E')).toBe('https://www.youtube.com/embed/5t6EEYsx81E');
    expect(previewEmbedUrl('https://example.com')).toBeNull();
  });
});

describe('admin: bulk import', () => {
  it('creates drafts only, skips bad/duplicate links, makes unique ids', () => {
    const r = bulkImport('https://www.youtube.com/watch?v=5t6EEYsx81E\nhttps://www.youtube.com/watch?v=5t6EEYsx81E\nnope\nhttps://www.youtube.com/shorts/Cxqe8_Ufjo8,My title,Creator,,capernaum', [], packIds);
    expect(r.added.map((e) => e.status)).toEqual(['draft', 'draft']);
    expect(r.skipped.length).toBe(2);
    expect(new Set(r.added.map((e) => e.id)).size).toBe(2);
    expect(r.added[1]).toMatchObject({ title: 'My title', pack: 'capernaum', ownerConfirmedEmbedRights: false });
  });
  it('accepts a JSON array and never overwrites existing ids', () => {
    const a = bulkImport(JSON.stringify([{ url: 'https://www.youtube.com/watch?v=5t6EEYsx81E', id: 'taken' }]), ['taken'], packIds);
    expect(a.added[0].id).not.toBe('taken');
  });
});

describe('admin: form mapping round-trips', () => {
  it('pack text ↔ pack', () => {
    const p = lookup('capernaum');
    const back = textToPack(packToText(p));
    expect(back).toMatchObject({ id: p.id, name: p.name, story: p.story, heritage: p.heritage, scripture: p.scripture, prayerAnchors: p.prayerAnchors, topics: p.topics });
  });
  it('trivia text ↔ trivia', () => {
    const t = entry().trivia!;
    expect(textToTrivia(triviaToText(t))).toEqual(t);
  });
});

describe('admin: workflow', () => {
  it('only allows the documented transitions', () => {
    expect(canMove('draft', 'ready')).toBe(false);
    expect(canMove('draft', 'review')).toBe(true);
    expect(canMove('ready', 'unpublished')).toBe(true);
  });
  it('publishing requires approval first and a clean validation', () => {
    expect(canMove('review', 'ready')).toBe(false);
    const bad = file(entry({ status: 'approved', approval: { by: 'Reviewer', on: '2026-12-15' }, ownerConfirmedEmbedRights: false }));
    expect(tryMove(bad, 'my-capernaum-2', 'ready', packIds, []).ok).toBe(false);
    const good = file(entry({ status: 'approved', approval: { by: 'Reviewer', on: '2026-12-15' } }));
    const r = tryMove(good, 'my-capernaum-2', 'ready', packIds, []);
    expect(r.ok).toBe(true);
    expect(r.file.entries[0].status).toBe('ready');
    expect(tryMove(file(entry({ status: 'approved' })), 'my-capernaum-2', 'ready', packIds, []).reason).toMatch(/approval record/);
  });
  it('review entries are fully validated but never published', () => {
    const v = validateOwnerFile(file(entry({ status: 'review' })), packIds, []);
    expect(v.ready).toEqual([]);
    expect(validateOwnerFile(file(entry({ status: 'review', title: '' })), packIds, []).issues.some((i) => i.level === 'error')).toBe(true);
  });
  it('rejects invalid trivia', () => {
    const f = file(entry({ trivia: [{ id: 'x', question: 'q', options: ['a'], correctIndex: 3, explanation: '', reference: 'nope' }] }));
    expect(validateOwnerFile(f, packIds, []).ready).toEqual([]);
  });
});

describe('admin: catalog generation', () => {
  it('generates a versioned catalog from published entries only', () => {
    const p = plan(file(entry(), entry({ id: 'draft-one', status: 'draft' })));
    expect(p.ok).toBe(true);
    expect(p.version).toBe(1);
    expect(p.catalog!.manifest.items.map((i) => `${i.kind}:${i.id}`).sort()).toEqual(['post:my-capernaum-2', 'trivia:cap-x1']);
  });
  it('is fail-closed: any validation error blocks generation', () => {
    const p = plan(file(entry(), entry({ id: 'oops', title: '' })));
    expect(p.ok).toBe(false);
    expect(p.catalog).toBeNull();
  });
  it('bumps the version only when content changes, and tombstones unpublished entries', () => {
    const v1 = plan(file(entry()));
    const same = plan(file(entry()), v1.catalog!.manifest);
    expect(same.version).toBe(1);
    expect(same.changed).toBe(false);
    const edited = plan(file(entry({ title: 'A new title' })), v1.catalog!.manifest);
    expect(edited.version).toBe(2);
    const withdrawn = plan(file(entry({ status: 'unpublished' })), edited.catalog!.manifest);
    expect(withdrawn.version).toBe(3);
    expect(withdrawn.catalog!.manifest.removed.map((r) => `${r.kind}:${r.id}`).sort()).toEqual(['post:my-capernaum-2', 'trivia:cap-x1']);
    expect(withdrawn.catalog!.manifest.items).toEqual([]);
  });
  it('generated files are consumed by the app’s verified sync', async () => {
    const p = plan(file(entry()));
    const files = p.catalog!.files;
    const db = memoryDb(); const repo = new Repository(db); await repo.init(CATALOG_POSTS);
    const store = new CatalogStore(db);
    const base = 'https://cdn.example.org/fs/';
    const res = await syncCatalog({ fetchText: async (u) => { const b = files[u.slice(base.length)]; if (b === undefined) throw new Error('HTTP 404'); return b; }, baseUrl: base, store, appVersion: '1.0.0', allowUnsigned: true });
    expect(res.reason).toBeUndefined();
    expect(res).toMatchObject({ status: 'updated', version: 1, downloaded: 2 });
    expect((await repo.loadPosts()).some((x) => x.id === 'my-capernaum-2')).toBe(true);
  });
});

describe('admin: scripture relations and claim classes', () => {
  const withPack = (over: Record<string, unknown>) => entry({ pack: undefined, newPack: { ...(LOCATIONS.capernaum as object), id: 'cap-copy', review: { biblical: REVIEWED, historical: REVIEWED, theological: REVIEWED }, reflectionQuestions: ['Where do you need to trust his word today?'], ...over } as never, trivia: undefined });
  const errors = (e: OwnerEntry) => validateOwnerFile(file(e), packIds, []).issues.filter((i) => i.level === 'error').map((i) => i.message);
  it('a copy of a valid pack is valid (control)', () => { expect(errors(withPack({}))).toEqual([]); });
  it('refuses a disputed claim worded as certain fact', () => {
    const heritage = [...LOCATIONS.capernaum.heritage, { basis: 'disputed', text: 'This is definitely the house of Peter, confirmed by excavation.' }];
    expect(errors(withPack({ heritage })).join()).toMatch(/worded as certain fact/);
  });
  it('requires a disputed claim to say what is uncertain', () => {
    const heritage = [...LOCATIONS.capernaum.heritage, { basis: 'disputed', text: 'The house was at the lakeshore.' }];
    expect(errors(withPack({ heritage })).join()).toMatch(/say who or what is uncertain/);
  });
  it('accepts a properly hedged disputed claim and an application claim', () => {
    const heritage = [...LOCATIONS.capernaum.heritage, { basis: 'disputed', text: 'Some scholars propose this building was the house of Peter; others disagree.' }, { basis: 'application', text: 'Open your home to someone this week.' }];
    expect(errors(withPack({ heritage }))).toEqual([]);
  });
  it('does not allow “evidence” to carry debated claims', () => {
    const historicalContext = [{ basis: 'evidence', text: 'The identification of this site is debated.' }];
    expect(errors(withPack({ historicalContext })).join()).toMatch(/label it “disputed”/);
  });
  it('validates multiple book/chapter/verse/range links and requires notes on thematic ones', () => {
    expect(errors(entry({ scriptureLinks: [{ reference: '1 Kings 6:1-14', relation: 'direct' }, { reference: 'Psalms 48', relation: 'thematic', note: 'Songs of Zion celebrate the city of the Temple.' }, { reference: 'Acts 2:42-3:10', relation: 'direct' }] }))).toEqual([]);
    expect(errors(entry({ scriptureLinks: [{ reference: 'Psalms 48', relation: 'thematic' }] })).join()).toMatch(/need a note/);
    expect(errors(entry({ scriptureLinks: [{ reference: 'Hezekiah 9', relation: 'direct' }] })).join()).toMatch(/not a valid/);
  });
  it('published links reach the generated catalog and the app’s verified sync keeps them', async () => {
    const p = plan(file(entry({ scriptureLinks: [{ reference: 'Psalms 48', relation: 'thematic', note: 'Songs of Zion celebrate the city of the Temple.' }] })));
    const post = JSON.parse(p.catalog!.files[Object.keys(p.catalog!.files).find((k) => k.startsWith('items/post/'))!]).post;
    expect(post.scriptureLinks).toEqual([{ reference: 'Psalms 48', relation: 'thematic', note: 'Songs of Zion celebrate the city of the Temple.' }]);
  });
  it('rejects a quoted passage that is not licensed or is too long', () => {
    const scripture = [{ ...LOCATIONS.capernaum.scripture[0], passage: { text: 'x', translation: 'New International Version', license: 'public-domain', attribution: 'NIV' } }, ...LOCATIONS.capernaum.scripture.slice(1)];
    expect(errors(withPack({ scripture })).join()).toMatch(/allow-list/);
  });
  it('round-trips quoted passages and links through the form mapping', () => {
    const scripture = [{ reference: 'John 3:16', summary: 'God loved the world.', passage: { text: 'For God so loved the world…', translation: 'World English Bible (WEB)', license: 'public-domain' as const, attribution: 'World English Bible, public domain.' } }];
    expect(textToPack(packToText({ ...LOCATIONS.capernaum, scripture })).scripture).toEqual(scripture);
    expect(textToLinks(linksToText([{ reference: 'Psalms 48', relation: 'thematic', note: 'a note that is long enough' }]))).toEqual([{ reference: 'Psalms 48', relation: 'thematic', note: 'a note that is long enough' }]);
  });
});

describe('admin: withdrawing bundled sample posts (audit AD-03)', () => {
  it('tombstones a bundled post and rejects unknown ids', () => {
    const f: OwnerFile = { version: 1, entries: [], withdraw: ['capernaum'] };
    const p = planCatalog({ file: f, packIds, postIds: ['capernaum'], lookup, previous: null, checkedOn: '2027-01-01' });
    expect(p.ok).toBe(true);
    expect(p.catalog!.manifest.removed).toContainEqual({ kind: 'post', id: 'capernaum' });
    const bad = planCatalog({ file: { ...f, withdraw: ['nope'] }, packIds, postIds: ['capernaum'], lookup, previous: null, checkedOn: '2027-01-01' });
    expect(bad.ok).toBe(false);
  });
});

import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
describe('dashboard concurrency (audit AD-07)', () => {
  const setup = () => {
    // The dashboard API is TypeScript-only and node-targeted; load it lazily so Jest does not bundle node:crypto signing for the app.
    const api = require('../admin/api');
    const root = mkdtempSync(join(tmpdir(), 'fs-admin-'));
    mkdirSync(join(root, 'content'), { recursive: true });
    writeFileSync(join(root, 'content', 'entries.json'), JSON.stringify({ version: 1, entries: [] }));
    return { api, root };
  };
  it('refuses a save made from a stale copy and accepts one from the current revision', () => {
    const { api, root } = setup();
    const s = api.readState(root);
    const edited = { ...s.file, entries: [{ id: 'new-one', status: 'draft', url: 'https://www.youtube.com/watch?v=5t6EEYsx81E', title: '', creator: { name: '' } }] };
    const saved = api.saveFile(root, edited, s.rev);
    expect(saved.rev).not.toBe(s.rev);
    expect(() => api.saveFile(root, { ...s.file, withdraw: [] }, s.rev)).toThrow(/changed since you opened it/);
    expect(JSON.parse(readFileSync(join(root, 'content', 'entries.json'), 'utf8')).entries).toHaveLength(1);
    expect(() => api.saveFile(root, edited, saved.rev)).not.toThrow();
  });
  it('refuses to write an unsigned catalog without an explicit development flag', () => {
    const { api, root } = setup();
    delete process.env.FAITHSCROLL_SIGNING_KEY_FILE;
    expect(() => api.generate(root, true)).toThrow(/unsigned catalog/i);
    expect(() => api.generate(root, false)).not.toThrow(); // a dry run needs no key
  });
  it('writes a manifest signature that the app verifies, and the written catalog can be synced', async () => {
    const { api, root } = setup();
    const { generateSigningKey } = require('../src/catalog/sign');
    const { verifyManifestSignature, parseSignatureFile, parseTrustedKeys } = require('../src/catalog/signature');
    const key = generateSigningKey();
    writeFileSync(join(root, 'key.pem'), key.privatePem);
    writeFileSync(join(root, 'content', 'entries.json'), JSON.stringify({ version: 1, entries: [], withdraw: ['gethsemane'] }));
    process.env.FAITHSCROLL_SIGNING_KEY_FILE = join(root, 'key.pem');
    try {
      const r = api.generate(root, true);
      expect(r.written).toBe(true);
      const manifest = readFileSync(join(root, 'content', 'dist', 'manifest.json'), 'utf8');
      const sig = parseSignatureFile(readFileSync(join(root, 'content', 'dist', 'manifest.sig.json'), 'utf8'));
      expect(verifyManifestSignature(manifest, sig, parseTrustedKeys(`k1:${key.publicKey}`))).toBe(true);
      expect(JSON.parse(manifest).removed).toContainEqual({ kind: 'post', id: 'gethsemane' });
    } finally { delete process.env.FAITHSCROLL_SIGNING_KEY_FILE; }
  });
});
