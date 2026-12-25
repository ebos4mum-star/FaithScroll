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
import { GuidedExperience } from '../src/heart/HeartScreens';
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

/** Presses "Next step" and lets its state update (and any effect it triggers) fully settle before returning,
 * so a chain of these never races ahead of React's own re-render. */
async function pressNext() {
  fireEvent.press(await screen.findByLabelText('Next step'));
  await new Promise((r) => setTimeout(r, 0));
}

describe('GuidedExperience (docs/32 Phase 6): the step-by-step For Your Heart walkthrough', () => {
  it('renders without crashing, starting on the Scripture step', async () => {
    const stores = await freshStores();
    const fear = cardsForTopic('fear')[0];
    await render(<GuidedExperience stores={stores} topicId="fear" startCardId={fear.id} onReadChapter={() => {}} back={() => {}} />);
    expect(await screen.findByText(fear.title)).toBeTruthy();
    expect((await screen.findAllByText(/SCRIPTURE/)).length).toBeGreaterThan(0);
  });

  it('back button calls back', async () => {
    const stores = await freshStores();
    const fear = cardsForTopic('fear')[0];
    const back = jest.fn();
    await render(<GuidedExperience stores={stores} topicId="fear" startCardId={fear.id} onReadChapter={() => {}} back={back} />);
    fireEvent.press(await screen.findByLabelText('Back to Fear'));
    expect(back).toHaveBeenCalled();
  });

  it('Next walks through every step in order up to Pray, and shows the encouragement text on the Encouragement step', async () => {
    const stores = await freshStores();
    const fear = cardsForTopic('fear')[0];
    await render(<GuidedExperience stores={stores} topicId="fear" startCardId={fear.id} onReadChapter={() => {}} back={() => {}} />);
    await pressNext();
    expect(await screen.findByText(fear.encouragement)).toBeTruthy();
    // Keep advancing until Pray (the final step) is reached -- Next disappears there.
    const steps: ('scripture' | 'encourage' | 'reflect' | 'pray')[] = ['scripture', 'encourage', ...(fear.reflection ? (['reflect'] as const) : []), 'pray'];
    for (let i = 0; i < steps.length - 2; i++) await pressNext();
    expect((await screen.findAllByText('Save prayer and finish')).length).toBeGreaterThan(0);
  });

  it('a card with a reflection prompt includes a Reflect step between Encouragement and Pray', async () => {
    const stores = await freshStores();
    const withReflection = cardsForTopic('fear').find((c) => !!c.reflection) ?? cardsForTopic('faith').find((c) => !!c.reflection);
    expect(withReflection).toBeDefined();
    const topicId = withReflection!.topicIds[0];
    await render(<GuidedExperience stores={stores} topicId={topicId} startCardId={withReflection!.id} onReadChapter={() => {}} back={() => {}} />);
    await pressNext(); // -> encourage
    await pressNext(); // -> reflect
    expect(await screen.findByText(withReflection!.reflection!)).toBeTruthy();
  });

  it('saving a prayer on the Pray step writes it to the real prayer wall (My Prayers), privately, on-device', async () => {
    const stores = await freshStores();
    const fear = cardsForTopic('fear')[0];
    await render(<GuidedExperience stores={stores} topicId="fear" startCardId={fear.id} onReadChapter={() => {}} back={() => {}} />);
    const steps: ('scripture' | 'encourage' | 'reflect' | 'pray')[] = ['scripture', 'encourage', ...(fear.reflection ? (['reflect'] as const) : []), 'pray'];
    for (let i = 0; i < steps.length - 1; i++) await pressNext();
    fireEvent.changeText(await screen.findByLabelText('Your prayer'), 'Lord, calm my fear today.');
    fireEvent.press(await screen.findByText('Save prayer and finish'));
    expect(await screen.findByText(/Saved to My Prayers/)).toBeTruthy();
    const mine = await stores.wall.list('mine');
    expect(mine.some((p) => p.body === 'Lord, calm my fear today.')).toBe(true);
  });

  it('calls onReadChapter with the card\'s own reference from the Scripture step', async () => {
    const stores = await freshStores();
    const fear = cardsForTopic('fear')[0];
    const onReadChapter = jest.fn();
    await render(<GuidedExperience stores={stores} topicId="fear" startCardId={fear.id} onReadChapter={onReadChapter} back={() => {}} />);
    fireEvent.press(await screen.findByText('Full chapter'));
    expect(onReadChapter).toHaveBeenCalledWith(fear.scriptureRef);
  });
});
