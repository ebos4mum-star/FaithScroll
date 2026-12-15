import type { SqlDb } from './types';
import { indexedDbPersistence, sqlJsAdapter } from './webSql';

/** Web: SQLite compiled to WebAssembly (sql.js), persisted to this browser's IndexedDB. Needs no special HTTP headers. */
export async function openDatabase(): Promise<SqlDb> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const init = require('sql.js/dist/sql-wasm-browser.js') as (cfg: { locateFile: (f: string) => string }) => Promise<{ Database: new (data?: Uint8Array) => never }>;
  const SQL = await init({ locateFile: () => '/sql-wasm.wasm' });
  const persist = indexedDbPersistence();
  const saved = await persist.load().catch(() => null);
  const adapter = sqlJsAdapter(new SQL.Database(saved ?? undefined), persist);
  if (typeof document !== 'undefined') {
    const flush = () => { void adapter.flush(); };
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
    window.addEventListener('pagehide', flush);
  }
  return adapter;
}
