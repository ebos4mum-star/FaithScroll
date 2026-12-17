import { youtubeWebCommand, youtubeWebFrame, youtubeWebMessage } from '../src/media/providers/youtube';
import { b64url, embedFrameUrl } from '../src/media/EmbedPlayer.web';
import { parseMediaUrl } from '../src/media/registry';

test('YouTube web frame: privacy-enhanced host, API enabled, origin set, no third-party script of ours', () => {
  const u = new URL(youtubeWebFrame('5t6EEYsx81E', { origin: 'https://site.example', muted: true, loop: true }));
  expect(u.origin).toBe('https://www.youtube-nocookie.com');
  expect(u.searchParams.get('enablejsapi')).toBe('1');
  expect(u.searchParams.get('origin')).toBe('https://site.example');
  expect(u.searchParams.get('loop')).toBe('1');
});
test('YouTube frame messages map to normalised events; junk is ignored', () => {
  expect(youtubeWebMessage('{"event":"onReady"}')).toEqual([{ type: 'ready' }]);
  expect(youtubeWebMessage('{"event":"infoDelivery","info":{"playerState":1,"muted":true}}')).toEqual([{ type: 'state', state: 'playing' }, { type: 'muted', muted: true }]);
  expect(youtubeWebMessage('{"event":"onError","info":150}')).toEqual([{ type: 'error', code: 'yt-150', unavailable: true }]);
  expect(youtubeWebMessage('not json')).toEqual([]);
  expect(JSON.parse(youtubeWebCommand('mute')).func).toBe('mute');
});
test('YouTube web frame info delivery also surfaces playback progress, where the frame reports it', () => {
  expect(youtubeWebMessage('{"event":"infoDelivery","info":{"currentTime":30,"duration":120}}')).toEqual([{ type: 'progress', fraction: 0.25 }]);
  expect(youtubeWebMessage('{"event":"infoDelivery","info":{"currentTime":30,"duration":0}}')).toEqual([]); // no duration yet: nothing invented
  expect(youtubeWebMessage('{"event":"infoDelivery","info":{"playerState":1}}')).toEqual([{ type: 'state', state: 'playing' }]); // unaffected when progress is absent
});
test('Facebook and Instagram go to the sandbox host WITHOUT allow-same-origin; YouTube and TikTok are direct cross-origin frames', () => {
  const ttd = embedFrameUrl(parseMediaUrl('https://www.tiktok.com/@scout2015/video/6718335390845095173')!, { origin: 'https://site.example', token: 'tok', muted: true, loop: true })!;
  expect(ttd.kind).toBe('direct'); expect(ttd.src).toMatch(/^https:\/\/www\.tiktok\.com\/player\/v1\/6718335390845095173\?/);
  const tt = parseMediaUrl('https://www.facebook.com/x/videos/123456789/')!;
  const f = embedFrameUrl(tt, { origin: 'https://site.example', token: 'tok', muted: true, loop: true })!;
  expect(f.kind).toBe('host');
  expect(f.src.startsWith('/embed/frame.html#')).toBe(true);
  expect(f.sandbox).not.toContain('allow-same-origin');
  const cfg = JSON.parse(Buffer.from(f.src.split('#')[1], 'base64url').toString());
  expect(cfg.o).toBe('https://site.example'); expect(cfg.t).toBe('tok'); expect(cfg.h).toContain('<script');
  const yt = embedFrameUrl(parseMediaUrl('https://www.youtube.com/watch?v=5t6EEYsx81E')!, { origin: 'https://site.example', token: 't', muted: true, loop: false })!;
  expect(yt.kind).toBe('direct');
});
test('b64url is url-safe and round-trips unicode', () => {
  const t = 'héllo ✝ ?>~'; const e = b64url(t);
  expect(e).not.toMatch(/[+/=]/);
  expect(Buffer.from(e, 'base64url').toString()).toBe(t);
});

import { tiktokWebMessage, tiktokCommand } from '../src/media/providers/tiktok';
import { tiktok } from '../src/media/providers/tiktok';
test('TikTok player messages map to normalized events; foreign messages are ignored', () => {
  expect(tiktok.parseMessage(tiktokWebMessage({ 'x-tiktok-player': true, type: 'onPlayerReady' })!)).toEqual({ type: 'ready' });
  expect(tiktok.parseMessage(tiktokWebMessage(JSON.stringify({ 'x-tiktok-player': true, type: 'onStateChange', value: 1 }))!)).toEqual({ type: 'state', state: 'playing' });
  expect(tiktokWebMessage({ hello: 1 })).toBeNull();
  expect(tiktokWebMessage('nope')).toBeNull();
  expect(tiktokCommand('unmute')).toMatchObject({ type: 'unMute' });
});
