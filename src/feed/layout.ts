/**
 * Page layout: the provider player fills everything above a compact native action bar.
 * Nothing is drawn over the player (YouTube forbids overlays; we apply the rule to every provider).
 * The same rectangle is used for videos, single images and slideshows so the experience is consistent;
 * each provider letterboxes or scrolls its own content inside it.
 */
export const ACTION_BAR_HEIGHT = 152;
/** Extra bar height reserved on pages that show the honest platform note (Facebook, Instagram): up to four lines of caption text. */
export const NOTE_HEIGHT = 64;
export const MIN_PLAYER_SIDE = 200; // YouTube's documented minimum viewport

export interface PageLayout {
  mediaW: number;
  mediaH: number;
  /** Fraction of the page height given to media. */
  mediaShare: number;
}

export function pageLayout(width: number, height: number, bar = ACTION_BAR_HEIGHT): PageLayout {
  const mediaH = Math.max(MIN_PLAYER_SIDE, height - bar);
  const mediaW = Math.max(MIN_PLAYER_SIDE, width);
  return { mediaW, mediaH, mediaShare: Math.min(1, mediaH / Math.max(1, height)) };
}
