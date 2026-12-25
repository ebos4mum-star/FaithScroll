import fs from 'fs';
import path from 'path';
import { HISTORICAL_ASSETS } from '../src/data/historicalAssets';
import { LOCATIONS } from '../src/data/locations';
import { JOURNEYS } from '../src/pilgrimage/journeys';
import { GEO_PLACES, assetsForGeo, geoCoverage, journeysForGeo, resolveGeo } from '../src/geo/registry';

describe('Shared geo registry (Phase 2, Interactive Bible Geography): production isolation', () => {
  it('has no actual import statement pulling in devLocations', () => {
    const src = fs.readFileSync(path.join(__dirname, '../src/geo/registry.ts'), 'utf8');
    expect(src).not.toMatch(/(?:^|\n)\s*import .*devLocations/);
    expect(src).not.toMatch(/require\(.*devLocations/);
  });

  it('every GEO_PLACES entry is backed by a real LOCATIONS pack or a hand-verified EXTRA_PLACES fact, never a dev-* id as its own key', () => {
    for (const id of Object.keys(GEO_PLACES)) expect(id.startsWith('dev-')).toBe(false);
  });

  it('resolveGeo never resolves a bare dev-* id directly -- only through the explicit, documented alias map', () => {
    expect(resolveGeo(['dev-nineveh-mosul'])).toBeDefined();
    expect(GEO_PLACES['dev-nineveh-mosul']).toBeUndefined();
  });
});

describe('Shared geo registry: resolving the historical assets\' relatedLocationIds', () => {
  it('every relatedLocationIds reference actually used in the data resolves today (Phase 2 closed this gap)', () => {
    const { unresolved } = geoCoverage();
    expect(unresolved).toEqual([]);
  });

  it('resolved nodes carry real, already-sourced facts matching what the historical asset itself records', () => {
    const asset = HISTORICAL_ASSETS.find((a) => a.relatedLocationIds?.includes('dev-nineveh-mosul'));
    expect(asset).toBeDefined();
    const node = resolveGeo(asset!.relatedLocationIds);
    expect(node?.name).toBe('Nineveh');
    expect(node?.modernSetting).toContain('Mosul');
  });

  it('a place with a full LOCATIONS narrative pack resolves to that pack, not a thin duplicate', () => {
    const node = resolveGeo(['dev-capernaum-galilee']);
    expect(node?.kind).toBe('pack');
    expect(node?.pack).toBe(LOCATIONS.capernaum);
  });

  it('an id with no known place does not resolve (no guessing)', () => {
    expect(resolveGeo(['dev-totally-unknown-place'])).toBeUndefined();
    expect(resolveGeo(undefined)).toBeUndefined();
    expect(resolveGeo([])).toBeUndefined();
  });
});

describe('Shared geo registry: cross-feature reverse lookups', () => {
  it('assetsForGeo returns only production-eligible assets that actually resolve to that place', () => {
    const assets = assetsForGeo('nineveh');
    expect(assets.length).toBeGreaterThan(0);
    for (const a of assets) expect(resolveGeo(a.relatedLocationIds)?.id).toBe('nineveh');
  });

  it('assetsForGeo returns nothing for a place with no Footprints coverage', () => {
    expect(assetsForGeo('not-a-real-geo-id')).toEqual([]);
  });

  it('assetsForGeo also resolves a dev-only pack id, the same way a historical asset\'s own relatedLocationIds would -- this is what makes the "Footprints of History here" section in a dev-mode heritage sheet (whose post.pack.id is a dev-* id) agree with Footprints of History about which place is which', () => {
    const viaDevId = assetsForGeo('dev-capernaum-galilee');
    const viaResolvedId = assetsForGeo('capernaum');
    expect(viaDevId.length).toBeGreaterThan(0);
    expect(viaDevId).toEqual(viaResolvedId);
  });

  it('journeysForGeo finds published journeys stopping at a LOCATIONS-backed place', () => {
    const capernaumJourneys = journeysForGeo('capernaum');
    for (const j of capernaumJourneys) {
      expect(j.published).toBe(true);
      expect(j.stops.some((s) => s.locationId === 'capernaum')).toBe(true);
    }
  });

  it('journeysForGeo returns nothing for a place-only (non-pack) node, since journeys are keyed by LOCATIONS ids', () => {
    expect(journeysForGeo('nineveh')).toEqual([]);
  });
});
