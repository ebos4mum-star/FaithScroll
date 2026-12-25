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
afterEach(async () => { await tick(); await tick(); });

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
    await stores.library.importCapsules([{ uid: 'ready-1', title: 'Already due', body: 'Open me now.', scriptureRef: null, unlockAt: Date.now() - 1000, createdAt: Date.now() - 100_000, openedAt: null }]);

    await render(<CapsuleHome stores={stores} />);
    fireEvent.press(await screen.findByText('Already due'));
    await tick();
    expect(await screen.findByText(/has been ready since/i)).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Open now'));
    await tick();
    expect(await screen.findByText('Open me now.')).toBeTruthy();
  });

  it('keeps a not-yet-due capsule from showing its content at all', async () => {
    const stores = await freshStores();
    await stores.library.importCapsules([{ uid: 'sealed-1', title: 'Future letter', body: 'SECRET CONTENT', scriptureRef: null, unlockAt: Date.now() + 1000 * 60 * 60 * 24 * 30, createdAt: Date.now(), openedAt: null }]);
    await render(<CapsuleHome stores={stores} />);
    fireEvent.press(await screen.findByText('Future letter'));
    expect(await screen.findByText(/Sealed until/)).toBeTruthy();
    expect(screen.queryByText('SECRET CONTENT')).toBeNull();
  });
});
