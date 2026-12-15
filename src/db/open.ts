import * as SQLite from 'expo-sqlite';
import { POSTS } from '../data/posts';
import { Repository } from './repository';
import type { SqlDb } from './types';
import { LibraryStore } from './library';
import { LocalPrayerWall } from '../prayer/store';

function adapt(db: SQLite.SQLiteDatabase): SqlDb {
  return {
    execAsync: (sql) => db.execAsync(sql),
    runAsync: (sql, p = []) => db.runAsync(sql, p),
    getAllAsync: <T,>(sql: string, p: (string | number | null)[] = []) => db.getAllAsync<T>(sql, p),
    getFirstAsync: <T,>(sql: string, p: (string | number | null)[] = []) => db.getFirstAsync<T>(sql, p),
  };
}

let repo: Promise<Repository> | null = null;

/** Opens the on-device database and seeds the sample catalog. Safe to call repeatedly. */
export function getRepository(): Promise<Repository> {
  if (!repo) {
    repo = (async () => {
      const db = await SQLite.openDatabaseAsync('faithscroll.db');
      const r = new Repository(adapt(db));
      await r.init(POSTS);
      return r;
    })().catch((e) => { repo = null; throw e; }); // audit PR-05: a failed open must not be cached forever
  }
  return repo;
}

export interface Stores { repo: Repository; library: LibraryStore; wall: LocalPrayerWall }
let stores: Promise<Stores> | null = null;

/** All on-device stores, sharing one database connection. Demo prayer requests are seeded (and labelled) once. */
export function getStores(): Promise<Stores> {
  if (!stores) {
    stores = (async () => {
      const repo = await getRepository();
      const wall = new LocalPrayerWall(repo.db);
      await wall.seedDemo();
      return { repo, library: new LibraryStore(repo.db), wall };
    })().catch((e) => { stores = null; throw e; });
  }
  return stores;
}
