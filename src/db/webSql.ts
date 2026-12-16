import type { SqlDb } from './types';

/** The slice of sql.js we use (kept structural so tests can drive it with the real library under Node). */
export interface SqlJsDatabase {
  exec(sql: string): unknown;
  run(sql: string, params?: (string | number | null)[]): unknown;
  prepare(sql: string): { bind(p?: unknown[]): boolean; step(): boolean; getAsObject(): Record<string, unknown>; free(): void };
  getRowsModified(): number;
  export(): Uint8Array;
}
import { isWiping } from '../web/wipeState';
export interface Persistence { load(): Promise<Uint8Array | null>; save(bytes: Uint8Array): Promise<void> }

/** SqlDb over sql.js. Writes schedule a debounced snapshot to `persist`; `flush()` forces one (used on page hide). */
export function sqlJsAdapter(db: SqlJsDatabase, persist: Persistence | null, debounceMs = 400): SqlDb & { flush(): Promise<void> } {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let chain: Promise<void> = Promise.resolve();
  const save = () => { timer = null; if (isWiping()) return chain; const bytes = db.export(); chain = chain.then(() => persist?.save(bytes)).catch(() => {}); return chain; };
  const dirty = () => { if (!persist || isWiping()) return; if (timer) clearTimeout(timer); timer = setTimeout(save, debounceMs); };
  const all = <T,>(sql: string, p: (string | number | null)[] = []): T[] => {
    const st = db.prepare(sql);
    try { st.bind(p); const out: T[] = []; while (st.step()) out.push(st.getAsObject() as T); return out; } finally { st.free(); }
  };
  return {
    async execAsync(sql) { db.exec(sql); dirty(); },
    async runAsync(sql, p = []) {
      db.run(sql, p);
      const changes = db.getRowsModified();
      const id = all<{ i: number }>('SELECT last_insert_rowid() AS i')[0]?.i ?? 0;
      dirty();
      return { lastInsertRowId: Number(id), changes };
    },
    async getAllAsync<T>(sql: string, p: (string | number | null)[] = []) { return all<T>(sql, p); },
    async getFirstAsync<T>(sql: string, p: (string | number | null)[] = []) { return all<T>(sql, p)[0] ?? null; },
    async flush() { if (timer) clearTimeout(timer); if (persist) await save(); },
  };
}

/** IndexedDB persistence of the database file. Private data never leaves this browser profile. */
export function indexedDbPersistence(name = 'faithscroll', key = 'db'): Persistence {
  const open = () => new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open(name, 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const tx = async <T,>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>) => { const d = await open(); return new Promise<T>((ok, no) => { const r = fn(d.transaction('files', mode).objectStore('files')); r.onsuccess = () => { ok(r.result); d.close(); }; r.onerror = () => { no(r.error); d.close(); }; }); };
  return {
    async load() { const v = await tx<unknown>('readonly', (s) => s.get(key)); return v instanceof Uint8Array ? v : v instanceof ArrayBuffer ? new Uint8Array(v) : null; },
    async save(bytes) { await tx('readwrite', (s) => s.put(bytes, key)); },
  };
}
