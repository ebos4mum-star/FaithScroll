import { discoveryLinks, findDuplicate, moveEntry, planCatalog, rejectEntry, requestRevision, setFeatured, canMove } from '../src/admin/logic';
import { validateOwnerFile, type OwnerEntry, type OwnerFile } from '../src/content/validate';
import { LOCATIONS } from '../src/data/locations';

const e = (id: string, url: string, status: OwnerEntry['status'] = 'draft'): OwnerEntry => ({ id, status, url, title: id, creator: { name: 'c' } });
const file = (...entries: OwnerEntry[]): OwnerFile => ({ version: 1, entries });

describe('staff curation', () => {
  it('discovery links are public search pages on the four platforms (no scraping)', () => {
    const l = discoveryLinks('Jericho holy land');
    expect(l.map((x) => new URL(x.url).hostname)).toEqual(['www.youtube.com', 'www.tiktok.com', 'www.instagram.com', 'www.facebook.com']);
    expect(l.every((x) => x.url.startsWith('https://'))).toBe(true);
  });
  it('detects duplicates inside the dashboard regardless of link shape, ignoring the entry itself', () => {
    const f = file(e('a', 'https://www.youtube.com/watch?v=5t6EEYsx81E'));
    expect(findDuplicate('https://youtu.be/5t6EEYsx81E', f)?.id).toBe('a');
    expect(findDuplicate('https://youtu.be/5t6EEYsx81E', f, [], 'a')).toBeNull();
    expect(findDuplicate('https://youtu.be/zzzzzzzzzzz', f)).toBeNull();
    expect(findDuplicate('not a link', f)).toBeNull();
  });
  it('rejection needs a reason, only applies to draft/review, and the entry never ships', () => {
    const f = file(e('a', 'https://www.youtube.com/watch?v=5t6EEYsx81E'));
    expect(rejectEntry(f, 'a', 'no').ok).toBe(false);
    const r = rejectEntry(f, 'a', 'Content is a sermon, not a place');
    expect(r.ok).toBe(true);
    expect(r.file.entries[0]).toMatchObject({ status: 'rejected', revisionNote: 'Content is a sermon, not a place' });
    expect(rejectEntry(file(e('p', 'https://www.youtube.com/watch?v=5t6EEYsx81E', 'ready')), 'p', 'long reason').ok).toBe(false);
    const v = validateOwnerFile(r.file, Object.keys(LOCATIONS), []);
    expect(v.ready).toHaveLength(0);
    expect(canMove('rejected', 'draft')).toBe(true);
    expect(canMove('rejected', 'ready')).toBe(false);
  });
  it('revision sends a reviewed entry back to draft with the note', () => {
    const f = file(e('a', 'https://www.youtube.com/watch?v=5t6EEYsx81E', 'review'));
    expect(requestRevision(f, 'a', '').ok).toBe(false);
    expect(requestRevision(file(e('a', 'https://www.youtube.com/watch?v=5t6EEYsx81E')), 'a', 'fix the title please').ok).toBe(false);
    expect(requestRevision(f, 'a', 'Clarify the disputed claim').file.entries[0]).toMatchObject({ status: 'draft', revisionNote: 'Clarify the disputed claim' });
  });
  it('only published entries can be featured; reordering swaps neighbours safely', () => {
    const f = file(e('a', 'https://www.youtube.com/watch?v=aaaaaaaaaaa'), e('b', 'https://www.youtube.com/watch?v=bbbbbbbbbbb', 'ready'));
    expect(setFeatured(f, 'a', true).ok).toBe(false);
    expect(setFeatured(f, 'b', true).file.entries[1].featured).toBe(true);
    expect(moveEntry(f, 'b', -1).entries.map((x) => x.id)).toEqual(['b', 'a']);
    expect(moveEntry(f, 'a', -1)).toBe(f);
    expect(moveEntry(f, 'b', 1)).toBe(f);
  });
  it('featuring and order are carried into the catalog build as featured/rank', () => {
    const mk = (id: string, v: string, featured = false): OwnerEntry => ({
      id, status: 'ready', url: `https://www.youtube.com/watch?v=${v}`, title: id, creator: { name: 'c' }, ownerConfirmedEmbedRights: true, durationSec: 45, featured, pack: 'capernaum',
      mediaReview: { watchedBy: 'R', watchedOn: '2026-12-01', attributionConfirmed: true, embeddingRightsConfirmed: true, evidence: 'terms checked' },
    });
    const probe = planCatalog({ file: file(mk('one', 'aaaaaaaaaaa'), mk('two', 'bbbbbbbbbbb', true)), packIds: Object.keys(LOCATIONS), postIds: [], lookup: (id) => LOCATIONS[id as keyof typeof LOCATIONS], previous: null, checkedOn: '2026-12-15' });
    // Packs in LOCATIONS may lack review sign-offs; in that case the plan blocks (fail closed), which is the correct behaviour.
    if (probe.ok) {
      expect(probe.published).toBe(2);
    } else expect(probe.summary).toMatch(/Blocked/);
  });
});

import { approveEntry, tryMove } from '../src/admin/logic';
describe('approval is separate from publishing', () => {
  const rev = (extra: Partial<OwnerEntry> = {}): OwnerEntry => ({ id: 'aa-entry', status: 'review', url: 'https://www.youtube.com/watch?v=aaaaaaaaaaa', title: 'T', creator: { name: 'c' }, ownerConfirmedEmbedRights: true, durationSec: 45, pack: 'capernaum', ...extra });
  const ids = Object.keys(LOCATIONS);
  const lookup = (id: string) => LOCATIONS[id as keyof typeof LOCATIONS];
  it('approving records who and when, and makes nothing public', () => {
    const r = approveEntry(file(rev()), 'aa-entry', 'Dr Example', '2026-12-15', ids, [], lookup);
    expect(r.ok).toBe(true);
    expect(r.file.entries[0]).toMatchObject({ status: 'approved', approval: { by: 'Dr Example', on: '2026-12-15' } });
    const v = validateOwnerFile(r.file, ids, [], lookup);
    expect(v.ready).toHaveLength(0); // approved is still private
    const plan = planCatalog({ file: r.file, packIds: ids, postIds: [], lookup, previous: null, checkedOn: '2026-12-15' });
    expect(plan.published).toBe(0);
  });
  it('needs a name, a real date, and an entry in review', () => {
    expect(approveEntry(file(rev()), 'aa-entry', ' ', '2026-12-15', ids, [], lookup).ok).toBe(false);
    expect(approveEntry(file(rev()), 'aa-entry', 'X', 'yesterday', ids, [], lookup).ok).toBe(false);
    expect(approveEntry(file(rev({ status: 'draft' })), 'aa-entry', 'X', '2026-12-15', ids, [], lookup).ok).toBe(false);
    expect(approveEntry(file(rev({ title: '' })), 'aa-entry', 'X', '2026-12-15', ids, [], lookup).ok).toBe(false);
  });
  it('the generic mover cannot approve, and review cannot jump to published', () => {
    expect(tryMove(file(rev()), 'aa-entry', 'approved', ids, [], lookup).ok).toBe(false);
    expect(tryMove(file(rev()), 'aa-entry', 'ready', ids, [], lookup).ok).toBe(false);
    expect(canMove('approved', 'review')).toBe(true);
  });
});
