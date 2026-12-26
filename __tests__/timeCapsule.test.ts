// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import { Repository, PERSONAL_TABLES } from '../src/db/repository';
import { LibraryStore } from '../src/db/library';
import type { SqlDb } from '../src/db/types';
import { POSTS } from '../src/data/posts';
import { buildLibraryBackup, parseLibraryBackup } from '../src/library/backup';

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

const DAY = 24 * 60 * 60 * 1000;

describe('Spiritual Time Capsule (docs/32 Phase 7)', () => {
  it('seals a capsule in the future and will not open it early', async () => {
    const lib = await freshLibrary();
    const now = 1_700_000_000_000;
    const entry = await lib.createCapsule({ title: 'To myself next year', body: 'Remember this season.', unlockAt: now + 365 * DAY }, now);
    await lib.openCapsule(entry.uid, now + DAY); // far before unlockAt
    const [got] = await lib.listCapsules();
    expect(got.openedAt).toBeNull();
  });

  it('opens only once the unlock date has passed, and never re-dates on a second call', async () => {
    const lib = await freshLibrary();
    const now = 1_700_000_000_000;
    const entry = await lib.createCapsule({ title: 'Soon', body: 'Hello future me.', unlockAt: now + 10 }, now);
    await lib.openCapsule(entry.uid, now + 10); // exactly at unlock
    const first = (await lib.listCapsules())[0];
    expect(first.openedAt).toBe(now + 10);
    await lib.openCapsule(entry.uid, now + 10_000); // replay far later
    const second = (await lib.listCapsules())[0];
    expect(second.openedAt).toBe(now + 10); // unchanged (coalesce)
  });

  it('openCapsuleEarly opens a still-sealed capsule and records that it was opened early (Round 3)', async () => {
    const lib = await freshLibrary();
    const now = 1_700_000_000_000;
    const entry = await lib.createCapsule({ title: 'To myself next year', body: 'Remember this season.', unlockAt: now + 365 * DAY }, now);
    await lib.openCapsuleEarly(entry.uid, now + DAY);
    const got = (await lib.listCapsules())[0];
    expect(got.openedAt).toBe(now + DAY);
    expect(got.openedEarly).toBe(true);
    expect(got.unlockAt).toBe(now + 365 * DAY); // the original seal date is preserved, not rewritten
  });

  it('openCapsuleEarly never re-dates or un-sets openedEarly on replay, and a normal on-time open is never marked early', async () => {
    const lib = await freshLibrary();
    const now = 1_700_000_000_000;
    const early = await lib.createCapsule({ title: 'A', body: 'a', unlockAt: now + 365 * DAY }, now);
    await lib.openCapsuleEarly(early.uid, now + DAY);
    await lib.openCapsuleEarly(early.uid, now + 10 * DAY); // replay later
    const gotEarly = (await lib.listCapsules()).find((c) => c.uid === early.uid)!;
    expect(gotEarly.openedAt).toBe(now + DAY); // unchanged (coalesce)
    expect(gotEarly.openedEarly).toBe(true);

    const onTime = await lib.createCapsule({ title: 'B', body: 'b', unlockAt: now + 10 }, now);
    await lib.openCapsule(onTime.uid, now + 10);
    const gotOnTime = (await lib.listCapsules()).find((c) => c.uid === onTime.uid)!;
    expect(gotOnTime.openedEarly).toBe(false);
  });

  it('rejects an empty body, an empty title, and a past or present unlock date', async () => {
    const lib = await freshLibrary();
    const now = 1_700_000_000_000;
    await expect(lib.createCapsule({ title: '', body: 'x', unlockAt: now + DAY }, now)).rejects.toThrow();
    await expect(lib.createCapsule({ title: 'x', body: '   ', unlockAt: now + DAY }, now)).rejects.toThrow();
    await expect(lib.createCapsule({ title: 'x', body: 'y', unlockAt: now }, now)).rejects.toThrow();
    await expect(lib.createCapsule({ title: 'x', body: 'y', unlockAt: now - DAY }, now)).rejects.toThrow();
  });

  it('carries an optional Scripture reference through unchanged', async () => {
    const lib = await freshLibrary();
    const now = 1_700_000_000_000;
    const entry = await lib.createCapsule({ title: 'x', body: 'y', scriptureRef: 'Philippians 1:6', unlockAt: now + DAY }, now);
    expect((await lib.listCapsules())[0].scriptureRef).toBe('Philippians 1:6');
  });

  it('merge-imports by uid without ever overwriting a local copy', async () => {
    const lib = await freshLibrary();
    const now = 1_700_000_000_000;
    const local = await lib.createCapsule({ title: 'Local', body: 'Mine already.', unlockAt: now + DAY }, now);
    const incoming = [
      { ...local, body: 'A restored copy should not replace the local one.' },
      { uid: 'brand-new', title: 'Restored', body: 'From a backup.', scriptureRef: null, unlockAt: now + DAY, createdAt: now, openedAt: null, openedEarly: false },
    ];
    const n = await lib.importCapsules(incoming);
    expect(n).toBe(1); // only the genuinely new one
    const list = await lib.listCapsules();
    expect(list.find((c) => c.uid === local.uid)!.body).toBe('Mine already.');
    expect(list.find((c) => c.uid === 'brand-new')).toBeTruthy();
  });

  it('deletes a capsule outright', async () => {
    const lib = await freshLibrary();
    const now = 1_700_000_000_000;
    const entry = await lib.createCapsule({ title: 'x', body: 'y', unlockAt: now + DAY }, now);
    await lib.deleteCapsule(entry.uid);
    expect(await lib.listCapsules()).toEqual([]);
  });

  it('round-trips through the full library backup/restore format', async () => {
    const lib = await freshLibrary();
    const now = 1_700_000_000_000;
    await lib.createCapsule({ title: 'Backed up', body: 'Keep me safe.', scriptureRef: 'Psalm 23:1', unlockAt: now + DAY }, now);
    const timeCapsule = await lib.listCapsules();
    const json = buildLibraryBackup({ notes: [], reflections: [], savedPrayers: [], savedPosts: [], daily: [], myPrayerRequests: [], timeCapsule });
    const restored = parseLibraryBackup(json);
    expect(restored.timeCapsule).toHaveLength(1);
    expect(restored.timeCapsule![0].title).toBe('Backed up');
    expect(restored.timeCapsule![0].scriptureRef).toBe('Psalm 23:1');
  });

  it('an older backup with no timeCapsule field restores fine (optional field)', () => {
    const json = JSON.stringify({ format: 'faithscroll-library', version: 1, notes: [], reflections: [], savedPrayers: [], savedPosts: [], daily: [], myPrayerRequests: [] });
    const restored = parseLibraryBackup(json);
    expect(restored.timeCapsule).toEqual([]);
  });

  it('is in the personal-data table list so "delete all my data" actually erases it', () => {
    expect(PERSONAL_TABLES).toContain('time_capsule_entries');
  });
});
