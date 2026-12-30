import { planCatalog } from '../src/admin/logic';
import type { AuthorizedVideo } from '../src/types';
import { videoGaps } from '../src/content/coverImage';
import { LOCATIONS } from '../src/data/locations';
import type { OwnerEntry } from '../src/content/validate';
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
// TEST FIXTURE ONLY: fictional creator, example.org URL and a fictional reviewer.
const video = (over: Partial<AuthorizedVideo> = {}): AuthorizedVideo => ({
  url: 'https://files.example.org/capernaum-reel.mp4', alt: 'Sunrise over the ruins at Capernaum', credit: 'Filmed by A. Creator',
  licence: 'CC BY 4.0', sourceUrl: 'https://example.org/licence', rightsConfirmed: true, confirmedBy: 'Test Reviewer', confirmedOn: '2027-01-01',
  permittedModifications: 'cropping and colour grading only', commercialUseConfirmed: true, ...over,
});
const entry = (o: Partial<OwnerEntry> = {}): OwnerEntry => ({
  id: 'capernaum-native-reel', status: 'ready', url: '', video: video(), title: 'Capernaum at sunrise', creator: { name: 'A. Creator' },
  ownerConfirmedEmbedRights: true, pack: 'capernaum', durationSec: 45,
  mediaReview: { watchedBy: 'Test Reviewer', watchedOn: '2027-01-01', attributionConfirmed: true, embeddingRightsConfirmed: true }, ...o,
});
const errs = (e: OwnerEntry) => validateOwnerFile({ version: 1, entries: [e] }, packIds, [], lookup).issues.filter((i) => i.level === 'error').map((i) => i.message);

describe('native video rights validation', () => {
  it('a complete native video publishes', () => { expect(errs(entry())).toEqual([]); });
  it('refuses a video missing credit, licence or a confirming person, naming the gap', () => {
    const m = errs(entry({ video: video({ credit: '', rightsConfirmed: false, confirmedBy: '' }) })).join();
    expect(m).toMatch(/credit line/); expect(m).toMatch(/rights confirmed/); expect(m).toMatch(/name of the person/);
  });
  it('refuses a creator video missing permitted modifications or commercial-use permission (item 4: creator-authorized footage workflow)', () => {
    const m = errs(entry({ video: video({ permittedModifications: '', commercialUseConfirmed: false }) })).join();
    expect(m).toMatch(/modifications the creator permits/); expect(m).toMatch(/commercial-use permission/);
  });
  it('is never both a video link and a native video, and still needs human media review', () => {
    expect(errs(entry({ url: 'https://www.youtube.com/watch?v=5t6EEYsx81E' })).join()).toMatch(/exactly one/);
    expect(errs(entry({ mediaReview: undefined })).join()).toMatch(/not reviewed/);
  });
  it('respects the same duration policy as any other video', () => {
    expect(errs(entry({ durationSec: 2 })).join()).toMatch(/under the 15-second recommended minimum/);
  });
  it('drafts may be incomplete', () => { expect(errs(entry({ status: 'draft', video: video({ credit: '' }) }))).toEqual([]); });
  it('builds a post with provider "authorized" and format "video", signs into a catalog, is accepted by the verified sync, and survives SQLite', async () => {
    const p = planCatalog({ file: { version: 1, entries: [entry()] }, packIds, postIds: [], lookup, previous: null, checkedOn: '2026-12-15', now: '2026-12-15T00:00:00Z' });
    const files = p.catalog!.files;
    const db = memoryDb(); const repo = new Repository(db); await repo.init(CATALOG_POSTS);
    const base = 'https://cdn.example.org/fs/';
    const res = await syncCatalog({ fetchText: async (u) => { const b = files[u.slice(base.length)]; if (b === undefined) throw new Error('HTTP 404'); return b; }, baseUrl: base, store: new CatalogStore(db), appVersion: '1.0.0', allowUnsigned: true });
    expect(res.reason).toBeUndefined(); expect(res.status).toBe('updated');
    const got = (await repo.loadPosts()).find((x) => x.id === 'capernaum-native-reel')!;
    expect(got.media).toMatchObject({ provider: 'authorized', format: 'video' });
    expect(got.video?.credit).toBe('Filmed by A. Creator');
    expect(got.sourcePlatform).toBe('Authorized native file');
  });
  it('an untrusted catalog item with an incomplete video rights record is dropped entirely, never shown half-credited', () => {
    const bad = { id: 'bad-native-reel', title: 'Bad reel', creator: { name: 'C' }, video: { ...video(), rightsConfirmed: false }, pack: { ...LOCATIONS.capernaum } };
    expect(validateRemotePost(bad)).toBeNull();
  });
  it('bundled native videos persist in SQLite', async () => {
    const posts = buildOwnerPosts([entry()], lookup, '2026-12-15');
    const repo = new Repository(memoryDb()); await repo.init(posts);
    const got = (await repo.loadBundledPosts())[0];
    expect(got.video?.url).toBe('https://files.example.org/capernaum-reel.mp4');
  });
  it('videoGaps lists every missing field by name', () => {
    expect(videoGaps(undefined)).toEqual(['a video']);
    expect(videoGaps({ url: 'not-https' }).join()).toMatch(/https link/);
  });
});
