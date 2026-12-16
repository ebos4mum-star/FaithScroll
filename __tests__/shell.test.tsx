// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Repository } from '../src/db/repository';
import { LibraryStore } from '../src/db/library';
import { LocalPrayerWall } from '../src/prayer/store';
import type { SqlDb } from '../src/db/types';
import { POSTS } from '../src/data/posts';

jest.mock('react-native-webview', () => {
  const R = require('react');
  const { View } = require('react-native');
  return { WebView: () => R.createElement(View, { testID: 'webview' }) };
});

jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);

let mockStores: unknown;
jest.mock('../src/db/open', () => ({ getStores: () => Promise.resolve(mockStores), getRepository: () => Promise.resolve((mockStores as { repo: unknown }).repo) }));

import App, { TABS } from '../App';
import { session } from '../src/state/session';

function memoryDb(): SqlDb {
  const raw = new DatabaseSync(':memory:');
  return {
    execAsync: async (sql) => void raw.exec(sql),
    runAsync: async (sql, p = []) => { const r = raw.prepare(sql).run(...p); return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) }; },
    getAllAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => raw.prepare(sql).all(...p) as T[],
    getFirstAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => (raw.prepare(sql).get(...p) as T) ?? null,
  };
}

beforeEach(async () => {
  session.tab = 'home'; session.feedPostId = null; session.muted = true;
  const db = memoryDb();
  const repo = new Repository(db);
  await repo.init(POSTS);
  const wall = new LocalPrayerWall(db);
  await wall.seedDemo();
  mockStores = { repo, library: new LibraryStore(db), wall };
});

describe('App shell', () => {
  it('has exactly the five required tabs and no Create tab', () => {
    expect(TABS.map((t) => t.label)).toEqual(['Home', 'Discover', 'Prayer', 'Daily Faith', 'Profile']);
  });

  it('shows onboarding first, then the tab bar once interests are chosen', async () => {
    await render(<App />);
    await screen.findByText('Welcome to FaithScroll');
    await fireEvent.press(screen.getByLabelText('Skip for now'));
    for (const t of TABS) expect(await screen.findByLabelText(t.label)).toBeTruthy();
    expect(screen.queryByLabelText('Create')).toBeNull();
  });

  async function openApp() {
    await (mockStores as { repo: Repository }).repo.setPref('p2.onboarded', '1');
    await render(<App />);
    await screen.findByLabelText('Discover');
  }

  it('Prayer Wall is clearly labelled demonstration data with no fabricated counts', async () => {
    await openApp();
    await fireEvent.press(screen.getByLabelText('Prayer'));
    await fireEvent.press(await screen.findByLabelText('Community')); // without a live service the wall opens on the person's own list
    // Unconfigured backend: no fictional requests until the user explicitly asks to see samples.
    await screen.findByText(/not live in this build/i);
    expect(screen.queryByText(/Sample · demonstration only/)).toBeNull();
    await fireEvent.press(screen.getByLabelText('Show sample requests (fictional)'));
    await screen.findByText(/Demonstration data/i);
    await waitFor(() => expect(screen.getAllByText(/Sample · demonstration only/).length).toBeGreaterThan(0));
    expect(screen.queryByText(/\d+ (people )?prayed/i)).toBeNull();
  });

  it('records tab and mute in the session store so an appearance remount restores them', async () => {
    await openApp();
    await fireEvent.press(screen.getByLabelText('Discover'));
    await screen.findByText('Stories to explore');
    expect(session.tab).toBe('discover');
  });

  it('Prayer Wall: "I prayed for you" toggles to "You prayed"', async () => {
    await openApp();
    await fireEvent.press(screen.getByLabelText('Prayer'));
    await fireEvent.press(await screen.findByLabelText('Community'));
    await fireEvent.press(await screen.findByLabelText('Show sample requests (fictional)'));
    const btns = await screen.findAllByLabelText('I prayed for you');
    await fireEvent.press(btns[0]);
    await waitFor(() => expect(screen.getAllByLabelText('You prayed').length).toBe(1));
  });

  it('Discover lists facets, filters posts and searches', async () => {
    await openApp();
    await fireEvent.press(screen.getByLabelText('Discover'));
    await screen.findByText('Stories to explore');
    await fireEvent.press(screen.getByLabelText('Characters'));
    await fireEvent.changeText(screen.getByLabelText('Search Discover'), 'galilee');
    await waitFor(() => expect(screen.getAllByText(/Galilee/i).length).toBeGreaterThan(0));
  });

  it('Daily Faith builds today’s journey and tracks step completion', async () => {
    await openApp();
    await fireEvent.press(screen.getByLabelText('Daily Faith'));
    await screen.findByText('Five Minutes with God');
    const done = await screen.findByLabelText('Done — next step ›');
    await fireEvent.press(done);
    await waitFor(() => expect(screen.getByLabelText('Scripture, done')).toBeTruthy());
    expect(screen.queryByText(/streak/i)).toBeNull();
  });

  it('PR-05: a failed library read shows an error with Try again, not an empty list', async () => {
    await openApp();
    const lib = (mockStores as { library: { listHistory: () => Promise<unknown[]> } }).library;
    const real = lib.listHistory.bind(lib);
    let fail = true;
    lib.listHistory = () => (fail ? Promise.reject(new Error('disk')) : real());
    await fireEvent.press(screen.getByLabelText('Profile'));
    await fireEvent.press(await screen.findByLabelText('Viewing history'));
    await screen.findByText(/Couldn't load this list/);
    fail = false;
    await fireEvent.press(screen.getByLabelText('Try again'));
    await waitFor(() => expect(screen.queryByText(/Couldn't load this list/)).toBeNull());
  });

  it('ARC-04 (web build only): the offline banner appears when the browser goes offline', async () => {
    const { renderHook, act } = require('@testing-library/react-native');
    const { useOnline } = require('../src/web/useOnline');
    const listeners: Record<string, () => void> = {};
    const w = { addEventListener: (n: string, f: () => void) => { listeners[n] = f; }, removeEventListener: () => {} };
    (global as unknown as { window: unknown }).window = w;
    const { result, unmount } = await renderHook(() => useOnline('web'));
    expect(result.current).toBe(true);
    await act(async () => listeners.offline());
    expect(result.current).toBe(false);
    await act(async () => listeners.online());
    expect(result.current).toBe(true);
    await unmount();
    delete (global as unknown as { window?: unknown }).window;
  });

  it('Profile exposes the spiritual library and keeps data on-device', async () => {
    await openApp();
    await fireEvent.press(screen.getByLabelText('Profile'));
    await screen.findByText(/Private by design/i);
    for (const l of ['My Bible Notes', 'Saved posts', 'Saved prayers', 'Viewing history', 'Daily Faith history', 'Personal reflections', 'Export & restore']) expect(screen.getByLabelText(l)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Personal reflections'));
    await fireEvent.changeText(await screen.findByLabelText('New reflection'), 'Grateful today');
    await fireEvent.press(screen.getByLabelText('Save reflection'));
    await screen.findByText('Grateful today', {}, { timeout: 2000 });
  });

  // --- audit PR-02 / PR-06 / UX-04: navigation and state ---
  it('Android Back goes up one level, then Home, and only then leaves the app', async () => {
    const { BackHandler } = require('react-native');
    const handlers: (() => boolean)[] = [];
    const spy = jest.spyOn(BackHandler, 'addEventListener').mockImplementation(((_: string, h: () => boolean) => { handlers.push(h); return { remove: () => { const i = handlers.indexOf(h); if (i >= 0) handlers.splice(i, 1); } }; }) as never);
    const back = () => handlers[handlers.length - 1]();
    await openApp();
    await fireEvent.press(screen.getByLabelText('Profile'));
    await fireEvent.press(await screen.findByLabelText('Personal reflections'));
    await screen.findByLabelText('New reflection');
    await waitFor(() => expect(back()).toBe(true)); // sub-screen -> Profile menu
    await screen.findByText(/Private by design/i);
    expect(back()).toBe(true); // Profile menu -> Home
    await waitFor(() => expect(session.tab).toBe('home'));
    await waitFor(() => expect(back()).toBe(false)); // Home: let the OS leave the app
    spy.mockRestore();
  });

  it('keeps a half-written Discover search when switching tabs and back', async () => {
    await openApp();
    await fireEvent.press(screen.getByLabelText('Discover'));
    await fireEvent.changeText(await screen.findByLabelText('Search Discover'), 'jordan');
    await fireEvent.press(screen.getByLabelText('Profile'));
    await fireEvent.press(screen.getByLabelText('Discover'));
    expect(screen.getByLabelText('Search Discover').props.value).toBe('jordan');
  });
});
