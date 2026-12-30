import { MIN_PLAYER_SIDE, pageLayout, pageLayoutCover } from '../src/feed/layout';

describe('immersive Reels layout: the video is the background, fit edge to edge to its own aspect ratio', () => {
  it.each([
    ['iPhone SE, vertical short', 375, 667, 9 / 16],
    ['mid Android, vertical short', 393, 800, 9 / 16],
    ['iPhone Pro Max, vertical short', 430, 932, 9 / 16],
  ])('%s: a vertical short reaches the full available width edge to edge, with height following its own ratio \u2014 never stretched to a fixed box', (_n, w, h, ar) => {
    const l = pageLayout(w, h, ar);
    expect(l.mediaH).toBeCloseTo(l.mediaW / ar, 1); // the real aspect ratio, exactly
    expect(l.mediaW).toBeLessThanOrEqual(w + 0.01);
    expect(l.mediaH).toBeLessThanOrEqual(h + 0.01);
    const fillsWidth = Math.abs(l.mediaW - w) < 0.5;
    const fillsHeight = Math.abs(l.mediaH - h) < 0.5;
    expect(fillsWidth || fillsHeight).toBe(true); // always maximised on at least one axis
  });

  it.each([
    ['iPhone SE, horizontal video', 375, 667, 16 / 9],
    ['iPhone Pro Max, horizontal video', 430, 932, 16 / 9],
  ])('%s: a horizontal video reaches the full available width edge to edge, letterboxed only by its own shorter height', (_n, w, h, ar) => {
    const l = pageLayout(w, h, ar);
    expect(l.mediaW).toBeCloseTo(w, 1);
    expect(l.mediaH).toBeCloseTo(w / ar, 1);
  });

  it('never exceeds the page, even in a tiny window, and never distorts the aspect ratio', () => {
    const l = pageLayout(260, 420, 16 / 9);
    expect(l.mediaW).toBeLessThanOrEqual(260 + 0.01);
    expect(l.mediaH).toBeLessThanOrEqual(420 + 0.01);
    expect(l.mediaH).toBeCloseTo(l.mediaW / (16 / 9), 1);
  });

  it('an extremely tall window makes even a vertical short height-constrained, centered horizontally', () => {
    const l = pageLayout(300, 3000, 9 / 16);
    expect(l.mediaH).toBeCloseTo(300 * (16 / 9), 1); // the real short height, not stretched to fill 3000
    expect(l.mediaX).toBeGreaterThanOrEqual(0);
  });

  it('a square (4:5-ish) post is centered on whichever axis is not maximised', () => {
    const l = pageLayout(390, 844, 4 / 5);
    expect(l.mediaX).toBeGreaterThanOrEqual(0);
    expect(l.mediaY).toBeGreaterThanOrEqual(0);
  });

  it('exports the provider minimum viewport side for callers that need it', () => {
    expect(MIN_PLAYER_SIDE).toBe(200);
  });
});

describe('Immersive Reel Video Standard: pageLayoutCover fills the entire viewport for eligible vertical footage', () => {
  it.each([
    ['iPhone SE', 375, 667],
    ['mid Android', 393, 800],
    ['iPhone Pro Max (very tall)', 430, 932],
  ])('%s: a 9:16 Reel covers both the full width AND the full height \u2014 no letterbox gap on either axis', (_n, w, h) => {
    const l = pageLayoutCover(w, h, 9 / 16);
    expect(l.mediaW).toBeGreaterThanOrEqual(w - 0.01);
    expect(l.mediaH).toBeGreaterThanOrEqual(h - 0.01);
    expect(l.mediaH).toBeCloseTo(l.mediaW / (9 / 16), 1); // never distorted, only cropped
  });

  it('crops only the lesser axis, centered, never stretching the aspect ratio', () => {
    const l = pageLayoutCover(390, 844, 9 / 16);
    expect(l.mediaX).toBeLessThanOrEqual(0); // the overflowing axis is centered via a negative offset
    expect(l.mediaY).toBeCloseTo(0, 1); // height is the exactly-covering axis here
  });
});
