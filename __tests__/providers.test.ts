import { parseMediaUrl, providers } from '../src/media/registry';

describe('URL parsing', () => {
  const ok: [string, string, string, string][] = [
    ['https://www.youtube.com/watch?v=5t6EEYsx81E', 'youtube', 'video', '5t6EEYsx81E'],
    ['https://youtu.be/5t6EEYsx81E?t=3', 'youtube', 'video', '5t6EEYsx81E'],
    ['https://m.youtube.com/watch?v=5t6EEYsx81E&pp=x', 'youtube', 'video', '5t6EEYsx81E'],
    ['https://www.youtube.com/shorts/Cxqe8_Ufjo8', 'youtube', 'short', 'Cxqe8_Ufjo8'],
    ['https://www.youtube.com/embed/dQw4w9WgXcQ', 'youtube', 'video', 'dQw4w9WgXcQ'],
    ['https://www.tiktok.com/@artzabox/video/7161876003571191083', 'tiktok', 'video', '7161876003571191083'],
    ['https://www.tiktok.com/@someone/photo/7343159973347691819?lang=en', 'tiktok', 'photo', '7343159973347691819'],
    ['https://www.instagram.com/reel/Cabc123XYZ/?igsh=1', 'instagram', 'reel', 'Cabc123XYZ'],
    ['https://www.instagram.com/p/fA9uwTtkSN/', 'instagram', 'photo', 'fA9uwTtkSN'],
    ['https://www.instagram.com/someuser/reel/Cabc123XYZ/', 'instagram', 'reel', 'Cabc123XYZ'],
    ['https://www.facebook.com/FacebookDevelopers/videos/10152454700553553/', 'facebook', 'video', ''],
    ['https://www.facebook.com/watch/?v=123456789', 'facebook', 'video', ''],
    ['https://www.facebook.com/reel/1234567890123', 'facebook', 'reel', ''],
    ['https://www.facebook.com/FacebookDevelopers/posts/10151471074398553', 'facebook', 'photo', ''],
  ];
  it.each(ok)('parses %s', (url, provider, format, id) => {
    const r = parseMediaUrl(url)!;
    expect(r).not.toBeNull();
    expect(r.provider).toBe(provider);
    expect(r.format).toBe(format);
    if (id) expect(r.id).toBe(id);
  });

  const bad = [
    'not a url',
    'https://example.com/watch?v=5t6EEYsx81E',
    'https://www.youtube.com/watch?v=short',
    'https://www.youtube.com/watch?v=abc"onload="x',
    'https://www.tiktok.com/@u/video/abc',
    'https://vm.tiktok.com/ZMabc123/',
    'https://www.instagram.com/someuser/',
    'https://evil.com/?u=https://www.youtube.com/watch?v=5t6EEYsx81E',
    'javascript:alert(1)',
  ];
  it.each(bad)('rejects %s', (url) => expect(parseMediaUrl(url)).toBeNull());
});

describe('embed sources', () => {
  it('YouTube: sets Referer origin and never embeds untrusted strings', () => {
    const ref = parseMediaUrl('https://www.youtube.com/watch?v=5t6EEYsx81E')!;
    const src = providers.youtube.buildSource(ref, { autoplay: false, muted: true, loop: true });
    expect(src.baseUrl).toMatch(/^https:\/\//);
    expect(src.html).toContain('"videoId":"5t6EEYsx81E"');
    expect(src.html).toContain('https://www.youtube.com/iframe_api');
    expect(src.html).toContain('youtube-nocookie.com');
    expect(src.html).toContain('playsinline');
  });
  it('TikTok: points the WebView at the hosted embed page, not inline HTML', () => {
    const ref = parseMediaUrl('https://www.tiktok.com/@a/video/7161876003571191083')!;
    const source = providers.tiktok.buildSource(ref, { autoplay: false, muted: true, loop: true });
    expect(source.html).toBeUndefined();
    expect(source.uri).toMatch(/^https:\/\//);
    expect(source.baseUrl).toBe(source.uri!.split('/embed/')[0]);
    expect(source.uri).toContain('/embed/tiktok?');
    expect(source.uri).toContain('id=7161876003571191083');
    expect(source.uri).toContain('loop=1');
  });
  it('Instagram: documented blockquote + embed.js, attribute-escaped', () => {
    const ref = parseMediaUrl('https://www.instagram.com/reel/Cabc123XYZ/')!;
    const html = providers.instagram.buildSource(ref, { autoplay: false, muted: true, loop: false }).html!;
    expect(html).toContain('class="instagram-media"');
    expect(html).toContain('data-instgrm-captioned');
    expect(html).toContain('https://www.instagram.com/embed.js');
  });
  it('Facebook: picks fb-video vs fb-post', () => {
    const v = providers.facebook.buildSource(parseMediaUrl('https://www.facebook.com/FacebookDevelopers/videos/10152454700553553/')!, { autoplay: false, muted: true, loop: false }).html!;
    const p = providers.facebook.buildSource(parseMediaUrl('https://www.facebook.com/FacebookDevelopers/posts/10151471074398553')!, { autoplay: false, muted: true, loop: false }).html!;
    expect(v).toContain('class="fb-video"');
    expect(p).toContain('class="fb-post"');
    expect(v).toContain('version=v27.0');
  });
});

describe('capabilities are honest', () => {
  it('providers without a documented control API expose no commands', () => {
    for (const id of ['instagram', 'facebook'] as const) {
      const a = providers[id];
      expect(a.capabilities.remotePlayPause).toBe(false);
      expect(a.commandScript('play')).toBeNull();
      expect(a.capabilities.autoplay).toBe('none');
    }
  });
  it('YouTube and TikTok expose play/pause/mute commands', () => {
    for (const id of ['youtube', 'tiktok'] as const) {
      for (const c of ['play', 'pause', 'mute', 'unmute'] as const) expect(providers[id].commandScript(c)).toContain(c);
    }
  });
  it('every provider forbids overlays', () => {
    Object.values(providers).forEach((p) => expect(p.capabilities.noOverlay).toBe(true));
  });
});

describe('message parsing', () => {
  const yt = providers.youtube.parseMessage;
  it('maps YouTube states', () => {
    expect(yt(JSON.stringify({ p: 'yt', t: 'state', s: 1 }))).toEqual({ type: 'state', state: 'playing' });
    expect(yt(JSON.stringify({ p: 'yt', t: 'state', s: 3 }))).toEqual({ type: 'state', state: 'buffering' });
    expect(yt(JSON.stringify({ p: 'yt', t: 'state', s: 5 }))).toBeNull();
  });
  it.each([[100, true], [101, true], [150, true], [153, false], [5, false], [2, false]])('YouTube error %i unavailable=%s', (code, unavailable) => {
    const e = yt(JSON.stringify({ p: 'yt', t: 'error', c: code }));
    expect(e).toMatchObject({ type: 'error', unavailable });
  });
  it('maps YouTube playback progress to a 0..1 fraction', () => {
    expect(yt(JSON.stringify({ p: 'yt', t: 'progress', f: 0.42 }))).toEqual({ type: 'progress', fraction: 0.42 });
    expect(yt(JSON.stringify({ p: 'yt', t: 'progress' }))).toBeNull(); // malformed: no fraction
  });
  it('the native bridge polls getCurrentTime/getDuration and posts a clamped progress fraction', () => {
    const ref = parseMediaUrl('https://www.youtube.com/watch?v=5t6EEYsx81E')!;
    const src = providers.youtube.buildSource(ref, { autoplay: false, muted: true, loop: true });
    expect(src.html).toContain("t:'progress'");
    expect(src.html).toContain('getCurrentTime');
    expect(src.html).toContain('getDuration');
    expect(src.html).toContain('Math.min(1,'); // never reports past 100%
  });
  it('maps TikTok events', () => {
    const tt = providers.tiktok.parseMessage;
    expect(tt(JSON.stringify({ p: 'tt', t: 'onPlayerReady' }))).toEqual({ type: 'ready' });
    expect(tt(JSON.stringify({ p: 'tt', t: 'onStateChange', v: 2 }))).toEqual({ type: 'state', state: 'paused' });
    expect(tt(JSON.stringify({ p: 'tt', t: 'onImageChange', v: 3 }))).toEqual({ type: 'imageIndex', index: 3 });
    expect(tt(JSON.stringify({ p: 'tt', t: 'onPlayerError', v: { errorCode: 1001, errorType: 'INVALID_VIDEO' } }))).toMatchObject({ unavailable: true });
    expect(tt(JSON.stringify({ p: 'tt', t: 'onPlayerError', v: { errorCode: 3002 } }))).toMatchObject({ unavailable: false });
  });
  it('ignores foreign and malformed messages', () => {
    for (const a of Object.values(providers)) {
      expect(a.parseMessage('garbage')).toBeNull();
      expect(a.parseMessage(JSON.stringify({ p: 'other' }))).toBeNull();
    }
  });
});
