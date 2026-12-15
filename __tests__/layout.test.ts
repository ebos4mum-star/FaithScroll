import { ACTION_BAR_HEIGHT, MIN_PLAYER_SIDE, pageLayout } from '../src/feed/layout';

describe('media area is maximised', () => {
  it.each([
    ['iPhone SE', 375, 667 - 44],
    ['mid Android', 393, 800 - 44 - 24],
    ['iPhone Pro Max', 430, 932 - 44 - 59],
    ['small Android', 360, 640 - 44 - 24],
  ])('%s gives most of the page to media', (_n, w, h) => {
    const l = pageLayout(w, h);
    expect(l.mediaW).toBe(w); // edge to edge
    expect(l.mediaH).toBe(h - ACTION_BAR_HEIGHT);
    expect(l.mediaShare).toBeGreaterThan(0.68);
    expect(l.mediaH).toBeGreaterThanOrEqual(MIN_PLAYER_SIDE);
  });
  it('never shrinks below the provider minimum, even in landscape or tiny windows', () => {
    const l = pageLayout(150, 300);
    expect(l.mediaW).toBeGreaterThanOrEqual(MIN_PLAYER_SIDE);
    expect(l.mediaH).toBeGreaterThanOrEqual(MIN_PLAYER_SIDE);
  });
});
