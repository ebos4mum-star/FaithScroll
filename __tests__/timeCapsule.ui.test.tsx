// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

jest.setTimeout(30000);

import { Repository } from '../src/db/repository';
import { LibraryStore } from '../src/db/library';
import type { SqlDb } from '../src/db/types';
import type { Stores } from '../src/db/open';
import { POSTS } from '../src/data/posts';
import { CapsuleHome } from '../src/capsule/CapsuleScreens';
import type { CapsuleReminderAdapter } from '../src/capsule/reminders';
import { Alert } from '../src/ui/alert';

function fakeReminderAdapter(granted = true): CapsuleReminderAdapter & { scheduled: string[]; cancelled: string[] } {
  const scheduled: string[] = []; const cancelled: string[] = [];
  return {
    scheduled, cancelled,
    async requestPermission() { return granted; },
    async scheduleAt(_date, _title, _body, identifier) { scheduled.push(identifier); },
    async cancel(identifier) { cancelled.push(identifier); },
  };
}

function memoryDb(raw = new DatabaseSync(':memory:')): SqlDb {
  return {
    execAsync: async (sql) => void raw.exec(sql),
    runAsync: async (sql, p = []) => {
      const r = raw.prepare(sql).run(...p);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    getAllAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => raw.prepare(sql).all(...p) as T[],
    getFirstAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => (raw.prepare(sql).get(...p) as T) ?? null,
  };
}
async function freshStores(): Promise<Stores> {
  const db = memoryDb();
  const repo = new Repository(db);
  await repo.init(POSTS);
  return { repo, library: new LibraryStore(db), wall: undefined as unknown as Stores['wall'] };
}
async function tick() { await new Promise((r) => setTimeout(r, 0)); }
// Lets any state update still in flight from the previous test (e.g. a reload() promise resolving late)
// settle before the next test's render, so RNTL's automatic unmount never races a pending setState.
afterEach(async () => { await tick(); await tick(); jest.restoreAllMocks(); });

describe('CapsuleHome (docs/32 Phase 7, manual-UI regression)', () => {
  it('shows the empty state, then composes and seals a new capsule', async () => {
    const stores = await freshStores();
    await render(<CapsuleHome stores={stores} />);
    expect(await screen.findByText(/No time capsules yet/)).toBeTruthy();

    fireEvent.press(screen.getByLabelText('Write a new time capsule'));
    await tick();
    fireEvent.changeText(await screen.findByLabelText('Time capsule title'), 'For next Christmas');
    await tick();
    fireEvent.changeText(screen.getByLabelText('Time capsule letter'), 'I hope you remember how faithful God was this year.');
    await tick();
    fireEvent.press(screen.getByLabelText('1 year'));
    await tick();
    fireEvent.press(screen.getByLabelText('Seal this time capsule'));
    await tick();
    // Sealing plays a short animated sequence before returning to the list; "Skip" (always present,
    // see brief 7's "reliable animation interruption") jumps straight to its already-saved result.
    fireEvent.press(await screen.findByLabelText('Skip this animation'));
    await tick();

    expect(await screen.findByText('For next Christmas')).toBeTruthy();
    expect(await screen.findByText(/Sealed until/)).toBeTruthy();
  });

  it('will not seal without choosing an unlock time', async () => {
    const stores = await freshStores();
    await render(<CapsuleHome stores={stores} />);
    fireEvent.press(await screen.findByLabelText('Write a new time capsule'));
    await tick();
    fireEvent.changeText(await screen.findByLabelText('Time capsule title'), 'x');
    await tick();
    fireEvent.changeText(screen.getByLabelText('Time capsule letter'), 'y');
    await tick();
    fireEvent.press(screen.getByLabelText('Seal this time capsule'));
    await tick();
    expect(await screen.findByText(/Choose when this should unlock/)).toBeTruthy();
  });

  it('rejects an invalid Scripture reference instead of silently dropping it', async () => {
    const stores = await freshStores();
    await render(<CapsuleHome stores={stores} />);
    fireEvent.press(await screen.findByLabelText('Write a new time capsule'));
    await tick();
    fireEvent.changeText(await screen.findByLabelText('Time capsule title'), 'x');
    await tick();
    fireEvent.changeText(screen.getByLabelText('Time capsule letter'), 'y');
    await tick();
    fireEvent.changeText(screen.getByLabelText('Attach a Scripture reference (optional)'), 'not a real reference');
    await tick();
    fireEvent.press(screen.getByLabelText('1 month'));
    await tick();
    fireEvent.press(screen.getByLabelText('Seal this time capsule'));
    await tick();
    expect(await screen.findByText(/does not look like a Scripture reference/)).toBeTruthy();
  });

  it('keeps a sealed capsule unreadable until its unlock date, then reveals it once ready', async () => {
    const stores = await freshStores();
    await stores.library.importCapsules([{ uid: 'ready-1', title: 'Already due', body: 'Open me now.', scriptureRef: null, unlockAt: Date.now() - 1000, createdAt: Date.now() - 100_000, openedAt: null, openedEarly: false }]);

    await render(<CapsuleHome stores={stores} />);
    fireEvent.press(await screen.findByText('Already due'));
    await tick();
    expect(await screen.findByText(/has been ready since/i)).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Open now'));
    await tick();
    fireEvent.press(await screen.findByLabelText('Skip this animation'));
    await tick();
    expect(await screen.findByText('Open me now.')).toBeTruthy();
  });

  it('keeps a not-yet-due capsule from showing its content at all', async () => {
    const stores = await freshStores();
    await stores.library.importCapsules([{ uid: 'sealed-1', title: 'Future letter', body: 'SECRET CONTENT', scriptureRef: null, unlockAt: Date.now() + 1000 * 60 * 60 * 24 * 30, createdAt: Date.now(), openedAt: null, openedEarly: false }]);
    await render(<CapsuleHome stores={stores} />);
    fireEvent.press(await screen.findByText('Future letter'));
    expect(await screen.findByText(/Sealed until/)).toBeTruthy();
    expect(screen.queryByText('SECRET CONTENT')).toBeNull();
  });

  it('declining the "Open early" confirmation keeps a sealed capsule sealed (Round 3)', async () => {
    const stores = await freshStores();
    await stores.library.importCapsules([{ uid: 'sealed-decline', title: 'Future letter', body: 'SECRET CONTENT', scriptureRef: null, unlockAt: Date.now() + 1000 * 60 * 60 * 24 * 30, createdAt: Date.now(), openedAt: null, openedEarly: false }]);
    jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons) => void buttons?.find((b) => b.text === 'Keep it sealed')?.onPress?.());
    await render(<CapsuleHome stores={stores} reminderAdapter={fakeReminderAdapter()} />);
    fireEvent.press(await screen.findByText('Future letter'));
    await screen.findByText(/Sealed until/);
    fireEvent.press(screen.getByLabelText('Open early…'));
    await tick();
    expect(screen.queryByText('SECRET CONTENT')).toBeNull();
    expect((await stores.library.listCapsules())[0].openedAt).toBeNull();
  });

  it('confirming "Open early" reveals a still-sealed capsule\'s content and records it was opened early (Round 3)', async () => {
    const stores = await freshStores();
    await stores.library.importCapsules([{ uid: 'sealed-confirm', title: 'Future letter', body: 'SECRET CONTENT', scriptureRef: null, unlockAt: Date.now() + 1000 * 60 * 60 * 24 * 30, createdAt: Date.now(), openedAt: null, openedEarly: false }]);
    jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons) => void buttons?.find((b) => b.text === 'Open early')?.onPress?.());
    await render(<CapsuleHome stores={stores} reminderAdapter={fakeReminderAdapter()} />);
    fireEvent.press(await screen.findByText('Future letter'));
    await screen.findByText(/Sealed until/);
    fireEvent.press(screen.getByLabelText('Open early…'));
    await tick();
    fireEvent.press(await screen.findByLabelText('Skip this animation'));
    await tick();
    expect(await screen.findByText('SECRET CONTENT')).toBeTruthy();
    expect(await screen.findByText(/opened early on/i)).toBeTruthy();
    const got = (await stores.library.listCapsules())[0];
    expect(got.openedAt).not.toBeNull();
    expect(got.openedEarly).toBe(true);
  });

  it('schedules a reminder only when the optional toggle is turned on before sealing', async () => {
    const stores = await freshStores();
    const adapter = fakeReminderAdapter();
    await render(<CapsuleHome stores={stores} reminderAdapter={adapter} />);
    fireEvent.press(screen.getByLabelText('Write a new time capsule'));
    await tick();
    fireEvent.changeText(await screen.findByLabelText('Time capsule title'), 'With a reminder');
    await tick();
    fireEvent.changeText(screen.getByLabelText('Time capsule letter'), 'Remind me please.');
    await tick();
    fireEvent.press(screen.getByLabelText('1 month'));
    await tick();
    fireEvent.press(screen.getByLabelText('Remind me when this unlocks'));
    await tick();
    fireEvent.press(screen.getByLabelText('Seal this time capsule'));
    await tick();
    expect(adapter.scheduled.length).toBe(1);
  });

  it('never schedules a reminder when the toggle is left off', async () => {
    const stores = await freshStores();
    const adapter = fakeReminderAdapter();
    await render(<CapsuleHome stores={stores} reminderAdapter={adapter} />);
    fireEvent.press(screen.getByLabelText('Write a new time capsule'));
    await tick();
    fireEvent.changeText(await screen.findByLabelText('Time capsule title'), 'No reminder');
    await tick();
    fireEvent.changeText(screen.getByLabelText('Time capsule letter'), 'No reminder please.');
    await tick();
    fireEvent.press(screen.getByLabelText('1 month'));
    await tick();
    fireEvent.press(screen.getByLabelText('Seal this time capsule'));
    await tick();
    expect(adapter.scheduled.length).toBe(0);
  });

  it('cancels a capsule\'s reminder when it is deleted', async () => {
    const stores = await freshStores();
    const adapter = fakeReminderAdapter();
    await stores.library.importCapsules([{ uid: 'to-delete', title: 'Delete me', body: 'bye', scriptureRef: null, unlockAt: Date.now() + 1000 * 60 * 60 * 24 * 30, createdAt: Date.now(), openedAt: null, openedEarly: false }]);
    jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons) => void buttons?.find((b) => b.text === 'Delete')?.onPress?.());
    await render(<CapsuleHome stores={stores} reminderAdapter={adapter} />);
    fireEvent.press(await screen.findByText('Delete me'));
    await tick();
    fireEvent.press(screen.getByLabelText('Delete'));
    await tick();
    expect(adapter.cancelled).toContain('faithscroll.reminder.capsule.to-delete');
  });

  it('a denied notification permission never blocks sealing the capsule itself', async () => {
    const stores = await freshStores();
    const adapter = fakeReminderAdapter(false);
    await render(<CapsuleHome stores={stores} reminderAdapter={adapter} />);
    fireEvent.press(screen.getByLabelText('Write a new time capsule'));
    await tick();
    fireEvent.changeText(await screen.findByLabelText('Time capsule title'), 'Still works');
    await tick();
    fireEvent.changeText(screen.getByLabelText('Time capsule letter'), 'Sealed anyway.');
    await tick();
    fireEvent.press(screen.getByLabelText('1 month'));
    await tick();
    fireEvent.press(screen.getByLabelText('Remind me when this unlocks'));
    await tick();
    fireEvent.press(screen.getByLabelText('Seal this time capsule'));
    await tick();
    fireEvent.press(await screen.findByLabelText('Skip this animation'));
    await tick();
    expect(await screen.findByText('Still works')).toBeTruthy();
    expect(adapter.scheduled.length).toBe(0);
  });
});
