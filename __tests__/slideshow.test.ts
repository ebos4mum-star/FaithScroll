import { planCatalog } from '../src/admin/logic';
import type { CoverImage } from '../src/types';
import { slideshowGaps } from '../src/content/coverImage';
import { LOCATIONS } from '../src/data/locations';
import type { OwnerEntry, OwnerFile } from '../src/content/validate';
import { buildOwnerPosts, validateOwnerFile } from '../src/content/validate';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import { syncCatalog, validateRemotePost } from '../src/catalog/sync';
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
const lookup = (id: string) => ({ ...LOCATIONS[id as keyof typeof LOCATIONS], review: { biblical: REVIEWED, historical: REVIEWED, theological: REVIEWED } });
// TEST FIXTURE ONLY: fictional photographer, example.org URLs and a fictional reviewer.
const photo = (n: number): CoverImage => ({ url: `https://images.example.org/capernaum-${n}.jpg`, alt: `Ruins at Capernaum, view ${n}`, credit: 'Photo: A. Photographer', licence: 'CC BY 4.0', sourceUrl: 'https://example.org/licence', rightsConfirmed: true, confirmedBy: 'Test Reviewer', confirmedOn: '2027-01-01' });
const show = (o: Partial<OwnerEntry> = {}): OwnerEntry => ({
  id: 'capernaum-photos', status: 'ready', url: '', slides: [photo(1), photo(2), photo(3)], title: 'Capernaum in photographs', creator: { name: 'A. Photographer' },
  ownerConfirmedEmbedRights: true, pack: 'capernaum',
  mediaReview: { watchedBy: 'Test Reviewer', watchedOn: '2027-01-01', attributionConfirmed: true, embeddingRightsConfirmed: true }, ...o,
});
const errs = (e: OwnerEntry) => validateOwnerFile({ version: 1, entries: [e] }, packIds, [], lookup).issues.filter((i) => i.level === 'error').map((i) => i.message);

describe('photo slideshows', () => {
  it('a complete slideshow publishes', () => { expect(errs(show())).toEqual([]); });
  it('needs at least two photos and at most twelve', () => {
    expect(errs(show({ slides: [photo(1)] })).join()).toMatch(/at least 2 photos/);
    expect(slideshowGaps(Array.from({ length: 13 }, (_, i) => photo(i))).join()).toMatch(/no more than 12/);
  });
  it('refuses any photo without recorded rights, naming the photo', () => {
    const bad = { ...photo(2), rightsConfirmed: false, credit: '' };
    const m = errs(show({ slides: [photo(1), bad] })).join();
    expect(m).toMatch(/photo 2: credit line/); expect(m).toMatch(/photo 2: rights confirmed/);
  });
  it('is not both a video link and a slideshow, and still needs human media review', () => {
    expect(errs(show({ url: 'https://www.youtube.com/watch?v=5t6EEYsx81E' })).join()).toMatch(/exactly one/);
    expect(errs(show({ mediaReview: undefined })).join()).toMatch(/not reviewed/);
  });
  it('drafts may be incomplete', () => { expect(errs(show({ status: 'draft', slides: [photo(1), { ...photo(2), url: '' }] }))).toEqual([]); });
  it('builds a post with provider "authorized", signs into a catalog and is accepted by the verified sync, and survives SQLite', async () => {
    const p = planCatalog({ file: { version: 1, entries: [show()] }, packIds, postIds: [], lookup, previous: null, checkedOn: '2026-12-15', now: '2026-12-15T00:00:00Z' });
    const files = p.catalog!.files;
    const db = memoryDb(); const repo = new Repository(db); await repo.init(CATALOG_POSTS);
    const base = 'https://cdn.example.org/fs/';
    const res = await syncCatalog({ fetchText: async (u) => { const b = files[u.slice(base.length)]; if (b === undefined) throw new Error('HTTP 404'); return b; }, baseUrl: base, store: new CatalogStore(db), appVersion: '1.0.0', allowUnsigned: true });
    expect(res.reason).toBeUndefined(); expect(res.status).toBe('updated');
    const got = (await repo.loadPosts()).find((x) => x.id === 'capernaum-photos')!;
    expect(got.media).toMatchObject({ provider: 'authorized', format: 'carousel' });
    expect(got.slides).toHaveLength(3); expect(got.slides![1].credit).toBe('Photo: A. Photographer');
    expect(got.sourcePlatform).toBe('Photo slideshow');
  });
  it('bundled slideshows persist their slides in SQLite', async () => {
    const posts = buildOwnerPosts([show()], lookup, '2026-12-15');
    const repo = new Repository(memoryDb()); await repo.init(posts);
    expect((await repo.loadBundledPosts())[0].slides).toHaveLength(3);
  });
  it('untrusted catalog data: any incomplete or non-https photo drops the whole post', () => {
    const post = buildOwnerPosts([show()], lookup, '2026-12-15')[0];
    expect(validateRemotePost(JSON.parse(JSON.stringify(post)))).not.toBeNull();
    const unrights = JSON.parse(JSON.stringify(post)); unrights.slides[1].rightsConfirmed = false;
    expect(validateRemotePost(unrights)).toBeNull();
    const http = JSON.parse(JSON.stringify(post)); http.slides[0].url = 'javascript:alert(1)';
    expect(validateRemotePost(http)).toBeNull();
    const one = JSON.parse(JSON.stringify(post)); one.slides = [one.slides[0]];
    expect(validateRemotePost(one)).toBeNull();
  });
});

describe('public catalog never contains confidential editorial records', () => {
  it('replaces reviewer names and drops evidence notes before publishing, while keeping the fact and date of review', () => {
    const e = show({ mediaReview: { watchedBy: 'Private Person', watchedOn: '2027-01-02', attributionConfirmed: true, embeddingRightsConfirmed: true, evidence: 'Email from creator, private@example.org' }, notes: 'internal: ask about licence' });
    const p = planCatalog({ file: { version: 1, entries: [e] }, packIds, postIds: [], lookup: (id: string) => ({ ...lookup(id), review: { biblical: { by: 'Dr Secret Name', on: '2027-03-04' }, historical: REVIEWED, theological: REVIEWED } }), previous: null, checkedOn: '2026-12-15', now: '2026-12-15T00:00:00Z' });
    expect(p.ok).toBe(true);
    const all = Object.values(p.catalog!.files).join('\n');
    for (const secret of ['Private Person', 'Dr Secret Name', 'Test Reviewer', 'private@example.org', 'ask about licence']) expect(all).not.toContain(secret);
    expect(all).toContain('Reviewer on file'); expect(all).toContain('2027-03-04'); expect(all).toContain('2027-01-02');
  });
});
