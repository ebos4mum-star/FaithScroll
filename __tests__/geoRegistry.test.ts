import fs from 'fs';
import path from 'path';
import { HISTORICAL_ASSETS } from '../src/data/historicalAssets';
import { LOCATIONS } from '../src/data/locations';
import { JOURNEYS } from '../src/pilgrimage/journeys';
import { LIFE_TOPICS } from '../src/life/topics';
import { GEO_PLACES, allGeoNodes, assetsForGeo, geoCoverage, journeysForGeo, mappableGeoNodes, resolveGeo, topicsForGeo } from '../src/geo/registry';

describe('Shared geo registry (Phase 2, Interactive Bible Geography): production isolation', () => {
  it('has no actual import statement pulling in devLocations', () => {
    const src = fs.readFileSync(path.join(__dirname, '../src/geo/registry.ts'), 'utf8');
    expect(src).not.toMatch(/(?:^|\n)\s*import .*devLocations/);
    expect(src).not.toMatch(/require\(.*devLocations/);
  });

  it('every GEO_PLACES entry is backed by a real LOCATIONS pack or a hand-verified EXTRA_PLACES fact, never a dev-* id as its own key', () => {
    for (const id of Object.keys(GEO_PLACES)) expect(id.startsWith('dev-')).toBe(false);
  });

  it('resolveGeo only ever resolves plain GEO_PLACES ids, never a dev-* id (relatedLocationIds no longer use them -- see the production-bundle-leak fix recorded in docs/32)', () => {
    expect(resolveGeo(['nineveh'])).toBeDefined();
    expect(resolveGeo(['dev-nineveh-mosul'])).toBeUndefined();
    expect(GEO_PLACES['dev-nineveh-mosul']).toBeUndefined();
  });
});

describe('Shared geo registry: resolving the historical assets\' relatedLocationIds', () => {
  it('every relatedLocationIds reference actually used in the data resolves today (Phase 2 closed this gap)', () => {
    const { unresolved } = geoCoverage();
    expect(unresolved).toEqual([]);
  });

  it('resolved nodes carry real, already-sourced facts matching what the historical asset itself records', () => {
    const asset = HISTORICAL_ASSETS.find((a) => a.relatedLocationIds?.includes('nineveh'));
    expect(asset).toBeDefined();
    const node = resolveGeo(asset!.relatedLocationIds);
    expect(node?.name).toBe('Nineveh');
    expect(node?.modernSetting).toContain('Mosul');
  });

  it('a place with a full LOCATIONS narrative pack resolves to that pack, not a thin duplicate', () => {
    const node = resolveGeo(['capernaum']);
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

  it('assetsForGeo also resolves a dev-only pack id by loose id-containment matching (never a hardcoded dev-* literal -- see resolveGeoLoose), the same real place a historical asset\'s own relatedLocationIds would name -- this is what makes the "Footprints of History here" section in a dev-mode heritage sheet (whose post.pack.id is a dev-* id) agree with Footprints of History about which place is which', () => {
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

describe('Shared geo registry: Interactive Bible Geography map data', () => {
  it('every node has a real certainty label, one of the four defined categories', () => {
    const valid = new Set(['confirmed', 'traditional', 'approximate', 'disputed']);
    for (const n of allGeoNodes()) expect(valid.has(n.certainty)).toBe(true);
  });

  it('mappableGeoNodes only returns nodes with real coordinates, and covers every current place', () => {
    const mappable = mappableGeoNodes();
    expect(mappable.length).toBe(Object.keys(GEO_PLACES).length);
    for (const n of mappable) {
      expect(typeof n.coordinates.lat).toBe('number');
      expect(typeof n.coordinates.lng).toBe('number');
      expect(n.coordinates.lat).toBeGreaterThanOrEqual(-90);
      expect(n.coordinates.lat).toBeLessThanOrEqual(90);
      expect(n.coordinates.lng).toBeGreaterThanOrEqual(-180);
      expect(n.coordinates.lng).toBeLessThanOrEqual(180);
    }
  });

  it('a place with two competing traditional identifications is marked disputed, not confirmed (the Jordan baptism site)', () => {
    expect(GEO_PLACES.jordan.certainty).toBe('disputed');
  });

  it('a place whose own heritage text calls its identification a tradition is marked traditional, not confirmed (Cana)', () => {
    expect(GEO_PLACES.cana.certainty).toBe('traditional');
  });

  it('topicsForGeo returns only Life in Bible Times topics whose own linked historical asset resolves to this place', () => {
    const topics = topicsForGeo('nineveh');
    for (const t of topics) {
      expect(LIFE_TOPICS.some((lt) => lt.id === t.id)).toBe(true);
      expect((t.relatedHistoricalAssetIds ?? []).some((aid) => resolveGeo(HISTORICAL_ASSETS.find((a) => a.id === aid)?.relatedLocationIds)?.id === 'nineveh')).toBe(true);
    }
  });

  it('topicsForGeo returns nothing for an unknown place', () => {
    expect(topicsForGeo('not-a-real-geo-id')).toEqual([]);
  });
});
