/** Real sql.js (WASM SQLite) under Node. IndexedDB persistence is replaced by an in-memory stub (mocked). */
import fs from 'fs';
import path from 'path';
import { sqlJsAdapter, type Persistence, type SqlJsDatabase } from '../src/db/webSql';

async function open(data?: Uint8Array) {
  const dist = path.join(__dirname, '..', 'node_modules', 'sql.js', 'dist');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const init = require(path.join(dist, 'sql-wasm.js'));
  const SQL = await init({ wasmBinary: fs.readFileSync(path.join(dist, 'sql-wasm.wasm')) });
  return new SQL.Database(data) as SqlJsDatabase;
}

test('SqlDb semantics over sql.js: run/changes/lastInsertRowId/getAll/getFirst', async () => {
  const db = sqlJsAdapter(await open(), null);
  await db.execAsync('CREATE TABLE t(id INTEGER PRIMARY KEY, v TEXT)');
  const a = await db.runAsync('INSERT INTO t(v) VALUES (?)', ['a']);
  const b = await db.runAsync('INSERT INTO t(v) VALUES (?)', ['b']);
  expect([a.lastInsertRowId, b.lastInsertRowId, b.changes]).toEqual([1, 2, 1]);
  expect((await db.runAsync('UPDATE t SET v=? WHERE id>?', ['z', 0])).changes).toBe(2);
  expect(await db.getAllAsync('SELECT * FROM t ORDER BY id')).toEqual([{ id: 1, v: 'z' }, { id: 2, v: 'z' }]);
  expect(await db.getFirstAsync('SELECT * FROM t WHERE id=?', [9])).toBeNull();
});

test('snapshots persist (debounced + flush) and reload into a fresh database', async () => {
  let saved: Uint8Array | null = null;
  const persist: Persistence = { load: async () => saved, save: async (b) => { saved = b; } };
  const db = sqlJsAdapter(await open(), persist, 10);
  await db.execAsync('CREATE TABLE n(x TEXT)');
  await db.runAsync('INSERT INTO n VALUES (?)', ['kept']);
  await db.flush();
  expect(saved).not.toBeNull();
  const again = sqlJsAdapter(await open(saved!), persist);
  expect(await again.getAllAsync('SELECT x FROM n')).toEqual([{ x: 'kept' }]);
});

test('the real Repository migrates and round-trips posts on sql.js (the web storage engine)', async () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Repository } = require('../src/db/repository');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { POSTS } = require('../src/data/posts');
  const repo = new Repository(sqlJsAdapter(await open(), null));
  await repo.init(POSTS);
  const loaded = await repo.loadPosts();
  expect(loaded.length).toBe(POSTS.length);
});
