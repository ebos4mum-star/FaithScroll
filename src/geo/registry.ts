import type { HistoricalAsset, LocationPack } from '../types';
import { LOCATIONS } from '../data/locations';
import { HISTORICAL_ASSETS } from '../data/historicalAssets';
import { JOURNEYS, stopId, type JourneyDef } from '../pilgrimage/journeys';
import { isProductionEligible } from '../footprints/rights';

/**
 * Shared production-safe geographical registry (docs/32 Phase 2, "Interactive Bible Geography").
 *
 * This is the one place every feature -- the Bible reader, Footprints of History, Life in Bible Times
 * (once built), biblical journeys, and Christian Heritage -- resolves "what real place is this" from, and
 * the one place that connects a place to each of those features' own content. It is built entirely from
 * already production-safe sources:
 *
 *  - The 10 base `LOCATIONS` packs (`src/data/locations.ts`) -- full narrative experiences, already
 *    shipped in production today. Wrapped here as `kind: 'pack'` nodes so the rest of the app has one
 *    consistent shape to work with regardless of whether a place has a full pack or not.
 *  - `EXTRA_PLACES`, below: real places that have production-eligible Footprints of History coverage but
 *    no full `LOCATIONS` narrative pack yet. Every field on each entry (`region`, `modernSetting`) is the
 *    exact `ancientRegion`/`modernLocation` text already recorded on that place's historical assets in
 *    `src/data/historicalAssets.ts` -- itself taken from the sourcing institution's own catalog record at
 *    sourcing time (see docs/32's sourcing-pass entries). Nothing here is newly researched or invented for
 *    this registry; it only re-surfaces facts already verified and already in the app. These are
 *    `kind: 'place'` nodes: geography and cross-links only, no narrative story/prayer/reflection content
 *    (writing that is a real editorial undertaking, out of scope for a geography registry).
 *
 * `DEV_ID_ALIASES` resolves the *historical assets'* own `relatedLocationIds` -- which, because that data
 * was sourced before this registry existed, point at `dev-*` ids that only exist in the dev-only
 * `devLocations.ts` -- to the correct node above, by real-world place identity (e.g. the historical asset
 * tagged `dev-capernaum-galilee` is, in fact, the same real Capernaum as the `capernaum` `LOCATIONS` pack;
 * that is a factual match, not an invented one). This module never imports `../data/devLocations`: the
 * alias map's keys are plain string literals, not a live reference to that module, so nothing in it ever
 * loads dev-only content. A `dev-*` id with no entry below has no production-safe geography to show, full
 * stop -- see `unresolvedDevLocationIds()`, which reports exactly that honestly rather than guessing.
 */

export interface GeoNode {
  id: string;
  name: string;
  region: string;
  modernSetting: string;
  kind: 'pack' | 'place';
  /** Only present for `kind: 'pack'`. */
  pack?: LocationPack;
}

const EXTRA_PLACES: { id: string; name: string; region: string; modernSetting: string }[] = [
  { id: 'nineveh', name: 'Nineveh', region: 'Assyria (Nineveh)', modernSetting: 'Mosul Governorate, Iraq' },
  { id: 'nazareth', name: 'Nazareth', region: 'Galilee', modernSetting: 'Nazareth, Israel' },
  { id: 'petra', name: 'Petra', region: 'Nabataea', modernSetting: 'Jordan, near Petra' },
  { id: 'masada', name: 'Masada', region: 'Judean Desert', modernSetting: 'Masada National Park, Israel' },
  { id: 'lalibela', name: 'Lalibela', region: 'Christian Ethiopia (Zagwe dynasty)', modernSetting: 'Lalibela, Ethiopia' },
  { id: 'pergamon', name: 'Pergamon', region: 'Pergamon, Asia Minor', modernSetting: 'Bergama, Türkiye' },
  { id: 'ephesus', name: 'Ephesus', region: 'Ephesus, Asia Minor', modernSetting: 'Selçuk, İzmir Province, Türkiye' },
  { id: 'corinth', name: 'Corinth', region: 'Achaia (Roman province)', modernSetting: 'Ancient Corinth, Greece' },
  { id: 'tyre', name: 'Tyre', region: 'Phoenicia', modernSetting: 'Sour (Tyre), Lebanon' },
  { id: 'paphos', name: 'Paphos', region: 'Cyprus', modernSetting: 'Paphos, Cyprus' },
  { id: 'malta', name: "St. Paul's Bay, Malta", region: 'Malta', modernSetting: "St. Paul's Bay, Malta" },
  { id: 'damascus', name: 'Damascus', region: 'Syria', modernSetting: 'Old City of Damascus, Syria' },
  { id: 'babylon', name: 'Babylon', region: 'Mesopotamia', modernSetting: 'Babil Governorate, Iraq (ancient Babylon)' },
  { id: 'giza', name: 'Giza', region: 'Egypt', modernSetting: 'Giza, Egypt' },
  { id: 'ur', name: 'Ur', region: 'Ur of the Chaldeans, Sumer', modernSetting: 'Dhi Qar Governorate, Iraq (near Nasiriyah)' },
  { id: 'salamis-cyprus', name: 'Salamis', region: 'Salamis, Cyprus', modernSetting: 'Famagusta district, Cyprus' },
  { id: 'antioch-syria', name: 'Antioch on the Orontes', region: 'Antioch on the Orontes, Syria', modernSetting: 'Antakya, Hatay Province, Turkey' },
  { id: 'athens', name: 'Athens', region: 'Athens, Achaia', modernSetting: 'Athens, Greece' },
  { id: 'philippi', name: 'Philippi', region: 'Philippi, Macedonia', modernSetting: 'Filippoi, Kavala regional unit, Greece' },
  { id: 'patmos', name: 'Patmos', region: 'Patmos', modernSetting: 'Patmos, Dodecanese, Greece' },
  { id: 'laodicea', name: 'Laodicea', region: 'Laodicea, Phrygia', modernSetting: 'Near Denizli, Turkey' },
  { id: 'miletus', name: 'Miletus', region: 'Miletus, Ionia', modernSetting: 'Near Didim, Aydın Province, Turkey' },
  { id: 'perge', name: 'Perge', region: 'Perge, Pamphylia', modernSetting: 'Near Antalya, Turkey' },
  { id: 'thessalonica', name: 'Thessalonica', region: 'Thessalonica, Macedonia', modernSetting: 'Thessaloniki, Central Macedonia, Greece' },
  { id: 'cappadocia', name: 'Cappadocia', region: 'Cappadocia', modernSetting: 'Göreme, Nevşehir Province, Turkey' },
  { id: 'troas', name: 'Alexandria Troas', region: 'Alexandria Troas', modernSetting: 'Dalyan, Çanakkale Province, Turkey' },
];

/** Maps a historical asset's sourced `dev-*` `relatedLocationIds` entry to the real place it names above --
 * matched by real-world place identity only (see this file's header comment). Also covers the two ids that
 * were never `dev-*` to begin with (`jericho`, `jordan`): those already resolve directly via `LOCATIONS`
 * without needing an alias, but are listed in `GEO_COVERAGE` either way for a complete, honest count. */
const DEV_ID_ALIASES: Record<string, string> = {
  'dev-nineveh-mosul': 'nineveh',
  'dev-nazareth-village': 'nazareth',
  'dev-petra-jordan': 'petra',
  'dev-masada': 'masada',
  'dev-lalibela-ethiopia': 'lalibela',
  'dev-pergamum-bergama': 'pergamon',
  'dev-ephesus-ancient-city': 'ephesus',
  'dev-corinth-ancient-city': 'corinth',
  'dev-tyre-syrophoenician-woman': 'tyre',
  'dev-paphos-cyprus': 'paphos',
  'dev-malta-shipwreck': 'malta',
  'dev-damascus-sauls-conversion': 'damascus',
  'dev-babylon-ruins': 'babylon',
  'dev-great-pyramids-giza': 'giza',
  'dev-ur-of-the-chaldeans': 'ur',
  'dev-salamis-cyprus-first-journey': 'salamis-cyprus',
  'dev-antioch-syria-sent-out': 'antioch-syria',
  'dev-areopagus-athens': 'athens',
  'dev-philippi-ancient-site': 'philippi',
  'dev-patmos-cave': 'patmos',
  'dev-laodicea-denizli': 'laodicea',
  'dev-miletus-ephesian-elders': 'miletus',
  'dev-perga-paul-first-journey': 'perge',
  'dev-thessalonica-berea': 'thessalonica',
  'dev-cappadocia-turkey': 'cappadocia',
  'dev-troas-eutychus-macedonian-call': 'troas',
  // These three real Galilee places already have full LOCATIONS packs, under a different id than the
  // dev-only reel pack's id -- same real-world place, so the pack is the correct, more complete match.
  'dev-jerusalem-old-city': 'jerusalem',
  'dev-capernaum-galilee': 'capernaum',
  'dev-sea-of-galilee': 'galilee',
};

export const GEO_PLACES: Record<string, GeoNode> = {
  ...Object.fromEntries(
    Object.entries(LOCATIONS).map(([id, pack]) => [id, { id, name: pack.name, region: pack.region, modernSetting: pack.modernSetting, kind: 'pack' as const, pack }])
  ),
  ...Object.fromEntries(EXTRA_PLACES.map((p) => [p.id, { ...p, kind: 'place' as const }])),
};

/** Resolves a historical asset's `relatedLocationIds` to a production-safe `GeoNode`, trying each id in
 * order: first directly against `GEO_PLACES` (covers `jericho`/`jordan`, already plain ids), then through
 * `DEV_ID_ALIASES`. Never touches `devLocations.ts`. */
export function resolveGeo(ids: string[] | undefined): GeoNode | undefined {
  if (!ids || ids.length === 0) return undefined;
  for (const id of ids) {
    if (GEO_PLACES[id]) return GEO_PLACES[id];
    const alias = DEV_ID_ALIASES[id];
    if (alias && GEO_PLACES[alias]) return GEO_PLACES[alias];
  }
  return undefined;
}

/** Production-eligible Footprints of History assets whose `relatedLocationIds` resolve to this place.
 * `geoId` may be a `GEO_PLACES` id directly, or any id `resolveGeo` would alias to one (for example, a
 * dev-only reel pack's own id, which is what `InfoSheet`'s `post.pack.id` actually is when that post
 * comes from a dev location -- this lookup resolves it the same way a historical asset's own
 * `relatedLocationIds` would, so the two sides of the connection agree on the same place). */
export function assetsForGeo(geoId: string): HistoricalAsset[] {
  const node = GEO_PLACES[geoId] ?? resolveGeo([geoId]);
  if (!node) return [];
  return HISTORICAL_ASSETS.filter((a) => isProductionEligible(a) && resolveGeo(a.relatedLocationIds)?.id === node.id);
}

/** Journeys with a stop at this place -- only meaningful for `kind: 'pack'` places, since journey stops are
 * keyed by `LOCATIONS` ids (`src/pilgrimage/journeys.ts`'s own `locationId`), and only ones actually shown
 * in this build (`published: true`; see that file's own note on what `published` does and doesn't mean). */
export function journeysForGeo(geoId: string): JourneyDef[] {
  return JOURNEYS.filter((j) => j.published && j.stops.some((s) => s.locationId === geoId));
}

/** Honest coverage accounting for the tracker: every distinct `relatedLocationIds` reference actually used
 * on a historical asset today, split into what resolves through this registry and what still doesn't
 * (because it names a real place with no `GEO_PLACES`/`DEV_ID_ALIASES` entry yet -- never because of a
 * missing dev import, which this module never makes in the first place). */
export function geoCoverage(): { total: number; resolved: string[]; unresolved: string[] } {
  const seen = new Set<string>();
  for (const a of HISTORICAL_ASSETS) for (const id of a.relatedLocationIds ?? []) seen.add(id);
  const resolved: string[] = [];
  const unresolved: string[] = [];
  for (const id of seen) (resolveGeo([id]) ? resolved : unresolved).push(id);
  return { total: seen.size, resolved, unresolved };
}
