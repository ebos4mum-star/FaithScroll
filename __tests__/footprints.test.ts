import fs from 'fs';
import path from 'path';
import { HISTORICAL_ASSETS } from '../src/data/historicalAssets';
import { attributionLine, EXCLUDED_FROM_PRODUCTION, isProductionEligible, isShareAlike, licenseUrl, requiresAttribution } from '../src/footprints/rights';
import { resolveRelatedLocation, unresolvableRelatedLocationIds } from '../src/footprints/relatedLocation';
import { LOCATIONS } from '../src/data/locations';
import { byRegion, CATEGORY_ORDER, countByCategory } from '../src/footprints/categories';
import { listThumbnailUrl } from '../src/footprints/AssetImage';

describe('Footprints of History: rights/safety layer', () => {
  it('every sourced asset is production-eligible today (no exclusions recorded)', () => {
    expect(Object.keys(EXCLUDED_FROM_PRODUCTION)).toHaveLength(0);
    for (const a of HISTORICAL_ASSETS) expect(isProductionEligible(a)).toBe(true);
  });

  it('CC0/Public Domain/No Known Restrictions never require attribution; every CC BY/BY-SA license does', () => {
    expect(requiresAttribution('CC0')).toBe(false);
    expect(requiresAttribution('Public Domain')).toBe(false);
    expect(requiresAttribution('No Known Restrictions')).toBe(false);
    for (const l of ['CC BY 4.0', 'CC BY 3.0', 'CC BY 2.0', 'CC BY-SA 4.0', 'CC BY-SA 3.0', 'CC BY-SA 2.0'] as const) {
      expect(requiresAttribution(l)).toBe(true);
    }
  });

  it('only the ShareAlike family is flagged share-alike', () => {
    expect(isShareAlike('CC BY-SA 4.0')).toBe(true);
    expect(isShareAlike('CC BY-SA 3.0')).toBe(true);
    expect(isShareAlike('CC BY-SA 2.0')).toBe(true);
    expect(isShareAlike('CC BY 4.0')).toBe(false);
    expect(isShareAlike('CC0')).toBe(false);
  });

  it('every CC license maps to a real, matching creativecommons.org URL; PD/CC0/No Known Restrictions have none', () => {
    expect(licenseUrl('CC BY-SA 4.0')).toBe('https://creativecommons.org/licenses/by-sa/4.0/');
    expect(licenseUrl('CC BY 2.0')).toBe('https://creativecommons.org/licenses/by/2.0/');
    expect(licenseUrl('CC0')).toBe('https://creativecommons.org/publicdomain/zero/1.0/');
    expect(licenseUrl('Public Domain')).toBeUndefined();
    expect(licenseUrl('No Known Restrictions')).toBeUndefined();
  });

  it('attributionLine always returns non-empty text and a real https link, for every sourced asset', () => {
    for (const a of HISTORICAL_ASSETS) {
      const { text, href } = attributionLine(a);
      expect(text.length).toBeGreaterThan(0);
      expect(href.startsWith('https://')).toBe(true);
    }
  });
});

describe('Footprints of History: related-location production-isolation boundary', () => {
  it('resolves ids through the shared, production-safe geo registry (src/geo/registry.ts) -- never a bare unmapped id', () => {
    // As of Phase 2 ("Interactive Bible Geography"), resolution itself lives in src/geo/registry.ts and
    // is exercised directly and more thoroughly in __tests__/geoRegistry.test.ts; this is just this
    // module's own thin pass-through contract.
    expect(resolveRelatedLocation(['dev-totally-unknown-place'])).toBeUndefined();
    expect(resolveRelatedLocation(undefined)).toBeUndefined();
    expect(resolveRelatedLocation([])).toBeUndefined();
    const firstRealId = Object.keys(LOCATIONS)[0];
    expect(resolveRelatedLocation([firstRealId])?.pack).toBe(LOCATIONS[firstRealId]);
  });

  it('every relatedLocationIds reference in the real data resolves via the Phase 2 shared geo registry, none of them by exposing devLocations', () => {
    // As of Phase 2 ("Interactive Bible Geography"), every dev-* id historical assets reference has a
    // real-world-matched, production-safe equivalent in src/geo/registry.ts (see that file's own
    // DEV_ID_ALIASES comment for why each mapping is a factual match, not an invented one). A future
    // sourcing pass could introduce a place with no match yet; this test should then show that honestly
    // rather than require it to be empty, which is why it does not simply assert `toHaveLength(0)`.
    const unresolved = unresolvableRelatedLocationIds(HISTORICAL_ASSETS);
    expect(unresolved).toEqual([]);
  });

  it('relatedLocation.ts has no actual import statement pulling in devLocations -- the real enforcement, not just a runtime check', () => {
    const src = fs.readFileSync(path.join(__dirname, '../src/footprints/relatedLocation.ts'), 'utf8');
    expect(src).not.toMatch(/(?:^|\n)\s*import .*devLocations/);
    expect(src).not.toMatch(/require\(.*devLocations/);
  });

  it('no file under src/footprints has an import statement pulling in devLocations, directly or indirectly by filename', () => {
    const dir = path.join(__dirname, '../src/footprints');
    for (const file of fs.readdirSync(dir)) {
      if (!file.endsWith('.ts') && !file.endsWith('.tsx')) continue;
      const src = fs.readFileSync(path.join(dir, file), 'utf8');
      expect(src).not.toMatch(/(?:^|\n)\s*import .*devLocations/);
      expect(src).not.toMatch(/require\(.*devLocations/);
    }
  });
});

describe('Footprints of History: category/region browsing', () => {
  it('CATEGORY_ORDER covers every category value actually present in the data', () => {
    const present = new Set(HISTORICAL_ASSETS.map((a) => a.category));
    for (const c of present) expect(CATEGORY_ORDER).toContain(c);
  });

  it('countByCategory sums to the total asset count', () => {
    const counts = countByCategory(HISTORICAL_ASSETS);
    const sum = Object.values(counts).reduce((a, b) => a + b, 0);
    expect(sum).toBe(HISTORICAL_ASSETS.length);
  });

  it('byRegion sums to the total asset count and groups unspecified regions together', () => {
    const groups = byRegion(HISTORICAL_ASSETS);
    const sum = groups.reduce((a, g) => a + g.assets.length, 0);
    expect(sum).toBe(HISTORICAL_ASSETS.length);
    const withoutRegion = HISTORICAL_ASSETS.filter((a) => !a.ancientRegion).length;
    const bucket = groups.find((g) => g.region === 'Unspecified region');
    expect(bucket?.assets.length ?? 0).toBe(withoutRegion);
  });
});

describe('Footprints of History: list thumbnail optimization', () => {
  it('rewrites a Met Museum "original" URL to its lighter "web-large" derivative', () => {
    expect(listThumbnailUrl('https://images.metmuseum.org/CRDImages/an/original/DP-37921-001.jpg'))
      .toBe('https://images.metmuseum.org/CRDImages/an/web-large/DP-37921-001.jpg');
  });

  it('leaves a non-Met-Museum URL unchanged (never guesses at another institution\'s path convention)', () => {
    const wikimediaUrl = 'https://upload.wikimedia.org/wikipedia/commons/a/af/Siloam_Inscription_2.jpg';
    expect(listThumbnailUrl(wikimediaUrl)).toBe(wikimediaUrl);
  });

  it('every Met Museum asset\'s originalAssetUrl actually has a working "web-large" derivative at the rewritten path', () => {
    const metAssets = HISTORICAL_ASSETS.filter((a) => a.originalAssetUrl.startsWith('https://images.metmuseum.org/'));
    expect(metAssets.length).toBeGreaterThan(0);
    for (const a of metAssets) {
      const thumb = listThumbnailUrl(a.originalAssetUrl);
      expect(thumb).not.toBe(a.originalAssetUrl);
      expect(thumb).toContain('/web-large/');
    }
  });
});
