import type { CoverImage, LocationPack } from '../types';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** What is missing before a cover image may be shown. Empty list = fully authorized. */
export function coverImageGaps(c: Partial<CoverImage> | undefined): string[] {
  if (!c) return [];
  const gaps: string[] = [];
  if (!c.url || !/^https:\/\/[^\s]+$/i.test(c.url)) gaps.push('image URL must be an https link');
  if (!c.alt?.trim()) gaps.push('alt text (what the picture shows)');
  if (!c.credit?.trim()) gaps.push('credit line');
  if (!c.licence?.trim()) gaps.push('licence or permission');
  if (c.sourceUrl && !/^https:\/\/[^\s]+$/i.test(c.sourceUrl)) gaps.push('source link must be https');
  if (c.rightsConfirmed !== true) gaps.push('rights confirmed by a person');
  if (!c.confirmedBy?.trim()) gaps.push('name of the person who confirmed the rights');
  if (!c.confirmedOn || !DATE.test(c.confirmedOn)) gaps.push('date rights were confirmed (YYYY-MM-DD)');
  return gaps;
}

/** The cover image to display for a pack, or null (original art) unless it is completely authorized. */
export function usableCoverImage(pack: Pick<LocationPack, 'coverImage'> | undefined): CoverImage | null {
  const c = pack?.coverImage;
  return c && coverImageGaps(c).length === 0 ? c : null;
}
