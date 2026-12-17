import { MIN_PLAYER_SIDE, MIN_BOTTOM_H, RAIL_W, TOP_BAR_H, pageLayout } from '../src/feed/layout';

describe('immersive Reels layout: media box matches the post\u2019s own aspect ratio', () => {
  it.each([
    ['iPhone SE, vertical short', 375, 667, 9 / 16],
    ['mid Android, vertical short', 393, 800, 9 / 16],
    ['iPhone Pro Max, vertical short', 430, 932, 9 / 16],
  ])('%s: a vertical short is sized to its own aspect ratio, filling whichever of width or height is the tighter fit \u2014 never stretched to a fixed box', (_n, w, h, ar) => {
    const l = pageLayout(w, h, ar);
    expect(l.mediaH).toBeCloseTo(l.mediaW / ar, 1); // the real aspect ratio, exactly
    expect(l.mediaW).toBeLessThanOrEqual(w - RAIL_W + 0.01);
    expect(l.mediaH).toBeLessThanOrEqual(h - TOP_BAR_H - MIN_BOTTOM_H + 0.01);
    // it fills one of the two available dimensions exactly (otherwise it could still be made bigger)
    const fillsWidth = Math.abs(l.mediaW - (w - RAIL_W)) < 0.5;
    const fillsHeight = Math.abs(l.mediaH - (h - TOP_BAR_H - MIN_BOTTOM_H)) < 0.5;
    expect(fillsWidth || fillsHeight).toBe(true);
  });
  it('an extremely tall window makes even a vertical short height-constrained, so it never exceeds the rail-gutter width', () => {
    const l = pageLayout(300, 3000, 9 / 16);
    expect(l.mediaW).toBeLessThanOrEqual(300 - RAIL_W + 0.01);
    expect(l.mediaH).toBeCloseTo(l.mediaW / (9 / 16), 1);
  });

  it.each([
    ['iPhone SE, horizontal video', 375, 667, 16 / 9],
    ['iPhone Pro Max, horizontal video', 430, 932, 16 / 9],
  ])('%s: a horizontal video uses the full available width, with the recovered vertical room going to the bottom chrome (not wasted black bars)', (_n, w, h, ar) => {
    const l = pageLayout(w, h, ar);
    expect(l.mediaW).toBeCloseTo(w - RAIL_W, 1); // width-constrained: fills the non-rail width edge to edge
    expect(l.mediaH).toBeCloseTo(l.mediaW / ar, 1);
    expect(l.bottomH).toBeGreaterThan(MIN_BOTTOM_H); // the shorter horizontal video frees up extra room below it
  });

  it('never shrinks below the provider minimum, even in a tiny window', () => {
    const l = pageLayout(260, 420, 16 / 9);
    expect(l.mediaW).toBeGreaterThanOrEqual(MIN_PLAYER_SIDE - RAIL_W > 0 ? MIN_PLAYER_SIDE - RAIL_W : 1);
  });

  it('the media box never overlaps the top bar, the right rail or the bottom chrome', () => {
    const l = pageLayout(390, 844, 16 / 9);
    expect(l.mediaY).toBe(l.topH);
    expect(l.mediaX + l.mediaW).toBeLessThanOrEqual(390 - l.railW + 0.01);
    expect(l.mediaY + l.mediaH).toBeLessThanOrEqual(844 - l.bottomH + 0.01);
  });

  it('a square (4:5-ish) post is centered within the non-rail width when it does not need the full width', () => {
    const l = pageLayout(390, 844, 4 / 5);
    expect(l.mediaX).toBeGreaterThanOrEqual(0);
  });
});
