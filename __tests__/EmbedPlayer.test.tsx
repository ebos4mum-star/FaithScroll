import React from 'react';
import { Linking } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

const mockInject = jest.fn();
let mockProps: Record<string, any> = {};
jest.mock('react-native-webview', () => {
  const R = require('react');
  const { View } = require('react-native');
  class WebView extends R.Component {
    injectJavaScript = (js: string) => mockInject(js);
    render() {
      mockProps = this.props;
      return R.createElement(View, { testID: 'webview' });
    }
  }
  return { WebView };
});

import { EmbedPlayer, LOAD_TIMEOUT_MS } from '../src/media/EmbedPlayer';
import { parseMediaUrl } from '../src/media/registry';

const yt = parseMediaUrl('https://www.youtube.com/watch?v=5t6EEYsx81E')!;
const ig = parseMediaUrl('https://www.instagram.com/reel/Cabc123XYZ/')!;
const msg = async (o: object) => {
  await act(async () => {
    mockProps.onMessage({ nativeEvent: { data: JSON.stringify(o) } });
  });
};

// YouTube (only, among the providers used in this file) now shows FaithScroll's own branded tap-to-play
// facade over the official thumbnail before the WebView mounts at all (see EmbedPlayer.tsx); these
// lifecycle tests are about the embed itself, so they tap through that facade first, same as a real viewer.
const tapFacade = async () => {
  await act(async () => fireEvent.press(screen.getByLabelText('Play video from YouTube')));
};

beforeEach(() => {
  mockInject.mockClear();
  jest.useFakeTimers();
});
afterEach(() => jest.useRealTimers());

const el = (p: Partial<React.ComponentProps<typeof EmbedPlayer>> = {}) => (
  <EmbedPlayer media={yt} width={320} height={180} active muted {...p} />
);

describe('EmbedPlayer privacy (audit SEC-13)', () => {
  it('YouTube: no third-party cookies, non-persistent storage, privacy-enhanced domain', async () => {
    await render(el());
    await tapFacade();
    expect(mockProps.thirdPartyCookiesEnabled).toBe(false);
    expect(mockProps.incognito).toBe(true);
    expect(mockProps.source.html).toContain('youtube-nocookie.com');
  });
  it('other providers keep the cookies their players need', async () => {
    await render(el({ media: ig }));
    expect(mockProps.thirdPartyCookiesEnabled).toBe(true);
    expect(mockProps.incognito).toBe(false);
  });
});

describe('EmbedPlayer lifecycle', () => {
  it('uses the Referer base URL and blocks off-provider navigation', async () => {
    await render(el());
    await tapFacade();
    expect(mockProps.source.baseUrl).toMatch(/^https:\/\//);
    expect(mockProps.onShouldStartLoadWithRequest({ url: 'https://www.youtube.com/embed/x' })).toBe(true);
    const open = jest.spyOn(Linking, 'openURL').mockImplementation(async () => undefined);
    expect(mockProps.onShouldStartLoadWithRequest({ url: 'https://evil.example/ad' })).toBe(false);
    expect(open).not.toHaveBeenCalled(); // an embed may not launch the browser by itself
    expect(mockProps.onShouldStartLoadWithRequest({ url: 'http://www.youtube.com/embed/x' })).toBe(false); // no cleartext
    expect(mockProps.onShouldStartLoadWithRequest({ url: 'intent://evil' })).toBe(false);
    expect(mockProps.originWhitelist).toEqual(['https://*', 'about:*']);
    expect(mockProps.mediaPlaybackRequiresUserAction).toBe(false);
  });

  it('plays muted once ready and active', async () => {
    await render(el());
    await tapFacade();
    expect(mockInject).not.toHaveBeenCalled();
    await msg({ p: 'yt', t: 'ready' });
    const calls = mockInject.mock.calls.map((c) => c[0]);
    expect(calls.some((c) => c.includes("'mute'"))).toBe(true);
    expect(calls.some((c) => c.includes("'play'"))).toBe(true);
  });

  it('pauses automatically when the post stops being active', async () => {
    const { rerender } = await render(el());
    await tapFacade();
    await msg({ p: 'yt', t: 'ready' });
    mockInject.mockClear();
    await act(async () => rerender(el({ active: false })));
    expect(mockInject.mock.calls.map((c) => c[0]).some((c) => c.includes("'pause'"))).toBe(true);
  });

  it('applies mute / unmute changes', async () => {
    const { rerender } = await render(el());
    await tapFacade();
    await msg({ p: 'yt', t: 'ready' });
    mockInject.mockClear();
    await act(async () => rerender(el({ muted: false })));
    expect(mockInject.mock.calls.map((c) => c[0]).some((c) => c.includes("'unmute'"))).toBe(true);
  });

  it('reports user-initiated mute changes from the provider UI', async () => {
    const onMutedChange = jest.fn();
    await render(el({ onMutedChange }));
    await tapFacade();
    await msg({ p: 'yt', t: 'muted', m: false });
    expect(onMutedChange).toHaveBeenCalledWith(false);
  });

  it('shows an unavailable card for removed/private/embedding-disabled videos', async () => {
    await render(el());
    await tapFacade();
    await msg({ p: 'yt', t: 'error', c: 101 });
    expect(screen.getByText('This video is unavailable')).toBeTruthy();
    expect(screen.getByText('Open on YouTube')).toBeTruthy();
    expect(screen.queryByTestId('webview')).toBeNull();
  });

  it('times out a player that never loads and offers retry', async () => {
    await render(el());
    await tapFacade();
    await act(async () => void jest.advanceTimersByTime(LOAD_TIMEOUT_MS + 10));
    expect(screen.getAllByText('This video is unavailable').length).toBeGreaterThan(0);
    expect(screen.getByText('Try again')).toBeTruthy();
  });

  it('does not time out after the player is ready', async () => {
    await render(el());
    await tapFacade();
    await msg({ p: 'yt', t: 'ready' });
    await act(async () => void jest.advanceTimersByTime(LOAD_TIMEOUT_MS + 10));
    expect(screen.queryByText('Try again')).toBeNull();
  });

  it('never sends commands to providers without a control API', async () => {
    await render(<EmbedPlayer media={ig} width={320} height={500} active muted />);
    await msg({ p: 'ig', t: 'ready' });
    expect(mockInject).not.toHaveBeenCalled();
  });
});
