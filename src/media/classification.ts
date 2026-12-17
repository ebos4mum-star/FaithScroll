import type { MediaRef, Post, VideoClassification, VideoClassificationMeta, VideoOrientation } from '../types';

/**
 * Vertical-only video standard. A regular landscape YouTube video, a regular (non-Reel) Facebook video, and a
 * non-Reel Instagram post are no longer accepted anywhere in the app: only genuinely vertical formats are —
 * YouTube Shorts, TikTok (the platform itself is vertical-only), Instagram Reels, Facebook Reels, and FaithScroll's
 * own authorized native video or photo slideshow. This is a content-eligibility rule (can this exist in the app at
 * all), separate from `isFullViewportEligible` (how an eligible post is laid out once it does).
 */
export function isVerticalEligible(media: Pick<MediaRef, 'provider' | 'format'>): boolean {
  switch (media.provider) {
    case 'youtube': return media.format === 'short';
    case 'tiktok': return true;
    case 'instagram': return media.format === 'reel';
    case 'facebook': return media.format === 'reel';
    case 'authorized': return true;
    default: return false;
  }
}

/**
 * Immersive Reel Video Standard. A post's `videoClassification` is optional (older/undated posts never set it),
 * so every decision that depends on it goes through `classificationOf`, which derives a conservative default
 * instead of requiring a bulk migration: a bare `authorized` post (today, always a vertical photo slideshow) is
 * treated as an `original-vertical-reel`; every embed provider defaults to `embedded-third-party`, since that is
 * the one classification this app can prove true from `media.provider` alone without editorial input.
 */
export function classificationOf(post: Post): VideoClassificationMeta {
  if (post.videoClassification) return post.videoClassification;
  const fallbackClassification: VideoClassification = post.media.provider === 'authorized' ? 'original-vertical-reel' : 'embedded-third-party';
  const fallbackOrientation: VideoOrientation = post.media.provider === 'authorized' ? 'vertical' : 'landscape';
  return {
    classification: fallbackClassification,
    orientation: fallbackOrientation,
    dimensions: fallbackOrientation === 'vertical' ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 },
    rights: { source: post.sourcePlatform, rightsHolder: post.creator.name, licence: 'unspecified', attribution: post.creator.name, permittedTransformations: [], confirmedBy: 'unspecified', confirmedOn: '1970-01-01' },
  };
}

/**
 * True only for footage this app is entitled to present edge to edge, filling the whole Reel viewport (Home
 * presentation §1): FaithScroll's own original or authorized-adapted vertical Reels. An `embedded-third-party`
 * video is NEVER eligible, regardless of its reported orientation — that player's own embedding terms govern its
 * presentation (src/feed/layout.ts `pageLayout`), and this app never crops or stretches it to fill the screen.
 * Supplementary documentary/talking-head footage is also never eligible: it is landscape, supplementary content,
 * not primary-feed Reel material (Home presentation / Video classification §2).
 */
export function isFullViewportEligible(post: Post): boolean {
  const meta = classificationOf(post);
  return (meta.classification === 'original-vertical-reel' || meta.classification === 'authorized-vertical-adaptation') && meta.orientation === 'vertical';
}

/** True for content that belongs primarily in Heritage/study lessons, not the primary Reel feed (Video classification §2). */
export function isSupplementary(post: Post): boolean {
  const c = classificationOf(post).classification;
  return c === 'supplementary-documentary' || c === 'talking-head-educational';
}
