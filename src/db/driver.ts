import * as SQLite from 'expo-sqlite';
import type { SqlDb } from './types';

/** Native (iOS/Android): expo-sqlite. The web build uses driver.web.ts (sql.js persisted in IndexedDB). */
export async function openDatabase(): Promise<SqlDb> {
  const db = await SQLite.openDatabaseAsync('faithscroll.db');
  return {
    execAsync: (sql) => db.execAsync(sql),
    runAsync: (sql, p = []) => db.runAsync(sql, p),
    getAllAsync: <T,>(sql: string, p: (string | number | null)[] = []) => db.getAllAsync<T>(sql, p),
    getFirstAsync: <T,>(sql: string, p: (string | number | null)[] = []) => db.getFirstAsync<T>(sql, p),
  };
}
