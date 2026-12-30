import ownerFile from '../content/entries.json';
import { buildOwnerPosts, validateOwnerFile, type OwnerEntry, type OwnerFile } from '../src/content/validate';
import { CATALOG_POSTS, OWNER_ISSUES, POSTS } from '../src/data/posts';
import { LOCATIONS } from '../src/data/locations';
import { contentKey } from '../src/db/schema';

const packIds = Object.keys(LOCATIONS);
const postIds = CATALOG_POSTS.map((p) => p.id);
const run = (entries: OwnerEntry[]) => validateOwnerFile({ version: 1, entries }, packIds, postIds, (id) => LOCATIONS[id as keyof typeof LOCATIONS]);

// TEST FIXTURE ONLY: fictional reviewers so the validator can be exercised. Real sign-offs are recorded by the owner.
const FIXTURE_REVIEW = { biblical: { by: 'Test Reviewer', on: '2027-01-01' }, historical: { by: 'Test Reviewer', on: '2027-01-01' }, theological: { by: 'Test Reviewer', on: '2027-01-01' } };
const FIXTURE_MEDIA = { watchedBy: 'Test Reviewer', watchedOn: '2027-01-01', attributionConfirmed: true, embeddingRightsConfirmed: true };
const newPack = () => ({
  review: FIXTURE_REVIEW,
  id: 'my-pack', name: 'Nazareth', region: 'Galilee', modernSetting: 'Northern Israel', category: 'Birth & Childhood',
  story: [Array(60).fill('word').join(' '), Array(60).fill('more').join(' ')],
  heritage: [{ basis: 'account' as const, text: 'Luke places Jesus’s childhood here.' }],
  historicalContext: [{ basis: 'evidence' as const, text: 'A small village in the first century.' }],
  spiritual: 'God works in ordinary places.', application: ['Honour the ordinary.'], topics: ['Humility'],
  characters: ['Jesus', 'Mary'], miracles: [], events: [],
  prayerAnchors: ['ordinary places', 'hidden years'],
  scripture: [{ reference: 'Luke 2:39-40', summary: 'The child grew strong and wise.' }],
  prayer: 'Lord Jesus, you grew up in ordinary places and lived through hidden years in Nazareth. Teach me to trust you in the quiet seasons, to honour the small things, and to grow in wisdom and grace.',
  reflection: 'Where are you in a hidden season?', reflectionQuestions: ['What ordinary place can you offer to God today?'],
});
const good = (over: Partial<OwnerEntry> = {}): OwnerEntry => ({ id: 'my-nazareth', status: 'ready', mediaReview: FIXTURE_MEDIA, url: 'https://www.youtube.com/shorts/Cxqe8_Ufjo8', title: 'Nazareth at dawn', creator: { name: 'Someone' }, ownerConfirmedEmbedRights: true, durationSec: 45, newPack: newPack(), ...over });

describe('owner content workflow', () => {
  it('the shipped content file is valid (run: npm run content:check)', () => {
    expect(OWNER_ISSUES.filter((i) => i.level === 'error')).toEqual([]);
    expect((ownerFile as OwnerFile).version).toBe(1);
  });
  it('accepts a complete entry and turns it into a Post for every provider', () => {
    const urls: [string, string][] = [
      ['https://www.youtube.com/shorts/Cxqe8_Ufjo8', 'youtube'],
      ['https://www.tiktok.com/@u/video/7161876003571191083', 'tiktok'],
      ['https://www.tiktok.com/@u/photo/7161876003571191083', 'tiktok'],
      ['https://www.instagram.com/reel/AbC123xyz/', 'instagram'],
      ['https://www.instagram.com/reel/XyZ987abc/', 'instagram'],
      ['https://www.facebook.com/SomePage/reel/1234567890/', 'facebook'],
    ];
    const entries = urls.map(([url], i) => good({ id: `e-${i}`, url, newPack: i === 0 ? newPack() : undefined, pack: i === 0 ? undefined : 'my-pack' }));
    const r = run(entries);
    expect(r.issues.filter((i) => i.level === 'error')).toEqual([]);
    const posts = buildOwnerPosts(r.ready, (id) => LOCATIONS[id as keyof typeof LOCATIONS], '2026-12-15');
    expect(posts.map((p) => p.media.provider)).toEqual(urls.map((u) => u[1]));
    expect(posts.every((p) => p.verification.status === 'unverified' && p.pack.language === 'en')).toBe(true);
    expect(posts[2].media.format).toBe('photo');
  });
  it('drafts are never shown and need only a valid id and link', () => {
    const r = run([{ id: 'todo-1', status: 'draft', url: 'https://www.tiktok.com/@u/video/1234567890', title: 'TODO', creator: { name: 'TODO' } }]);
    expect(r.ready).toHaveLength(0);
    expect(r.issues.every((i) => i.level === 'warning')).toBe(true);
  });
  it.each([
    ['bad id', { id: 'Bad Id' }],
    ['duplicate of catalog id', { id: 'gethsemane' }],
    ['unsupported link', { url: 'https://example.com/video/1' }],
    ['rights not confirmed', { ownerConfirmedEmbedRights: false }],
    ['both pack and newPack', { pack: 'galilee' }],
    ['unknown pack', { newPack: undefined, pack: 'nowhere' }],
    ['empty title', { title: ' ' }],
    ['no creator', { creator: { name: '' } }],
  ] as [string, Partial<OwnerEntry>][])('rejects: %s', (_n, over) => {
    const r = run([good(over)]);
    expect(r.ready).toHaveLength(0);
    expect(r.issues.some((i) => i.level === 'error')).toBe(true);
  });
  it.each([
    ['bad scripture reference', (p: ReturnType<typeof newPack>) => { p.scripture[0].reference = 'somewhere'; }],
    ['prayer anchor missing from prayer', (p: ReturnType<typeof newPack>) => { p.prayerAnchors = ['ordinary places', 'zebra']; }],
    ['no reflection questions', (p: ReturnType<typeof newPack>) => { p.reflectionQuestions = []; }],
    ['short story', (p: ReturnType<typeof newPack>) => { p.story = ['short']; }],
    ['bad claim basis', (p: ReturnType<typeof newPack>) => { (p.heritage[0] as { basis: string }).basis = 'rumour'; }],
    ['TODO placeholders left', (p: ReturnType<typeof newPack>) => { p.scripture[0].summary = ''; }],
  ])('rejects newPack: %s', (_n, mut) => {
    const p = newPack(); mut(p);
    const r = run([good({ newPack: p })]);
    expect(r.ready).toHaveLength(0);
  });
  it('content key changes when the catalog changes (so edits reseed the database)', () => {
    expect(contentKey(POSTS)).toBe(contentKey(POSTS));
    expect(contentKey(POSTS)).not.toBe(contentKey([...POSTS, POSTS[0]]));
  });
});

import { validatePack } from '../src/content/validate';
import { isPackReviewed, isPostReviewed, packReviewGaps, mediaReviewGaps } from '../src/content/review';

describe('bundled packs pass the same validator as owner packs (audit CT-02)', () => {
  const packs = Object.values(LOCATIONS);
  it.each(packs.map((p) => [p.id, p] as const))('%s', (id, pack) => {
    const issues: import('../src/content/validate').Issue[] = [];
    validatePack(pack, id, issues);
    expect(issues.map((i) => i.message)).toEqual([]);
  });
  it('no evidence claim uses language of doubt or identification', () => {
    const bad = packs.flatMap((p) => [...p.heritage, ...p.historicalContext].filter((c) => c.basis === 'evidence' && /\b(debat|disagree|interpretation|identification|probably|plausible|scholars (propose|suggest|question)|no consensus|cannot confirm)/i.test(c.text)).map((c) => `${p.id}: ${c.text.slice(0, 60)}`));
    expect(bad).toEqual([]);
  });
  it('the exact sentences flagged by the audit are now disputed, not evidence', () => {
    const find = (id: keyof typeof LOCATIONS, frag: string) => [...LOCATIONS[id].heritage, ...LOCATIONS[id].historicalContext].find((c) => c.text.includes(frag));
    expect(find('capernaum', 'first-century synagogue')?.basis).toBe('disputed');
    expect(find('capernaum', 'house-church')?.basis).toBe('disputed');
    expect(find('jericho', 'Archaeologists disagree')?.basis).toBe('disputed');
    expect(find('jerusalem', 'Caiaphas')?.basis).toBe('disputed');
  });
});

describe('human-review gate (audit CT-01)', () => {
  it('every bundled post is development content: none is marked reviewed', () => {
    expect(CATALOG_POSTS.some((p) => isPostReviewed(p))).toBe(false);
    expect(Object.values(LOCATIONS).some((p) => isPackReviewed(p))).toBe(false);
  });
  it('requires named reviewers with dates, attribution and embedding rights', () => {
    expect(packReviewGaps({})).toHaveLength(3);
    expect(packReviewGaps({ review: { biblical: { by: 'Dr A', on: '2027-01-02' }, historical: { by: 'x', on: 'soon' } } })).toHaveLength(2);
    expect(mediaReviewGaps(undefined)).toHaveLength(3);
    expect(mediaReviewGaps({ watchedBy: 'Pastor B', watchedOn: '2027-01-03', attributionConfirmed: true, embeddingRightsConfirmed: true })).toEqual([]);
  });
});

describe('publishing is blocked without human review (audit CT-01)', () => {
  const errs = (e: OwnerEntry) => run([e]).issues.filter((i) => i.level === 'error').map((i) => i.message);
  it('rejects a ready entry with no media review', () => {
    expect(errs(good({ id: 'x-1', newPack: newPack(), mediaReview: undefined })).join(' ')).toMatch(/not reviewed: needs a named reviewer who watched/);
  });
  it('rejects a ready entry whose media review lacks attribution or embedding rights', () => {
    const m = errs(good({ id: 'x-2', newPack: newPack(), mediaReview: { ...FIXTURE_MEDIA, attributionConfirmed: false, embeddingRightsConfirmed: false } })).join(' ');
    expect(m).toMatch(/attribution/); expect(m).toMatch(/embedding rights/);
  });
  it('rejects a new pack without all three sign-offs', () => {
    const p = { ...newPack(), review: { biblical: FIXTURE_REVIEW.biblical } };
    expect(errs(good({ id: 'x-3', newPack: p })).filter((m) => /not reviewed/.test(m))).toHaveLength(2);
  });
  it('rejects an existing bundled (unreviewed) pack, so sample content cannot be published as reviewed', () => {
    expect(errs(good({ id: 'x-4', pack: 'capernaum', newPack: undefined })).join(' ')).toMatch(/pack "capernaum" not reviewed/);
  });
  it('allows draft and review stages to proceed without sign-offs, but never publishes them', () => {
    const r = run([good({ id: 'x-5', status: 'review', newPack: newPack(), mediaReview: undefined })]);
    expect(r.issues.filter((i) => i.level === 'error')).toEqual([]);
    expect(r.ready).toEqual([]);
  });
  it('copies the media review onto the built post', () => {
    const r = run([good({ id: 'x-6', newPack: newPack() })]);
    expect(buildOwnerPosts(r.ready, () => undefined, '2027-01-01')[0].mediaReview).toEqual(FIXTURE_MEDIA);
  });
});
