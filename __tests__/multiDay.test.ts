// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import { Repository } from '../src/db/repository';
import { LibraryStore } from '../src/db/library';
import type { SqlDb } from '../src/db/types';
import { POSTS } from '../src/data/posts';
import { multiDayDays, hasMultiDayJourney, nextUnstartedDay, isMultiDayComplete, article } from '../src/heart/multiDay';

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
async function freshLibrary(): Promise<LibraryStore> {
  const db = memoryDb();
  await new Repository(db).init(POSTS);
  return new LibraryStore(db);
}

describe('multiDay helper (src/heart/multiDay.ts, Round 3)', () => {
  it('never fabricates a day: an unknown/empty topic has zero days and no journey', () => {
    expect(multiDayDays('this-topic-does-not-exist')).toEqual([]);
    expect(hasMultiDayJourney('this-topic-does-not-exist')).toBe(false);
  });

  it('nextUnstartedDay / isMultiDayComplete reflect progress honestly', () => {
    const days = [{ index: 0, card: { id: 'a' } as any }, { index: 1, card: { id: 'b' } as any }];
    expect(nextUnstartedDay(days, null)?.index).toBe(0);
    expect(isMultiDayComplete(days, null)).toBe(false);
    expect(nextUnstartedDay(days, { topicId: 't', startedAt: 0, completedDays: [0], lastActivityAt: 0 })?.index).toBe(1);
    expect(isMultiDayComplete(days, { topicId: 't', startedAt: 0, completedDays: [0, 1], lastActivityAt: 0 })).toBe(true);
  });

  it('an empty days list is never reported complete, even with no progress row', () => {
    expect(isMultiDayComplete([], null)).toBe(false);
  });

  it('article() picks "A"/"An" by how the number is actually spoken', () => {
    expect(article(5)).toBe('A'); // "five"
    expect(article(8)).toBe('An'); // "eight"
    expect(article(10)).toBe('A'); // "ten"
    expect(article(11)).toBe('An'); // "eleven"
    expect(article(18)).toBe('An'); // "eighteen"
    expect(article(20)).toBe('A'); // "twenty"
  });
});

describe('LibraryStore multi-day progress (Round 3)', () => {
  it('startMultiDay creates a row once; calling it again is a harmless no-op', async () => {
    const lib = await freshLibrary();
    const now = 1_700_000_000_000;
    const a = await lib.startMultiDay('fear', now);
    const b = await lib.startMultiDay('fear', now + 1000);
    expect(a.startedAt).toBe(now);
    expect(b.startedAt).toBe(now); // unchanged by the second call
    expect(a.completedDays).toEqual([]);
  });

  it('completeMultiDayDay creates the row on first use, dedupes repeats, and sorts out-of-order days', async () => {
    const lib = await freshLibrary();
    const now = 1_700_000_000_000;
    await lib.completeMultiDayDay('fear', 2, now);
    await lib.completeMultiDayDay('fear', 0, now + 1000);
    await lib.completeMultiDayDay('fear', 2, now + 2000); // repeat, must not duplicate
    const got = await lib.getMultiDay('fear');
    expect(got?.completedDays).toEqual([0, 2]);
    expect(got?.lastActivityAt).toBe(now + 2000);
  });

  it('resetMultiDay removes all progress for a topic', async () => {
    const lib = await freshLibrary();
    await lib.completeMultiDayDay('fear', 0);
    await lib.resetMultiDay('fear');
    expect(await lib.getMultiDay('fear')).toBeNull();
  });

  it('importMultiDay only ever extends local progress, never shrinks or overwrites it', async () => {
    const lib = await freshLibrary();
    await lib.completeMultiDayDay('fear', 0, 1000);
    await lib.completeMultiDayDay('fear', 1, 2000);
    const n = await lib.importMultiDay([{ topicId: 'fear', startedAt: 500, completedDays: [1, 2], lastActivityAt: 3000 }]);
    expect(n).toBe(1);
    const got = await lib.getMultiDay('fear');
    expect(got?.completedDays).toEqual([0, 1, 2]); // merged, nothing lost
  });

  it('importMultiDay creates a fresh row for a topic with no local progress yet', async () => {
    const lib = await freshLibrary();
    const n = await lib.importMultiDay([{ topicId: 'anxiety', startedAt: 100, completedDays: [0], lastActivityAt: 100 }]);
    expect(n).toBe(1);
    expect((await lib.getMultiDay('anxiety'))?.completedDays).toEqual([0]);
  });

  it('listMultiDay returns every topic with progress', async () => {
    const lib = await freshLibrary();
    await lib.completeMultiDayDay('fear', 0);
    await lib.completeMultiDayDay('anxiety', 0);
    const list = await lib.listMultiDay();
    expect(list.map((m) => m.topicId).sort()).toEqual(['anxiety', 'fear']);
  });
});
