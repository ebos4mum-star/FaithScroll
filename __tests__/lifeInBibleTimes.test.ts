import { LIFE_TOPICS } from '../src/life/topics';
import { HISTORICAL_ASSETS } from '../src/data/historicalAssets';
import { isProductionEligible } from '../src/footprints/rights';
import { parseRef } from '../src/scripture/ref';

describe('Life in Bible Times (docs/32 Phase 3): the 20-topic content library', () => {
  it('has exactly the 20 owner-approved topics, each with a unique id', () => {
    expect(LIFE_TOPICS).toHaveLength(20);
    expect(new Set(LIFE_TOPICS.map((t) => t.id)).size).toBe(20);
  });

  it('every topic has a real title, summary, at least one body paragraph and at least one related Scripture reference', () => {
    for (const t of LIFE_TOPICS) {
      expect(t.title.trim().length).toBeGreaterThan(0);
      expect(t.summary.trim().length).toBeGreaterThan(0);
      expect(t.body.length).toBeGreaterThan(0);
      for (const para of t.body) expect(para.trim().length).toBeGreaterThan(20);
      expect(t.relatedScripture.length).toBeGreaterThan(0);
    }
  });

  it('every relatedScripture reference actually parses as a real book/chapter/verse', () => {
    for (const t of LIFE_TOPICS) {
      for (const ref of t.relatedScripture) {
        expect(parseRef(ref)).not.toBeNull();
      }
    }
  });

  it('every relatedHistoricalAssetIds entry points to a real, production-eligible asset -- reusing the shared collection, not a dangling id', () => {
    const byId = new Map(HISTORICAL_ASSETS.map((a) => [a.id, a]));
    for (const t of LIFE_TOPICS) {
      for (const id of t.relatedHistoricalAssetIds ?? []) {
        const asset = byId.get(id);
        expect(asset).toBeDefined();
        expect(isProductionEligible(asset!)).toBe(true);
      }
    }
  });

  it('topics with no historical-asset match are left honestly text-first, not force-linked to an unrelated asset', () => {
    // At least one topic should have no asset link today (clothing, childhood, etc.) -- this is the
    // expected, honest state per the owner's "do not delay the whole feature" instruction, not a gap to
    // silently paper over with a loose match.
    const withoutAssets = LIFE_TOPICS.filter((t) => !t.relatedHistoricalAssetIds?.length);
    expect(withoutAssets.length).toBeGreaterThan(0);
  });
});
