// Real SQL via Node's built-in SQLite, adapted to the same interface expo-sqlite satisfies.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import { Repository } from '../src/db/repository';
import type { SqlDb } from '../src/db/types';
import { POSTS } from '../src/data/posts';

function memoryDb(): SqlDb {
  const db = new DatabaseSync(':memory:');
  return {
    execAsync: async (sql) => void db.exec(sql),
    runAsync: async (sql, p = []) => {
      const r = db.prepare(sql).run(...p);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    getAllAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => db.prepare(sql).all(...p) as T[],
    getFirstAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => (db.prepare(sql).get(...p) as T) ?? null,
  };
}

describe('Scripture links persistence (audit PR-01)', () => {
  const links = [{ reference: 'Romans 8:28', relation: 'direct' as const }, { reference: 'John 3:16', relation: 'thematic' as const, note: 'Same theme' }];
  const seed = POSTS.map((p, i) => (i === 0 ? { ...p, scriptureLinks: links } : p));
  it('round-trips bundled scriptureLinks through SQLite', async () => {
    const repo = new Repository(memoryDb());
    await repo.init(seed);
    const loaded = await repo.loadPosts();
    expect(loaded[0].scriptureLinks).toEqual(links);
    expect(loaded[1].scriptureLinks).toBeUndefined();
  });
  it('reseeds an install created at schema v4 so links appear without a manual reset', async () => {
    const db = memoryDb();
    const repo = new Repository(db);
    await repo.init(POSTS);
    await db.execAsync("UPDATE posts SET links_json = NULL");
    await db.runAsync("DELETE FROM prefs WHERE key = 'content_version'");
    await repo.init(seed);
    expect((await repo.loadPosts())[0].scriptureLinks).toEqual(links);
  });
  it('refuses to open a database written by a newer app build', async () => {
    const db = memoryDb();
    await db.execAsync('PRAGMA user_version = 99');
    await expect(new Repository(db).init(POSTS)).rejects.toThrow(/newer/);
  });
});

describe('Repository (SQLite)', () => {
  it('seeds the catalog and returns it intact and ordered', async () => {
    const repo = new Repository(memoryDb());
    await repo.init(POSTS);
    const loaded = await repo.loadPosts();
    expect(loaded).toHaveLength(POSTS.length);
    expect(loaded.map((p) => p.id)).toEqual(POSTS.map((p) => p.id));
    expect(loaded[0].pack.prayer).toBe(POSTS[0].pack.prayer);
    expect(loaded[0].media).toEqual(POSTS[0].media);
  });
  it('seeding twice is idempotent', async () => {
    const db = memoryDb();
    const repo = new Repository(db);
    await repo.init(POSTS);
    await repo.init(POSTS);
    expect(await repo.countPosts()).toBe(POSTS.length);
  });
  it('persists local demo state per post and preserves it across reseed', async () => {
    const db = memoryDb();
    const repo = new Repository(db);
    await repo.init(POSTS);
    await repo.setUserState('capernaum', { liked: true });
    await repo.setUserState('capernaum', { saved: true });
    expect((await repo.getUserStates()).capernaum).toEqual({ liked: true, saved: true });
    await repo.setUserState('capernaum', { liked: false });
    expect((await repo.getUserStates()).capernaum).toEqual({ liked: false, saved: true });
    await db.runAsync("DELETE FROM prefs WHERE key='content_version'");
    await repo.init(POSTS);
    expect((await repo.getUserStates()).capernaum.saved).toBe(true);
  });
  it('stores demo comments newest-first, ignores blanks, and keeps them out of Bible notes', async () => {
    const repo = new Repository(memoryDb());
    await repo.init(POSTS);
    await repo.addComment('cana', 'first');
    await repo.addComment('cana', '   ');
    await repo.addComment('cana', 'second');
    expect((await repo.listComments('cana')).map((n) => n.body)).toEqual(['second', 'first']);
    expect(await repo.listComments('jericho')).toEqual([]);
    expect(await repo.searchNotes()).toEqual([]);
  });
  it('stores preferences', async () => {
    const repo = new Repository(memoryDb());
    await repo.init(POSTS);
    await repo.setPref('muted', '1');
    await repo.setPref('muted', '0');
    expect(await repo.getPref('muted')).toBe('0');
    expect(await repo.getPref('nope')).toBeNull();
  });
});

describe('erase all personal data', () => {
  it('removes notes, states, history, reflections, prayers and every preference, and keeps the shipped catalog', async () => {
    const { LibraryStore } = require('../src/db/library');
    const db = memoryDb();
    const repo = new Repository(db);
    await repo.init(POSTS);
    const lib = new LibraryStore(db);
    await repo.setPref('p6.feedPost', POSTS[3].id);
    await repo.setPref('appearance', 'dark');
    await repo.setUserState(POSTS[0].id, { liked: true, saved: true });
    await lib.recordView(POSTS[0].id, Date.now());
    await lib.savePrayer(POSTS[0].pack.id);
    await lib.createReflection({ kind: 'free', prompt: 'p', body: 'private words' });
    await repo.eraseAllPersonalData();
    expect(await repo.getPref('p6.feedPost')).toBeNull();
    expect(await repo.getPref('appearance')).toBeNull();
    expect(await repo.getUserStates()).toEqual({});
    expect(await lib.listHistory()).toEqual([]);
    expect(await lib.savedPrayers()).toEqual([]);
    expect(await lib.listReflections()).toEqual([]);
    expect((await repo.loadPosts()).length).toBe(POSTS.length); // the catalog is not personal data
  });
});
