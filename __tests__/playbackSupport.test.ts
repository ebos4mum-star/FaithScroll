import { playbackSupport, preconnectHosts } from '../src/media/support';
import { parseMediaUrl } from '../src/media/registry';
import { DEV_LOCATION_POSTS } from '../src/data/posts';
import { mountedIndices, DEFAULT_WINDOW } from '../src/media/windowing';
import { initialPlayerState, playerReducer } from '../src/media/playerState';

const m = (u: string) => parseMediaUrl(u)!;
describe('what the app can honestly do per platform', () => {
  it('YouTube and TikTok: autoplay, pause and mute are controllable', () => {
    for (const u of ['https://www.youtube.com/shorts/2hyRFNAJ2js', 'https://www.tiktok.com/@a/video/7494510998678670598']) {
      const s = playbackSupport(m(u));
      expect(s).toMatchObject({ autoplay: true, remotePause: true, remoteMute: true, note: null });
    }
  });
  it('Facebook and Instagram: no autoplay, pause or mute API, so the UI says so instead of offering dead controls', () => {
    for (const u of ['https://www.facebook.com/x/videos/123456789/', 'https://www.instagram.com/reel/Cabc123xyz/']) {
      const s = playbackSupport(m(u));
      expect(s).toMatchObject({ autoplay: false, remotePause: false, remoteMute: false });
      expect(s.note).toMatch(/press play/i);
    }
  });
  it('every dev video has a defined support level', () => { for (const p of DEV_LOCATION_POSTS) expect(typeof playbackSupport(p.media).autoplay).toBe('boolean'); });
  it('preconnect hints exist for every provider', () => { for (const p of DEV_LOCATION_POSTS) expect(preconnectHosts(p.media).length).toBeGreaterThan(0); });
});
describe('one live player at a time (no overlapping audio)', () => {
  it('only the active page is mounted by default, wherever the viewer is', () => {
    for (const a of [0, 3, 9]) expect(mountedIndices(10, a, DEFAULT_WINDOW)).toEqual([a]);
  });
  it('an unavailable video is a terminal, explained state; a late timeout never overrides real progress', () => {
    let s = playerReducer(initialPlayerState(true), { type: 'LOAD' });
    s = playerReducer(s, { type: 'EVENT', event: { type: 'error', code: 'video_removed', unavailable: true, message: 'gone' } });
    expect(s.status).toBe('unavailable');
    let t = playerReducer(initialPlayerState(true), { type: 'LOAD' });
    t = playerReducer(t, { type: 'EVENT', event: { type: 'state', state: 'playing' } });
    expect(playerReducer(t, { type: 'TIMEOUT' }).status).toBe('playing');
  });
});
