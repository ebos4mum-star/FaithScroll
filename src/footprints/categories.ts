import type { HistoricalAsset } from '../types';
import type { IconName } from '../ui/Icon';

export type FootprintsCategory = HistoricalAsset['category'];

/** Display order, label and icon for each category this collection actually uses. Deliberately not the
 * plan's 5 named buckets alone (photograph, artifact, manuscript+inscription, map, archaeological-photograph)
 * -- architecture, coin and pottery are real categories already present in the data and need a home in
 * the UI too, rather than being silently folded into "artifact" and losing their own identity. */
export const CATEGORY_ORDER: FootprintsCategory[] = [
  'photograph', 'archaeological-photograph', 'artifact', 'architecture', 'manuscript', 'inscription', 'map', 'coin', 'pottery',
];

export const CATEGORY_LABEL: Record<FootprintsCategory, string> = {
  photograph: 'Historical photographs',
  'archaeological-photograph': 'Archaeological photographs',
  artifact: 'Ancient artifacts',
  architecture: 'Architecture',
  manuscript: 'Manuscripts',
  inscription: 'Inscriptions',
  map: 'Historical maps',
  coin: 'Coins',
  pottery: 'Pottery',
};

export const CATEGORY_ICON: Record<FootprintsCategory, IconName> = {
  photograph: 'history',
  'archaeological-photograph': 'mountain',
  artifact: 'sparkle',
  architecture: 'heritage',
  manuscript: 'scripture',
  inscription: 'scripture',
  map: 'pin',
  coin: 'coins',
  pottery: 'sparkle',
};

export function countByCategory(assets: HistoricalAsset[]): Record<FootprintsCategory, number> {
  const out = Object.fromEntries(CATEGORY_ORDER.map((c) => [c, 0])) as Record<FootprintsCategory, number>;
  for (const a of assets) out[a.category] = (out[a.category] ?? 0) + 1;
  return out;
}

/** Groups assets by `ancientRegion` for geographical browsing, dropping undefined regions into their own
 * bucket rather than hiding them. Order: most-populated region first, ties broken alphabetically, so the
 * grid is stable across renders without depending on array insertion order. */
export function byRegion(assets: HistoricalAsset[]): { region: string; assets: HistoricalAsset[] }[] {
  const map = new Map<string, HistoricalAsset[]>();
  for (const a of assets) {
    const key = a.ancientRegion ?? 'Unspecified region';
    const list = map.get(key) ?? [];
    list.push(a);
    map.set(key, list);
  }
  return [...map.entries()]
    .map(([region, list]) => ({ region, assets: list }))
    .sort((a, b) => b.assets.length - a.assets.length || a.region.localeCompare(b.region));
}
