import { readFileSync } from 'fs';
import { join } from 'path';
import { parseMediaUrl, providers } from '../src/media/registry';
import { TIKTOK_EMBED_ORIGIN, safeParseUrl } from '../src/media/common';
import { tiktok } from '../src/media/providers/tiktok';

const PLAYER_JS_PATH = join(__dirname, '..', 'public', 'embed', 'tiktok', 'player.js');
const playerJsSource = readFileSync(PLAYER_JS_PATH, 'utf8');

/** Minimal DOM/WebView harness so the real, deployed public/embed/tiktok/player.js can be executed exactly as
 *  a WebView would run it, instead of re-implementing (and so risking silently drifting from) its logic. */
function runPlayerJs(opts: { search: string; postedToRN: unknown[]; postedToFrame: { msg: unknown; targetOrigin: string }[] }) {
  const frameListeners: Record<string, ((e: unknown) => void)[]> = {};
  const windowListeners: Record<string, ((e: unknown) => void)[]> = {};
  const fakeFrame = {
    id: '',
    style: {} as Record<string, string>,
    attrs: {} as Record<string, string>,
    src: '',
    contentWindow: {
      postMessage: (msg: unknown, targetOrigin: string) => opts.postedToFrame.push({ msg, targetOrigin }),
    },
    setAttribute(name: string, value: string) { this.attrs[name] = value; },
    addEventListener(type: string, fn: (e: unknown) => void) { (frameListeners[type] ??= []).push(fn); },
  };
  const fakeDocument = {
    createElement: () => fakeFrame,
    body: { appendChild: () => {} },
  };
  const fakeWindow = {
    location: { search: opts.search },
    ReactNativeWebView: { postMessage: (s: string) => opts.postedToRN.push(JSON.parse(s)) },
    addEventListener(type: string, fn: (e: unknown) => void) { (windowListeners[type] ??= []).push(fn); },
    __fsCmd: undefined as unknown,
  };
  // eslint-disable-next-line no-new-func
  const run = new Function('window', 'document', 'URLSearchParams', `${playerJsSource}\nreturn window.__fsCmd;`);
  run(fakeWindow, fakeDocument, URLSearchParams);
  return { fakeFrame, frameListeners, windowListeners, fakeWindow };
}

describe('public/embed/tiktok (hosted TikTok embed page for the native WebView)', () => {
  it('provider adapter points the native WebView at this hosted page, with a matching allowed host', () => {
    const ref = parseMediaUrl('https://www.tiktok.com/@a/video/7161876003571191083')!;
    const source = tiktok.buildSource(ref, { autoplay: false, muted: true, loop: false });
    expect(source.uri).toBe(`${TIKTOK_EMBED_ORIGIN}/embed/tiktok?id=7161876003571191083&loop=0`);
    expect(source.baseUrl).toBe(TIKTOK_EMBED_ORIGIN);
    const embedHost = safeParseUrl(TIKTOK_EMBED_ORIGIN)!.hostname;
    expect(tiktok.allowedHosts).toContain(embedHost);
  });

  it('rejects a missing/invalid id before building any TikTok URL, without creating an iframe src', () => {
    const postedToRN: unknown[] = [];
    const { fakeFrame } = runPlayerJs({ search: '?id=not-a-real-id', postedToRN, postedToFrame: [] });
    expect(fakeFrame.src).toBe('');
    expect(postedToRN).toEqual([{ p: 'tt', t: 'onPlayerError', v: { errorCode: 'bad-id', errorType: 'Invalid or missing TikTok video id.' } }]);
  });

  it('rejects an id with injected characters (e.g. a crafted query string), not just non-numeric ids', () => {
    const postedToRN: unknown[] = [];
    runPlayerJs({ search: '?id=123456789012%22%3E%3Cscript%3E', postedToRN, postedToFrame: [] });
    expect(postedToRN[0]).toMatchObject({ t: 'onPlayerError', v: { errorCode: 'bad-id' } });
  });

  it('builds the official player/v1 iframe src for a valid id, with documented params', () => {
    const { fakeFrame } = runPlayerJs({ search: '?id=7161876003571191083&loop=1', postedToRN: [], postedToFrame: [] });
    expect(fakeFrame.src).toBe(tiktok_player_src('7161876003571191083', true));
  });

  it('only accepts postMessage events whose origin is exactly https://www.tiktok.com', () => {
    const postedToRN: unknown[] = [];
    const { windowListeners } = runPlayerJs({ search: '?id=7161876003571191083', postedToRN, postedToFrame: [] });
    const onMessage = windowListeners.message[0];
    onMessage({ origin: 'https://evil.example', data: { 'x-tiktok-player': true, type: 'onPlayerReady' } });
    expect(postedToRN).toEqual([]); // spoofed origin: ignored entirely
    onMessage({ origin: 'https://www.tiktok.com', data: { 'x-tiktok-player': true, type: 'onPlayerReady' } });
    expect(postedToRN).toEqual([{ p: 'tt', t: 'onPlayerReady', v: undefined }]);
  });

  it('sends remote commands to the TikTok frame with a pinned target origin, never "*"', () => {
    const postedToFrame: { msg: unknown; targetOrigin: string }[] = [];
    const { fakeWindow } = runPlayerJs({ search: '?id=7161876003571191083', postedToRN: [], postedToFrame });
    (fakeWindow.__fsCmd as (c: string) => void)('play');
    expect(postedToFrame).toEqual([{ msg: { 'x-tiktok-player': true, type: 'play', value: undefined }, targetOrigin: 'https://www.tiktok.com' }]);
  });

  it('never reads or writes window.location beyond the initial query string (no open-redirect surface)', () => {
    expect(playerJsSource).not.toMatch(/location\s*=|location\.href\s*=|location\.assign|location\.replace/);
  });
});

function tiktok_player_src(id: string, loop: boolean): string {
  const q = new URLSearchParams({ controls: '1', loop: loop ? '1' : '0', autoplay: '0', music_info: '1', description: '1', rel: '0', native_context_menu: '0', closed_caption: '1' });
  return `https://www.tiktok.com/player/v1/${id}?${q.toString()}`;
}
