import type { LocationPack, MediaReview, PackReview, Post, ReviewSignoff } from '../types';

/**
 * Human-review gate (audit CT-01). These helpers only READ attestations that a named person recorded in the content files.
 * Nothing here, and nothing else in the app, can set them: no code path marks content as reviewed.
 */
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const okSignoff = (s?: ReviewSignoff) => !!s && s.by?.trim().length >= 3 && DATE.test(s.on ?? '');

export const PACK_REVIEW_KINDS: [keyof PackReview, string][] = [['biblical', 'Biblical accuracy'], ['historical', 'Historical / archaeological accuracy'], ['theological', 'Theological review']];

export function packReviewGaps(pack: Pick<LocationPack, 'review'>): string[] {
  return PACK_REVIEW_KINDS.filter(([k]) => !okSignoff(pack.review?.[k])).map(([, label]) => `${label} sign-off (reviewer name and YYYY-MM-DD date)`);
}
export function mediaReviewGaps(m?: MediaReview): string[] {
  const gaps: string[] = [];
  if (!m || m.watchedBy?.trim().length < 3 || !DATE.test(m.watchedOn ?? '')) gaps.push('a named reviewer who watched the actual media (name and date)');
  if (!m?.attributionConfirmed) gaps.push('creator attribution confirmed');
  if (!m?.embeddingRightsConfirmed) gaps.push('embedding rights confirmed');
  return gaps;
}
export const postReviewGaps = (p: Pick<Post, 'pack' | 'mediaReview'>) => [...packReviewGaps(p.pack), ...mediaReviewGaps(p.mediaReview)];
export const isPackReviewed = (pack: Pick<LocationPack, 'review'>) => packReviewGaps(pack).length === 0;
export const isPostReviewed = (p: Pick<Post, 'pack' | 'mediaReview'>) => postReviewGaps(p).length === 0;
