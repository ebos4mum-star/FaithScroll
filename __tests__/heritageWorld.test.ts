import { HERITAGE_REGIONS } from '../src/heritage/regions';
import { HERITAGE_SITES } from '../src/heritage/sites';
import { assetsForGeo, GEO_PLACES } from '../src/geo/registry';
import { parseRef } from '../src/scripture/ref';

describe('Christianity Around the World (docs/32 Phase 5): the heritage content library', () => {
  it('names exactly the five owner-approved regions, each with a unique id', () => {
    expect(HERITAGE_REGIONS).toHaveLength(5);
    expect(new Set(HERITAGE_REGIONS.map((r) => r.id))).toEqual(new Set(['middle-east', 'europe', 'africa', 'asia', 'americas']));
  });

  it('every site belongs to one of the five real regions and has a unique id', () => {
    const regionIds = new Set(HERITAGE_REGIONS.map((r) => r.id));
    expect(new Set(HERITAGE_SITES.map((s) => s.id)).size).toBe(HERITAGE_SITES.length);
    for (const s of HERITAGE_SITES) expect(regionIds.has(s.region)).toBe(true);
  });

  it('covers all five regions -- not only the regions with sourced Footprints assets (honest regional coverage, not silently narrowed)', () => {
    const covered = new Set(HERITAGE_SITES.map((s) => s.region));
    for (const r of HERITAGE_REGIONS) expect(covered.has(r.id)).toBe(true);
  });

  it('every site has a real title, era, summary and at least one claim, each with a non-empty basis and text', () => {
    for (const s of HERITAGE_SITES) {
      expect(s.title.trim().length).toBeGreaterThan(0);
      expect(s.era.trim().length).toBeGreaterThan(0);
      expect(s.summary.trim().length).toBeGreaterThan(0);
      expect(s.claims.length).toBeGreaterThan(0);
      for (const c of s.claims) {
        expect(['account', 'tradition', 'evidence', 'disputed', 'application']).toContain(c.basis);
        expect(c.text.trim().length).toBeGreaterThan(20);
      }
    }
  });

  it('every relatedScripture reference actually parses as a real book/chapter/verse', () => {
    for (const s of HERITAGE_SITES) {
      for (const ref of s.relatedScripture ?? []) expect(parseRef(ref)).not.toBeNull();
    }
  });

  it('every relatedGeoId is a real, resolvable place in the shared geo registry (src/geo/registry.ts) -- never invented', () => {
    for (const s of HERITAGE_SITES) {
      if (s.relatedGeoId) expect(GEO_PLACES[s.relatedGeoId]).toBeDefined();
    }
  });

  it('sites with a relatedGeoId that has matching Footprints assets actually resolve to at least one asset', () => {
    // Confirms the cross-feature link is live, not just a dangling id: every one of these was chosen because
    // a real sourced asset already exists for it (Lalibela, Philippi, Corinth, Damascus, Antioch).
    const withGeo = HERITAGE_SITES.filter((s) => s.relatedGeoId);
    expect(withGeo.length).toBeGreaterThan(0);
    const withAssets = withGeo.filter((s) => assetsForGeo(s.relatedGeoId!).length > 0);
    expect(withAssets.length).toBeGreaterThan(0);
  });

  it('includes entries with no relatedGeoId -- honestly text-first where no sourced place/asset exists yet (Asia, Americas, several African/European entries)', () => {
    const textOnly = HERITAGE_SITES.filter((s) => !s.relatedGeoId);
    expect(textOnly.length).toBeGreaterThan(0);
    // Both Asia entries and both Americas entries are text-only today -- no invented geo mapping for them.
    const asia = HERITAGE_SITES.filter((s) => s.region === 'asia');
    const americas = HERITAGE_SITES.filter((s) => s.region === 'americas');
    expect(asia.every((s) => !s.relatedGeoId)).toBe(true);
    expect(americas.every((s) => !s.relatedGeoId)).toBe(true);
  });

  it('no site ranks one Christian tradition above another -- claims describe documented history or a tradition\'s own account, never a comparative theological verdict', () => {
    const loadedWords = /\b(heretic|heresy|false church|true church|only true|superior|inferior)\b/i;
    for (const s of HERITAGE_SITES) for (const c of s.claims) expect(c.text).not.toMatch(loadedWords);
  });
});
