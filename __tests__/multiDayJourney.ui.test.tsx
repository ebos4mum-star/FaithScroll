// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

jest.setTimeout(30000);

import { Repository } from '../src/db/repository';
import { LibraryStore } from '../src/db/library';
import { LocalPrayerWall } from '../src/prayer/store';
import type { SqlDb } from '../src/db/types';
import type { Stores } from '../src/db/open';
import { POSTS } from '../src/data/posts';
import { MultiDayJourney } from '../src/heart/HeartScreens';
import { cardsForTopic } from '../src/heart/cards';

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
  const wall = new LocalPrayerWall(db, () => 1_800_000_000_000);
  await wall.seedDemo();
  return { repo, library: new LibraryStore(db), wall };
}
async function tick() { await new Promise((r) => setTimeout(r, 0)); }
async function pressNext() { fireEvent.press(await screen.findByLabelText('Next step')); await tick(); }

describe('MultiDayJourney (Round 3): optional multi-day spiritual experience over a topic\'s existing cards', () => {
  it('shows every existing card as a numbered day, with only Day 1 unlocked at the start', async () => {
    const stores = await freshStores();
    const fear = cardsForTopic('fear');
    await render(<MultiDayJourney stores={stores} topicId="fear" onReadChapter={() => {}} back={() => {}} />);
    expect(await screen.findByText(`0 of ${fear.length} days complete`)).toBeTruthy();
    expect(await screen.findByText('DAY 1')).toBeTruthy();
    expect(await screen.findByText(fear[0].title)).toBeTruthy();
  });

  it('completing Day 1 through the real guided experience marks it complete and unlocks Day 2, preserving Day 1\'s content', async () => {
    const stores = await freshStores();
    const fear = cardsForTopic('fear');
    await render(<MultiDayJourney stores={stores} topicId="fear" onReadChapter={() => {}} back={() => {}} />);
    fireEvent.press(await screen.findByLabelText(`Day 1: ${fear[0].title}`));
    await tick();

    const steps: ('scripture' | 'encourage' | 'reflect' | 'pray')[] = ['scripture', 'encourage', ...(fear[0].reflection ? (['reflect'] as const) : []), 'pray'];
    for (let i = 0; i < steps.length - 1; i++) await pressNext();
    fireEvent.changeText(await screen.findByLabelText('Your prayer'), 'Lord, help me with this fear.');
    fireEvent.press(await screen.findByText('Save prayer and finish'));
    await tick();

    // Back on the overview, Day 1 is now complete and Day 2 is the new unlocked day.
    expect(await screen.findByText(`1 of ${fear.length} days complete`)).toBeTruthy();
    fireEvent.press(await screen.findByLabelText(`Day 2: ${fear[1].title}`));
    await tick();
    expect(await screen.findByText(fear[1].title)).toBeTruthy();

    const got = await stores.library.getMultiDay('fear');
    expect(got?.completedDays).toEqual([0]);
  });

  it('a locked day (not next up) does not respond to a press', async () => {
    const stores = await freshStores();
    const fear = cardsForTopic('fear');
    await render(<MultiDayJourney stores={stores} topicId="fear" onReadChapter={() => {}} back={() => {}} />);
    fireEvent.press(await screen.findByLabelText(`Day 3: ${fear[2].title}`));
    await tick();
    // Still on the overview -- Day 3 never opened the guided experience.
    expect(await screen.findByText(`0 of ${fear.length} days complete`)).toBeTruthy();
  });

  it('back calls the back callback from the overview', async () => {
    const stores = await freshStores();
    const back = jest.fn();
    await render(<MultiDayJourney stores={stores} topicId="fear" onReadChapter={() => {}} back={back} />);
    fireEvent.press(await screen.findByText('Back'));
    expect(back).toHaveBeenCalled();
  });
});
