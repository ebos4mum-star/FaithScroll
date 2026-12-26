import type { SqlDb } from './types';
import { IS_PREVIEW } from '../web/preview';
import { indexedDbPersistence, sqlJsAdapter } from './webSql';

/** Web: SQLite compiled to WebAssembly (sql.js), persisted to this browser's IndexedDB. Needs no special HTTP headers. */
export async function openDatabase(): Promise<SqlDb> {
  // Private preview only: the viewer frame forbids WebAssembly, so use the pure-JavaScript build of the same library and
  // tolerate missing browser storage (the preview then keeps its data for this visit only).
  type Init = (cfg: { locateFile: (f: string) => string }) => Promise<{ Database: new (data?: Uint8Array) => never }>;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const init = (IS_PREVIEW ? require('sql.js/dist/sql-asm.js') : require('sql.js/dist/sql-wasm-browser.js')) as Init;
  const SQL = await init({ locateFile: () => '/sql-wasm.wasm' });
  let persist: ReturnType<typeof indexedDbPersistence> | null = null;
  try { persist = indexedDbPersistence(); } catch { persist = null; }
  const saved = persist ? await persist.load().catch(() => null) : null;
  if (IS_PREVIEW && saved === null) persist = null;
  const adapter = sqlJsAdapter(new SQL.Database(saved ?? undefined), persist);
  if (typeof document !== 'undefined') {
    const flush = () => { void adapter.flush(); };
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
    window.addEventListener('pagehide', flush);
  }
  return adapter;
}
