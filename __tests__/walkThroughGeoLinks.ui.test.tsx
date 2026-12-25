// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import React from 'react';
import { render, screen } from '@testing-library/react-native';

jest.setTimeout(30000);

import { Repository } from '../src/db/repository';
import { LibraryStore } from '../src/db/library';
import { LocalPrayerWall } from '../src/prayer/store';
import type { SqlDb } from '../src/db/types';
import type { Stores } from '../src/db/open';
import { POSTS } from '../src/data/posts';
import { StopView } from '../src/pilgrimage/WalkThrough';
import { assetsForGeo, GEO_PLACES, topicsForGeo } from '../src/geo/registry';
import { CERTAINTY_LABEL } from '../src/geo/Map';
import { JOURNEYS } from '../src/pilgrimage/journeys';
import { completeStop } from '../src/pilgrimage/progress';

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

/** docs/32 "enhance existing journeys": a located stop now also surfaces the real Footprints of History
 * assets and Life in Bible Times topics the shared geo registry already connects to that same place -- no
 * new content, only the existing cross-link surfaced where a journey stop is read. */
describe('Walk Through the Bible: cross-feature links on a located stop', () => {
  it('shows a "Footprints of History here" section listing the real assets the geo registry already connects to this stop\'s place', async () => {
    const stores = await freshStores();
    const geoCapernaumAssets = assetsForGeo('capernaum');
    expect(geoCapernaumAssets.length).toBeGreaterThan(0);
    // Stop index 13 of "footsteps-of-jesus" is `{ locationId: 'capernaum' }` (src/pilgrimage/journeys.ts).
    await render(<StopView stores={stores} posts={POSTS} journeyId="footsteps-of-jesus" stopIndex={13} onOpenPost={() => {}} onChangeStop={() => {}} onComplete={() => {}} back={() => {}} />);
    expect(await screen.findByText('Footprints of History here')).toBeTruthy();
    expect((await screen.findAllByText(geoCapernaumAssets[0].title)).length).toBeGreaterThan(0);
  });

  it('the shared registry itself connects real assets/topics to a located journey stop (capernaum), confirming the data the UI section depends on', () => {
    expect(assetsForGeo('capernaum').length).toBeGreaterThan(0);
    expect(Array.isArray(topicsForGeo('capernaum'))).toBe(true);
  });

  it('a located stop also names its real Interactive Bible Geography certainty (docs/32 "enhance existing journeys", item: connections to Interactive Bible Geography)', async () => {
    const stores = await freshStores();
    const certainty = GEO_PLACES['capernaum']?.certainty;
    expect(certainty).toBeTruthy();
    await render(<StopView stores={stores} posts={POSTS} journeyId="footsteps-of-jesus" stopIndex={13} onOpenPost={() => {}} onChangeStop={() => {}} onComplete={() => {}} back={() => {}} />);
    expect(await screen.findByText(new RegExp(`Interactive Bible Geography, marked ${CERTAINTY_LABEL[certainty!].toLowerCase()}`))).toBeTruthy();
  });

  it('completing the last stop of a journey shows a real discovery summary, not a bare one-line notice', async () => {
    const stores = await freshStores();
    const journey = JOURNEYS.find((j) => j.id === 'footsteps-of-jesus')!;
    const lastIndex = journey.stops.length - 1;
    // Complete every stop up to and including the last one, through the real completeStop path the UI uses.
    for (const stop of journey.stops) await completeStop(stores, journey.id, stop);
    await render(<StopView stores={stores} posts={POSTS} journeyId="footsteps-of-jesus" stopIndex={lastIndex} onOpenPost={() => {}} onChangeStop={() => {}} onComplete={() => {}} back={() => {}} />);
    expect(await screen.findByText(`You have completed every stop in ${journey.title}.`)).toBeTruthy();
    expect(await screen.findByText(/Along the way you explored \d+ real places?/)).toBeTruthy();
    expect(await screen.findByText(/Every place and every verse is still here to revisit/)).toBeTruthy();
  });
});
