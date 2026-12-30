import type { HistoricalAsset } from '../types';

/**
 * Footprints of History rights/safety layer (docs/32 Phase 1, "Historical asset safety").
 *
 * This is deliberately a thin, pure layer on top of the already-sourced `HistoricalAsset` records --
 * it does not re-decide whether an asset is rights-cleared (that happened once, per asset, at sourcing
 * time, and is recorded in `license`/`attribution`/`licenseVerifiedOn`). What it adds is: (a) a canonical
 * license URL to show alongside the attribution text, since a license name alone is not a full attribution
 * (CC BY/BY-SA require a link to the license when reasonably possible), and (b) a single, named
 * production-eligibility gate, so "this license string looks approved" is never silently treated as
 * "safe to show to every user" without going through one place that could, in the future, flag a specific
 * asset as needing exclusion (e.g. if new evidence ever surfaced that a "No Known Restrictions" record was
 * wrong) -- without having to touch the 60+ sourced records themselves.
 */

/** Per-asset override: set an id here (with a reason) to pull a specific asset out of the production-eligible
 *  collection without deleting its record -- e.g. if a rights statement is later found to be mistaken.
 *  Empty today: every currently-sourced asset was individually rights-checked against its own institution's
 *  stated terms at sourcing time (see historicalAssets.ts's own header comment), not assumed from the
 *  institution's general reputation, and nothing has since cast doubt on any of those checks. */
export const EXCLUDED_FROM_PRODUCTION: Record<string, string> = {};

/** True unless an asset has been explicitly pulled via `EXCLUDED_FROM_PRODUCTION` above. This is the one
 * function the Footprints UI calls before ever rendering an asset -- never render a HistoricalAsset without
 * passing it through this first. */
export function isProductionEligible(asset: HistoricalAsset): boolean {
  return !(asset.id in EXCLUDED_FROM_PRODUCTION);
}

/** Canonical license URL, derived purely from the license string (never stored per-record, so there is one
 * place to fix if Creative Commons ever changes a URL). CC0 has its own real Creative Commons URL. Plain
 * "Public Domain" and the Library of Congress's "No Known Restrictions" are not Creative Commons statements
 * at all, so there is no CC URL for either -- their institutional rights statement is instead the
 * `collectionUrl` already on the asset, so this returns undefined for those and the UI falls back to that. */
export function licenseUrl(license: HistoricalAsset['license']): string | undefined {
  switch (license) {
    case 'CC0': return 'https://creativecommons.org/publicdomain/zero/1.0/';
    case 'CC BY 4.0': return 'https://creativecommons.org/licenses/by/4.0/';
    case 'CC BY 3.0': return 'https://creativecommons.org/licenses/by/3.0/';
    case 'CC BY 2.0': return 'https://creativecommons.org/licenses/by/2.0/';
    case 'CC BY-SA 4.0': return 'https://creativecommons.org/licenses/by-sa/4.0/';
    case 'CC BY-SA 3.0': return 'https://creativecommons.org/licenses/by-sa/3.0/';
    case 'CC BY-SA 2.0': return 'https://creativecommons.org/licenses/by-sa/2.0/';
    case 'Public Domain':
    case 'No Known Restrictions':
      return undefined;
  }
}

/** Whether the license requires crediting the creator (every license here except CC0/PD/No Known Restrictions
 * is a Creative Commons "BY" license, so this is currently equivalent to "is not CC0/PD/No Known Restrictions",
 * but is named for what it means, not how it is computed, so a future license value cannot be miscategorized
 * by accident. */
export function requiresAttribution(license: HistoricalAsset['license']): boolean {
  return license !== 'CC0' && license !== 'Public Domain' && license !== 'No Known Restrictions';
}

/** Whether a derivative (e.g. a resized/optimized copy) would have to be shared under the same license --
 * true only for the ShareAlike family. Relevant once `optimizedAssetPath` processing exists (docs/32): a
 * CC BY-SA asset's optimized copy must itself stay CC BY-SA, credited the same way. */
export function isShareAlike(license: HistoricalAsset['license']): boolean {
  return license === 'CC BY-SA 4.0' || license === 'CC BY-SA 3.0' || license === 'CC BY-SA 2.0';
}

/** One line combining the required attribution text with a license link, for display under an image.
 * For CC0/PD/No Known Restrictions (no attribution legally required), this returns the plain attribution
 * text if the record still carries one (often naming the institution, which is good practice even when not
 * required), with no license link -- the institution's own `collectionUrl` is the right link for those. */
export function attributionLine(asset: HistoricalAsset): { text: string; href: string } {
  const href = licenseUrl(asset.license) ?? asset.collectionUrl;
  const text = asset.attribution || `${asset.institution} (${asset.license})`;
  return { text, href };
}
