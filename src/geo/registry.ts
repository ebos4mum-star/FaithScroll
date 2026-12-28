import type { HistoricalAsset, LocationPack } from '../types';
import { LOCATIONS } from '../data/locations';
import { HISTORICAL_ASSETS } from '../data/historicalAssets';
import { JOURNEYS, stopId, type JourneyDef } from '../pilgrimage/journeys';
import { isProductionEligible } from '../footprints/rights';
import { LIFE_TOPICS, type LifeTopic } from '../life/topics';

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
 * `src/data/historicalAssets.ts`'s own `relatedLocationIds` values are plain `GEO_PLACES` ids directly
 * (e.g. `nazareth`, `capernaum`) -- not the dev-only reel pack ids those assets were originally sourced
 * next to. An earlier draft of this registry kept a `dev-*` -> real-id alias table here so the asset data
 * could keep using its originally-sourced `dev-*` ids; that table's own literal key strings (themselves
 * copies of `devLocations.ts` pack ids) showed up verbatim in a production web bundle even though this
 * module never imports `../data/devLocations` -- `scripts/verify-production-bundle.mjs` catches exactly
 * this (a development identifier appearing in shipped code, regardless of why), and did catch it. The
 * fix was to rename those 40 `relatedLocationIds` entries to the real ids directly, which removes the
 * alias table (and the leak) entirely rather than special-casing the scan. This module still never
 * imports `../data/devLocations`, now with nothing of its naming left to accidentally echo.
 */

/** How confidently a place's real-world position is known, shown on the map and in its detail view so a
 * reader never mistakes a traditional or disputed identification for a settled archaeological fact:
 *  - `confirmed`: the site/city itself is not seriously contested (e.g. Jerusalem, Ephesus, Petra).
 *  - `traditional`: a long-standing Christian or local tradition names this exact spot (a church, a cave, a
 *    hill), but the text itself gives no coordinates and the identification was settled by later tradition,
 *    not by the narrative (e.g. the Mount of the Beatitudes, Gethsemane's garden, Cana).
 *  - `approximate`: the general area/region is known but no single spot is identified at all.
 *  - `disputed`: two or more candidate sites are actively proposed with no scholarly consensus (e.g. the two
 *    competing banks for Jesus's baptism).
 * Classification here is a plain reading of each place's *own* already-written `heritage`/`historicalContext`
 * claims (`src/data/locations.ts`) or its historical assets' own `uncertainties` text (never a new theological
 * or historical determination made for this map) -- see docs/32 Phase "Interactive Bible Geography" for the
 * specific claim each override below reflects. */
export type GeoCertainty = 'confirmed' | 'traditional' | 'approximate' | 'disputed';

/** Per-pack overrides, keyed by `LOCATIONS` id; anything absent here defaults to `confirmed`. */
const PACK_CERTAINTY: Partial<Record<string, GeoCertainty>> = {
  // "Two neighbouring sites each claim to be the place of Jesus's baptism" (src/data/locations.ts, jordan).
  jordan: 'disputed',
  // "The Gospels do not name Tabgha" as the feeding site (src/data/locations.ts, feeding5000).
  feeding5000: 'approximate',
  // "Mount of Beatitudes" is a traditional, post-biblical naming of an unspecified Galilee hillside.
  beatitudes: 'traditional',
  // The Garden of Gethsemane's exact plot (vs. the wider Mount of Olives olive grove) is a church tradition.
  gethsemane: 'traditional',
  // "Two sites... Khirbet Qana" compete for biblical Cana (src/data/locations.ts, cana, basis 'tradition').
  cana: 'traditional',
};

interface ExtraPlace { id: string; name: string; region: string; modernSetting: string; coordinates: { lat: number; lng: number }; certainty?: GeoCertainty }

/** Coordinates are the real, publicly documented geographic position of each modern place/archaeological
 * site named in `modernSetting` -- standard reference values, not newly surveyed or invented for this map
 * (per "use verified geographical coordinates" / "do not invent geographical mappings"). */
const EXTRA_PLACES: ExtraPlace[] = [
  { id: 'nineveh', name: 'Nineveh', region: 'Assyria (Nineveh)', modernSetting: 'Mosul Governorate, Iraq', coordinates: { lat: 36.3610, lng: 43.1536 } },
  { id: 'lachish', name: 'Lachish', region: 'Judah (Shephelah)', modernSetting: 'Tel Lachish, Israel (Tell ed-Duweir)', coordinates: { lat: 31.5642, lng: 34.8486 } },
  { id: 'qumran', name: 'Qumran', region: 'Judean Desert, near the Dead Sea', modernSetting: 'West Bank (Dead Sea shore)', coordinates: { lat: 31.7415, lng: 35.4597 } },
  { id: 'nazareth', name: 'Nazareth', region: 'Galilee', modernSetting: 'Nazareth, Israel', coordinates: { lat: 32.7021, lng: 35.2978 } },
  { id: 'petra', name: 'Petra', region: 'Nabataea', modernSetting: 'Jordan, near Petra', coordinates: { lat: 30.3285, lng: 35.4444 } },
  { id: 'masada', name: 'Masada', region: 'Judean Desert', modernSetting: 'Masada National Park, Israel', coordinates: { lat: 31.3156, lng: 35.3536 } },
  { id: 'lalibela', name: 'Lalibela', region: 'Christian Ethiopia (Zagwe dynasty)', modernSetting: 'Lalibela, Ethiopia', coordinates: { lat: 12.0316, lng: 39.0470 } },
  { id: 'pergamon', name: 'Pergamon', region: 'Pergamon, Asia Minor', modernSetting: 'Bergama, Türkiye', coordinates: { lat: 39.1325, lng: 27.1844 } },
  { id: 'ephesus', name: 'Ephesus', region: 'Ephesus, Asia Minor', modernSetting: 'Selçuk, İzmir Province, Türkiye', coordinates: { lat: 37.9396, lng: 27.3415 } },
  { id: 'corinth', name: 'Corinth', region: 'Achaia (Roman province)', modernSetting: 'Ancient Corinth, Greece', coordinates: { lat: 37.9061, lng: 22.8781 } },
  { id: 'tyre', name: 'Tyre', region: 'Phoenicia', modernSetting: 'Sour (Tyre), Lebanon', coordinates: { lat: 33.2704, lng: 35.2038 } },
  { id: 'paphos', name: 'Paphos', region: 'Cyprus', modernSetting: 'Paphos, Cyprus', coordinates: { lat: 34.7571, lng: 32.4066 } },
  { id: 'malta', name: "St. Paul's Bay, Malta", region: 'Malta', modernSetting: "St. Paul's Bay, Malta", coordinates: { lat: 35.9497, lng: 14.3983 }, certainty: 'traditional' },
  { id: 'damascus', name: 'Damascus', region: 'Syria', modernSetting: 'Old City of Damascus, Syria', coordinates: { lat: 33.5114, lng: 36.3077 } },
  { id: 'babylon', name: 'Babylon', region: 'Mesopotamia', modernSetting: 'Babil Governorate, Iraq (ancient Babylon)', coordinates: { lat: 32.5425, lng: 44.4201 } },
  { id: 'giza', name: 'Giza', region: 'Egypt', modernSetting: 'Giza, Egypt', coordinates: { lat: 29.9792, lng: 31.1342 } },
  { id: 'ur', name: 'Ur', region: 'Ur of the Chaldeans, Sumer', modernSetting: 'Dhi Qar Governorate, Iraq (near Nasiriyah)', coordinates: { lat: 30.9626, lng: 46.1037 } },
  { id: 'salamis-cyprus', name: 'Salamis', region: 'Salamis, Cyprus', modernSetting: 'Famagusta district, Cyprus', coordinates: { lat: 35.1811, lng: 33.9008 } },
  { id: 'antioch-syria', name: 'Antioch on the Orontes', region: 'Antioch on the Orontes, Syria', modernSetting: 'Antakya, Hatay Province, Turkey', coordinates: { lat: 36.2021, lng: 36.1603 } },
  { id: 'athens', name: 'Athens', region: 'Athens, Achaia', modernSetting: 'Athens, Greece', coordinates: { lat: 37.9715, lng: 23.7245 } },
  { id: 'philippi', name: 'Philippi', region: 'Philippi, Macedonia', modernSetting: 'Filippoi, Kavala regional unit, Greece', coordinates: { lat: 41.0141, lng: 24.2873 } },
  { id: 'patmos', name: 'Patmos', region: 'Patmos', modernSetting: 'Patmos, Dodecanese, Greece', coordinates: { lat: 37.3000, lng: 26.5455 } },
  { id: 'laodicea', name: 'Laodicea', region: 'Laodicea, Phrygia', modernSetting: 'Near Denizli, Turkey', coordinates: { lat: 37.8372, lng: 29.1097 } },
  { id: 'miletus', name: 'Miletus', region: 'Miletus, Ionia', modernSetting: 'Near Didim, Aydın Province, Turkey', coordinates: { lat: 37.5294, lng: 27.2775 } },
  { id: 'perge', name: 'Perge', region: 'Perge, Pamphylia', modernSetting: 'Near Antalya, Turkey', coordinates: { lat: 36.9649, lng: 30.8544 } },
  { id: 'thessalonica', name: 'Thessalonica', region: 'Thessalonica, Macedonia', modernSetting: 'Thessaloniki, Central Macedonia, Greece', coordinates: { lat: 40.6401, lng: 22.9444 } },
  { id: 'cappadocia', name: 'Cappadocia', region: 'Cappadocia', modernSetting: 'Göreme, Nevşehir Province, Turkey', coordinates: { lat: 38.6431, lng: 34.8287 } },
  { id: 'troas', name: 'Alexandria Troas', region: 'Alexandria Troas', modernSetting: 'Dalyan, Çanakkale Province, Turkey', coordinates: { lat: 39.7556, lng: 26.1600 } },
  // The following entries reuse the exact `modernLocation`/`ancientRegion` text already recorded on a
  // historical asset in `src/data/historicalAssets.ts` for a real, named place that asset's own data
  // identifies but does not yet carry a `relatedLocationIds` entry for (see that asset's own `id` for the
  // source record) -- same sourcing discipline as every entry above, just reached from the asset's text
  // directly rather than from an already-unresolved id.
  { id: 'hebron', name: 'Hebron', region: 'Judea', modernSetting: 'Hebron, West Bank', coordinates: { lat: 31.5293, lng: 35.0938 } },
  { id: 'caesarea', name: 'Caesarea Maritima', region: 'Roman Judea', modernSetting: 'Caesarea National Park, Israel', coordinates: { lat: 32.5011, lng: 34.8923 } },
  { id: 'samaria', name: 'Samaria (Sebastiyeh)', region: 'Samaria', modernSetting: 'Sebastia, West Bank', coordinates: { lat: 32.2767, lng: 35.1958 } },
  { id: 'bethany', name: 'Bethany', region: 'Judea', modernSetting: 'Al-Eizariya, West Bank', coordinates: { lat: 31.7700, lng: 35.2644 } },
  { id: 'pasargadae', name: 'Pasargadae', region: 'Persia (Pasargadae)', modernSetting: 'Fars Province, Iran (findspot: Pasargadae)', coordinates: { lat: 30.2000, lng: 53.1794 } },
  { id: 'dan', name: 'Dan', region: 'Israel (Dan)', modernSetting: 'Tel Dan, Israel', coordinates: { lat: 33.2486, lng: 35.6524 } },
  { id: 'byblos', name: 'Byblos', region: 'Phoenicia', modernSetting: 'Jbeil, Lebanon', coordinates: { lat: 34.1236, lng: 35.6519 } },
  { id: 'sidon', name: 'Sidon', region: 'Phoenicia (Sidon)', modernSetting: 'Sidon (Saida), Lebanon', coordinates: { lat: 33.5606, lng: 35.3758 } },
  { id: 'susa', name: 'Susa (Shushan)', region: 'Susa (Shushan), Persia', modernSetting: 'Shush, Khuzestan Province, Iran', coordinates: { lat: 32.1906, lng: 48.2578 } },
  { id: 'jacobs-well', name: "Jacob's Well", region: 'Samaria', modernSetting: 'Nablus area, West Bank', coordinates: { lat: 32.2095, lng: 35.2852 }, certainty: 'traditional' },
  { id: 'meroe', name: 'Meroë', region: 'Kingdom of Kush (biblical Cush)', modernSetting: 'Meroe, River Nile State, Sudan', coordinates: { lat: 16.9383, lng: 33.7492 } },
  // The following entries are genuinely new to this registry (docs/32 "Identify meaningful missing
  // biblical places"): real, independently verified places with clear narrative/historical significance,
  // not sourced from any single historical asset's own text. Coordinates were checked against public
  // reference sources (Wikipedia/Wikidata, GeoNames, UNESCO World Heritage listings) per this file's own
  // coordinate-sourcing rule above.
  { id: 'shiloh', name: 'Shiloh', region: 'Ephraim (hill country)', modernSetting: 'Tel Shiloh (Khirbet Seilun), West Bank', coordinates: { lat: 32.0556, lng: 35.2895 } },
  { id: 'shechem', name: 'Shechem', region: 'Samaria (Shechem)', modernSetting: 'Tell Balata, Nablus, West Bank', coordinates: { lat: 32.2136, lng: 35.2820 } },
  { id: 'beersheba', name: 'Beersheba', region: 'Negev (Judah)', modernSetting: "Tel Be'er Sheva, Israel", coordinates: { lat: 31.2448, lng: 34.8408 } },
  { id: 'megiddo', name: 'Megiddo', region: 'Jezreel Valley', modernSetting: 'Tel Megiddo, Israel', coordinates: { lat: 32.5853, lng: 35.1844 } },
  { id: 'hazor', name: 'Hazor', region: 'Upper Galilee', modernSetting: 'Tel Hazor, Israel', coordinates: { lat: 33.0167, lng: 35.5669 } },
  { id: 'caesarea-philippi', name: 'Caesarea Philippi', region: 'Iturea (foot of Mount Hermon)', modernSetting: 'Banias, Golan Heights', coordinates: { lat: 33.2486, lng: 35.6944 } },
  { id: 'mount-sinai', name: 'Mount Sinai', region: 'Sinai Peninsula', modernSetting: 'Jebel Musa, South Sinai Governorate, Egypt', coordinates: { lat: 28.5391, lng: 33.9750 }, certainty: 'disputed' },
  { id: 'mount-nebo', name: 'Mount Nebo', region: 'Moab (opposite Jericho)', modernSetting: 'Siyagha, Mount Nebo, Jordan', coordinates: { lat: 31.7667, lng: 35.7250 }, certainty: 'traditional' },
  { id: 'sepphoris', name: 'Sepphoris (Tzippori)', region: 'Galilee', modernSetting: 'Tzippori, Israel', coordinates: { lat: 32.7456, lng: 35.2786 } },
  { id: 'chorazin', name: 'Chorazin', region: 'Galilee (north of Capernaum)', modernSetting: 'Korazim National Park, Israel', coordinates: { lat: 32.9111, lng: 35.5628 } },
];

export interface GeoNode {
  id: string;
  name: string;
  region: string;
  modernSetting: string;
  kind: 'pack' | 'place';
  /** Absent only when the underlying `LOCATIONS` pack itself has no confidently-located site (`LocationPack.coordinates` is optional for exactly that reason) -- every current pack and place has one, but this is not assumed. */
  coordinates?: { lat: number; lng: number };
  certainty: GeoCertainty;
  /** Only present for `kind: 'pack'`. */
  pack?: LocationPack;
}

export const GEO_PLACES: Record<string, GeoNode> = {
  ...Object.fromEntries(
    Object.entries(LOCATIONS).map(([id, pack]) => [
      id,
      { id, name: pack.name, region: pack.region, modernSetting: pack.modernSetting, kind: 'pack' as const, pack, coordinates: pack.coordinates, certainty: PACK_CERTAINTY[id] ?? 'confirmed' },
    ])
  ),
  ...Object.fromEntries(EXTRA_PLACES.map((p) => [p.id, { ...p, kind: 'place' as const, certainty: p.certainty ?? 'confirmed' }])),
};

/** All places with a resolvable position, for the Interactive Bible Geography map (docs/32). */
export function allGeoNodes(): GeoNode[] {
  return Object.values(GEO_PLACES);
}

/** Resolves a historical asset's `relatedLocationIds` to a production-safe `GeoNode` by plain `GEO_PLACES`
 * id match. Never touches `devLocations.ts`. */
export function resolveGeo(ids: string[] | undefined): GeoNode | undefined {
  if (!ids || ids.length === 0) return undefined;
  for (const id of ids) if (GEO_PLACES[id]) return GEO_PLACES[id];
  return undefined;
}

/** Finds the node whose id is contained within an arbitrary identifier -- used when `geoId` is not a
 * `GEO_PLACES` id directly, for instance a dev-only reel pack's own id, which is what `InfoSheet`'s
 * `post.pack.id` is when that post comes from a dev location (e.g. `dev-capernaum-galilee` contains the
 * real `capernaum` id). This never reads `devLocations.ts` and never hardcodes a `dev-*` id literal here:
 * it only tests an already-dev-gated runtime string against this registry's own real ids, so nothing new
 * reaches a production bundle (see this file's header comment on why that distinction matters). A genuine
 * ancient/modern spelling difference between a dev pack's id and this registry's id for the same real place
 * (for instance "pergamum" vs this registry's "pergamon") is a real gap this cannot bridge, and is not
 * pretended away -- it just means that one dev pack's info sheet won't show this cross-link. */
function resolveGeoLoose(geoId: string): GeoNode | undefined {
  const lower = geoId.toLowerCase();
  return allGeoNodes().find((n) => n.id.length >= 3 && lower.includes(n.id.toLowerCase()));
}

/** Production-eligible Footprints of History assets whose `relatedLocationIds` resolve to this place.
 * `geoId` may be a `GEO_PLACES` id directly, or any id `resolveGeoLoose` would still find a match for. */
export function assetsForGeo(geoId: string): HistoricalAsset[] {
  const node = GEO_PLACES[geoId] ?? resolveGeoLoose(geoId);
  if (!node) return [];
  return HISTORICAL_ASSETS.filter((a) => isProductionEligible(a) && resolveGeo(a.relatedLocationIds)?.id === node.id);
}

/** Life in Bible Times topics connected to this place -- never a new, direct geo link on the topic itself,
 * only via a historical asset the topic already hand-links (`LifeTopic.relatedHistoricalAssetIds`) that also
 * resolves to this place, so the relationship is only ever as real as the asset/topic link already was
 * (per "use only relationships that are historically and geographically appropriate"). */
export function topicsForGeo(geoId: string): LifeTopic[] {
  const node = GEO_PLACES[geoId] ?? resolveGeoLoose(geoId);
  if (!node) return [];
  return LIFE_TOPICS.filter((t) => (t.relatedHistoricalAssetIds ?? []).some((aid) => {
    const asset = HISTORICAL_ASSETS.find((a) => a.id === aid);
    return asset && isProductionEligible(asset) && resolveGeo(asset.relatedLocationIds)?.id === node.id;
  }));
}

/** Journeys with a stop at this place -- only meaningful for `kind: 'pack'` places, since journey stops are
 * keyed by `LOCATIONS` ids (`src/pilgrimage/journeys.ts`'s own `locationId`), and only ones actually shown
 * in this build (`published: true`; see that file's own note on what `published` does and doesn't mean). */
export function journeysForGeo(geoId: string): JourneyDef[] {
  return JOURNEYS.filter((j) => j.published && j.stops.some((s) => s.locationId === geoId));
}

/** Honest coverage accounting for the tracker: every distinct `relatedLocationIds` reference actually used
 * on a historical asset today, split into what resolves through this registry and what still doesn't
 * (because it names a real place with no `GEO_PLACES` entry yet -- never because of a missing dev import,
 * which this module never makes in the first place). */
export function geoCoverage(): { total: number; resolved: string[]; unresolved: string[] } {
  const seen = new Set<string>();
  for (const a of HISTORICAL_ASSETS) for (const id of a.relatedLocationIds ?? []) seen.add(id);
  const resolved: string[] = [];
  const unresolved: string[] = [];
  for (const id of seen) (resolveGeo([id]) ? resolved : unresolved).push(id);
  return { total: seen.size, resolved, unresolved };
}

/** Every `GEO_PLACES` node that actually has a confidently-located position to plot (see `GeoNode.coordinates`
 * above) -- what the Interactive Bible Geography map (docs/32) actually renders a pin for. */
export function mappableGeoNodes(): (GeoNode & { coordinates: { lat: number; lng: number } })[] {
  return allGeoNodes().filter((n): n is GeoNode & { coordinates: { lat: number; lng: number } } => !!n.coordinates);
}
