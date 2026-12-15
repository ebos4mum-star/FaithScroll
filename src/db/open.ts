import * as SQLite from 'expo-sqlite';
import { POSTS } from '../data/posts';
import { Repository } from './repository';
import type { SqlDb } from './types';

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
    })();
  }
  return repo;
}
