/**
 * Immersive Reels-style page layout (FaithScroll Home redesign).
 *
 * The media box is sized to the POST'S OWN aspect ratio (see each provider adapter's `aspectRatio`), fit as large
 * as possible within the space left by a fixed top bar, a fixed right-hand action rail and a minimum bottom strip
 * — rather than forced into a fixed full-width box regardless of shape. This is what actually removes the
 * "excessive black space": a provider's own player only pillarboxes/letterboxes when ITS box doesn't match the
 * video's real shape, so matching the box to the real shape removes that internal letterboxing for every
 * provider, vertical shorts and horizontal videos alike.
 *
 * Every provider currently integrated (YouTube, TikTok, Instagram, Facebook) declares `noOverlay: true`
 * (see src/types.ts ProviderAdapter, each file in src/media/providers/) — their terms forbid drawing anything in
 * front of the player. The chrome below (top bar, right rail, bottom info + the four distinctive actions) is
 * therefore laid out in the space AROUND the media box, never on top of it, for every provider alike; it only
 * reads as "overlaid Reels chrome" because it shares the same near-black background and gradient scrims as the
 * video itself, not because any pixel of it sits in front of the player.
 */
export const MIN_PLAYER_SIDE = 200; // YouTube's documented minimum viewport
export const TOP_BAR_H = 44;
export const RAIL_W = 56;
export const MIN_BOTTOM_H = 112;

export interface PageLayout {
  mediaW: number;
  mediaH: number;
  /** Where the media box sits within the page (never overlapped by chrome). */
  mediaX: number;
  mediaY: number;
  /** Chrome regions, all outside the media box. */
  topH: number;
  railW: number;
  bottomH: number;
}

export function pageLayout(pageW: number, pageH: number, aspectRatio: number, topH = TOP_BAR_H, railW = RAIL_W, minBottomH = MIN_BOTTOM_H): PageLayout {
  const availW = Math.max(MIN_PLAYER_SIDE, pageW - railW);
  const availH = Math.max(MIN_PLAYER_SIDE, pageH - topH - minBottomH);
  let mediaW = availW;
  let mediaH = mediaW / aspectRatio;
  if (mediaH > availH) { mediaH = availH; mediaW = mediaH * aspectRatio; } // height-constrained: a tall vertical short
  const bottomH = Math.max(minBottomH, pageH - topH - mediaH);
  const mediaX = Math.max(0, (availW - mediaW) / 2); // centered in the non-rail width when width-constraining left it narrower
  return { mediaW, mediaH, mediaX, mediaY: topH, topH, railW, bottomH };
}
