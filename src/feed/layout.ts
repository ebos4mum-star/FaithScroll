/**
 * Immersive Reels-style page layout (FaithScroll Home redesign).
 *
 * The media box is sized to the POST'S OWN aspect ratio (see each provider adapter's `aspectRatio`) and fit as
 * large as possible within the full page, edge to edge, rather than forced into a fixed full-width box regardless
 * of shape — this is the video-as-background requirement: it is the backdrop, not a rectangle inside the page.
 * All chrome (top bar, right rail, bottom info, the four distinctive actions) floats on top of it in PostPage.tsx;
 * this module only answers "how big, and where, is the video."
 */
export const MIN_PLAYER_SIDE = 200; // YouTube's documented minimum viewport

export interface PageLayout {
  mediaW: number;
  mediaH: number;
  mediaX: number;
  mediaY: number;
}

/** Fits aspectRatio (w/h) into (pageW, pageH) as large as possible without cropping or distorting it, centering
 *  on whichever axis has leftover room. On most modern phones a vertical 9:16 post reaches the full width with
 *  only a sliver of leftover height (phones are taller than 16:9); a horizontal 16:9 post reaches the full width
 *  with real leftover height above/below. Neither is ever stretched to fill a mismatched box. */
export function pageLayout(pageW: number, pageH: number, aspectRatio: number): PageLayout {
  let mediaW = pageW;
  let mediaH = mediaW / aspectRatio;
  if (mediaH > pageH) { mediaH = pageH; mediaW = mediaH * aspectRatio; }
  return { mediaW, mediaH, mediaX: (pageW - mediaW) / 2, mediaY: (pageH - mediaH) / 2 };
}

/**
 * Fills the ENTIRE page, cropping the lesser axis instead of leaving it empty (Immersive Reel Video Standard,
 * Home presentation §1: "eligible vertical footage must occupy the entire available Reel viewport"). Only ever
 * used for footage `src/media/classification.ts` `isFullViewportEligible` approves — FaithScroll's own original
 * or authorized-adapted vertical Reels, never a third-party embed, which keeps `pageLayout` (contain) above so
 * its own, provider-mandated controls and aspect are never cropped or stretched.
 */
export function pageLayoutCover(pageW: number, pageH: number, aspectRatio: number): PageLayout {
  let mediaH = pageH;
  let mediaW = mediaH * aspectRatio;
  if (mediaW < pageW) { mediaW = pageW; mediaH = mediaW / aspectRatio; }
  return { mediaW, mediaH, mediaX: (pageW - mediaW) / 2, mediaY: (pageH - mediaH) / 2 };
}
