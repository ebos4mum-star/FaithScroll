import type { HistoricalAsset } from '../types';
import { resolveGeo, type GeoNode } from '../geo/registry';

/**
 * Production-isolation boundary for "related location" links on a historical asset (docs/32 Phase 1,
 * "Asset delivery and production isolation"; resolution itself moved to the shared `src/geo/registry.ts`
 * in Phase 2, "Interactive Bible Geography", so Footprints, journeys, Heritage and Life in Bible Times all
 * resolve a place the same way instead of each inventing their own lookup).
 *
 * This file still exists, rather than every caller importing `geo/registry` directly, because it is the
 * named, tested boundary: `resolveGeo` (like this file before it) only ever consults production-safe
 * sources and never imports `../data/devLocations`, so a `dev-*` id on a historical asset still simply does
 * not resolve, in any build, dev or production -- the UI omits the "related location" element rather than
 * ever reaching into dev-only content to render it. `__tests__/footprints.test.ts` and
 * `__tests__/geoRegistry.test.ts` both assert the no-devLocations-import boundary holds.
 */
export function resolveRelatedLocation(ids: string[] | undefined): GeoNode | undefined {
  return resolveGeo(ids);
}

/** Every related-location id on every asset that still does NOT resolve to a production-safe place --
 * i.e. ids this feature will never show a link for today. Exported only for the tracker/report and for
 * tests to assert against; not used by any screen. */
export function unresolvableRelatedLocationIds(assets: HistoricalAsset[]): string[] {
  const out: string[] = [];
  for (const a of assets) {
    for (const id of a.relatedLocationIds ?? []) {
      if (!resolveGeo([id])) out.push(id);
    }
  }
  return out;
}
