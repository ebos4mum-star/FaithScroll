import { initialPlayerState, isRevealed, playerReducer as r } from '../src/media/playerState';
import { mountedIndices, shouldMount } from '../src/media/windowing';

describe('player state machine', () => {
  const start = r(initialPlayerState(true), { type: 'LOAD' });
  it('idle -> loading -> ready -> playing -> buffering -> paused', () => {
    let s = start;
    expect(s.status).toBe('loading');
    s = r(s, { type: 'EVENT', event: { type: 'ready' } });
    expect(s.status).toBe('ready');
    s = r(s, { type: 'EVENT', event: { type: 'state', state: 'playing' } });
    s = r(s, { type: 'EVENT', event: { type: 'state', state: 'buffering' } });
    expect(s.status).toBe('buffering');
    s = r(s, { type: 'EVENT', event: { type: 'state', state: 'paused' } });
    expect(s.status).toBe('paused');
  });
  it('timeout only fails a player that never became ready', () => {
    expect(r(start, { type: 'TIMEOUT' }).status).toBe('error');
    const playing = r(start, { type: 'EVENT', event: { type: 'state', state: 'playing' } });
    expect(r(playing, { type: 'TIMEOUT' }).status).toBe('playing');
  });
  it('late ready does not regress a playing player', () => {
    const playing = r(start, { type: 'EVENT', event: { type: 'state', state: 'playing' } });
    expect(r(playing, { type: 'EVENT', event: { type: 'ready' } }).status).toBe('playing');
  });
  it('unavailable vs recoverable errors', () => {
    expect(r(start, { type: 'EVENT', event: { type: 'error', code: 'yt-100', unavailable: true } }).status).toBe('unavailable');
    expect(r(start, { type: 'EVENT', event: { type: 'error', code: 'yt-5', unavailable: false } }).status).toBe('error');
  });
  it('LOAD clears a previous error (retry)', () => {
    const err = r(start, { type: 'TIMEOUT' });
    const again = r(err, { type: 'LOAD' });
    expect(again.status).toBe('loading');
    expect(again.errorCode).toBeUndefined();
  });
  it('tracks mute and carousel index', () => {
    let s = r(start, { type: 'EVENT', event: { type: 'muted', muted: false } });
    expect(s.muted).toBe(false);
    s = r(s, { type: 'EVENT', event: { type: 'imageIndex', index: 4 } });
    expect(s.imageIndex).toBe(4);
  });
  it('a progress event leaves player status untouched (EmbedPlayer forwards it directly to the caller)', () => {
    const playing = r(start, { type: 'EVENT', event: { type: 'state', state: 'playing' } });
    expect(r(playing, { type: 'EVENT', event: { type: 'progress', fraction: 0.5 } })).toEqual(playing);
  });
  it('reveals provider UI only after load', () => {
    expect(['idle', 'loading', 'error', 'unavailable'].some((x) => isRevealed(x as never))).toBe(false);
    expect(isRevealed('playing')).toBe(true);
  });
});

describe('player windowing (memory policy)', () => {
  it('mounts only the active page by default', () => {
    expect(mountedIndices(13, 4)).toEqual([4]);
    expect(shouldMount(5, 4)).toBe(false);
  });
  it('honours preload configuration and bounds', () => {
    expect(mountedIndices(13, 0, { preloadAhead: 1, preloadBehind: 1 })).toEqual([0, 1]);
    expect(mountedIndices(13, 12, { preloadAhead: 1, preloadBehind: 1 })).toEqual([11, 12]);
    expect(mountedIndices(13, -1)).toEqual([]);
  });
});
