import type { HistoricalAsset, LocationPack } from '../types';
import { LOCATIONS } from '../data/locations';

/**
 * Production-isolation boundary for "related location" links on a historical asset (docs/32 Phase 1,
 * "Asset delivery and production isolation").
 *
 * `HistoricalAsset.relatedLocationIds` currently points at a mix of ids: some are production-safe packs
 * from `src/data/locations.ts` (the 10 base packs, available in every build), and most are `dev-*` ids
 * that exist only inside `src/data/devLocations.ts` -- a dev-only module that a production build never
 * loads (see `src/data/posts.ts`'s own `__DEV__`/`EXPO_PUBLIC_DEV_CONTENT` gate), and whose individual
 * packs are not even exported as a lookup table (only assembled internally into dev reel rows).
 *
 * This module is deliberately the ONLY place Footprints of History resolves a related-location id, and it
 * deliberately imports ONLY `../data/locations` (`LOCATIONS`), never `../data/devLocations`. That means:
 * a `dev-*` id simply does not resolve here, in any build, dev or production -- the UI omits the "related
 * location" chip rather than ever reaching into dev-only content to render it. This is intentionally the
 * same outcome in every build (not "hidden in production, shown in dev"), so there is exactly one behavior
 * to reason about and test, and no risk of a dev-only pack's content leaking into a production bundle via
 * this feature. `__tests__/footprints.test.ts` asserts this file has no static import of `devLocations`.
 */
export function resolveRelatedLocation(ids: string[] | undefined): LocationPack | undefined {
  if (!ids || ids.length === 0) return undefined;
  for (const id of ids) {
    const pack = LOCATIONS[id];
    if (pack) return pack;
  }
  return undefined;
}

/** Every related-location id on every asset that does NOT resolve via the production-safe `LOCATIONS` map --
 * i.e. ids this feature will never show a link for in any build. Exported only for the tracker/report and
 * for tests to assert against; not used by any screen. */
export function unresolvableRelatedLocationIds(assets: HistoricalAsset[]): string[] {
  const out: string[] = [];
  for (const a of assets) {
    for (const id of a.relatedLocationIds ?? []) {
      if (!LOCATIONS[id]) out.push(id);
    }
  }
  return out;
}
