import candidates from '../content/sources/candidates.json';
import library from '../content/library/packs.json';
import entries from '../content/entries.json';
import { LOCATIONS } from '../src/data/locations';
import { parseMediaUrl } from '../src/media/registry';

const packIds = new Set([...(library as { id: string }[]).map((p) => p.id), ...Object.keys(LOCATIONS)]);

describe('sourced candidate videos and draft entries', () => {
  it('every candidate is a parseable public link for an existing pack, with no private data', () => {
    expect(candidates.candidates.length).toBeGreaterThanOrEqual(15);
    for (const c of candidates.candidates) {
      expect(packIds.has(c.pack)).toBe(true);
      expect(parseMediaUrl(c.url)?.provider).toBe('youtube');
      expect(Object.keys(c).sort()).toEqual(['check', 'pack', 'url']);
    }
  });
  it('draft entries made from candidates stay drafts: nothing is published or marked reviewed', () => {
    const drafts = (entries as { entries: { id: string; status: string; mediaReview?: unknown; ownerConfirmedEmbedRights?: boolean }[] }).entries.filter((e) => e.id.startsWith('draft-'));
    expect(drafts.length).toBeGreaterThanOrEqual(5);
    for (const e of drafts) { expect(e.status).toBe('draft'); expect(e.mediaReview).toBeUndefined(); expect(e.ownerConfirmedEmbedRights).toBe(false); }
  });
});
