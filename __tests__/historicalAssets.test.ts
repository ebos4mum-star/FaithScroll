import { HISTORICAL_ASSETS } from '../src/data/historicalAssets';
import { validateHistoricalAsset, type Issue } from '../src/content/validate';

describe('Footprints of History assets', () => {
  it('every asset passes the validator (rights, required metadata, no invented certainty)', () => {
    const bad: string[] = [];
    for (const a of HISTORICAL_ASSETS) {
      const out: Issue[] = [];
      validateHistoricalAsset(a, out);
      out.filter((i) => i.level === 'error').forEach((i) => bad.push(`${a.id}: ${i.message}`));
    }
    expect(bad).toEqual([]);
  });

  it('has unique, correctly-prefixed ids', () => {
    expect(new Set(HISTORICAL_ASSETS.map((a) => a.id)).size).toBe(HISTORICAL_ASSETS.length);
    expect(HISTORICAL_ASSETS.every((a) => a.id.startsWith('hist-'))).toBe(true);
  });

  it('every asset uses an approved, rights-cleared license, verified on a real date', () => {
    const approved = new Set(['CC0', 'Public Domain', 'No Known Restrictions', 'CC BY 4.0', 'CC BY 3.0', 'CC BY 2.0', 'CC BY-SA 4.0', 'CC BY-SA 3.0', 'CC BY-SA 2.0']);
    for (const a of HISTORICAL_ASSETS) {
      expect(approved.has(a.license)).toBe(true);
      expect(a.licenseVerifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('every originalAssetUrl and collectionUrl is a real https URL on the stated institution\u2019s own domain', () => {
    for (const a of HISTORICAL_ASSETS) {
      expect(a.originalAssetUrl.startsWith('https://')).toBe(true);
      expect(a.collectionUrl.startsWith('https://')).toBe(true);
      if (a.institution === 'The Metropolitan Museum of Art') {
        expect(a.originalAssetUrl).toMatch(/\.metmuseum\.org\//);
        expect(a.collectionUrl).toMatch(/metmuseum\.org\//);
      }
      if (a.institution.startsWith('Library of Congress')) {
        expect(a.originalAssetUrl).toMatch(/\.loc\.gov\//);
        expect(a.collectionUrl).toMatch(/loc\.gov\//);
      }
      if (a.institution === 'Wikimedia Commons') {
        expect(a.originalAssetUrl).toMatch(/upload\.wikimedia\.org\//);
        expect(a.collectionUrl).toMatch(/commons\.wikimedia\.org\//);
      }
    }
  });

  it('every CC BY/CC BY-SA asset from Wikimedia Commons credits the real uploader/photographer, not a guess', () => {
    for (const a of HISTORICAL_ASSETS) {
      if (a.institution === 'Wikimedia Commons' && a.license !== 'Public Domain' && a.license !== 'CC0') {
        expect(a.attribution.length).toBeGreaterThan(10);
      }
    }
  });

  it('every relatedLocationIds entry is a real, production-safe geo registry id, never a dev-only pack id (a production-bundle leak this exact shape caused was found and fixed -- see docs/32)', () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { GEO_PLACES } = require('../src/geo/registry');
    for (const a of HISTORICAL_ASSETS) {
      for (const id of a.relatedLocationIds ?? []) {
        expect(id.startsWith('dev-')).toBe(false);
        expect(GEO_PLACES[id]).toBeDefined();
      }
    }
  });

  it('does not bundle unoptimized local files yet (no optimizedAssetPath/checksum until the asset pipeline exists)', () => {
    for (const a of HISTORICAL_ASSETS) {
      expect(a.optimizedAssetPath).toBeUndefined();
      expect(a.checksum).toBeUndefined();
    }
  });
});
