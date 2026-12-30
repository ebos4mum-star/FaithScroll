import { CONSENT_PROVIDERS, clearEmbedConsent, hasEmbedConsent, setEmbedConsent, subscribeEmbedConsent } from '../src/media/embedConsent';
import { isWiping, resetWipeForTests, beginWipe } from '../src/web/wipeState';
import { savePosition } from '../src/feed/position';
import { sqlJsAdapter, type Persistence, type SqlJsDatabase } from '../src/db/webSql';
import fs from 'fs';
import path from 'path';

const store: Record<string, string> = {};
beforeAll(() => {
  (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; } };
});
beforeEach(() => { resetWipeForTests(); for (const k of Object.keys(store)) delete store[k]; });

describe('video provider choices', () => {
  it('are remembered per provider, can be revoked one at a time, and notify listeners so a playing page reacts', () => {
    let calls = 0;
    const off = subscribeEmbedConsent(() => { calls++; });
    setEmbedConsent('youtube', true);
    expect(hasEmbedConsent('youtube')).toBe(true);
    expect(hasEmbedConsent('tiktok')).toBe(false); // no repeated prompt for youtube, nothing assumed for the others
    setEmbedConsent('tiktok', true);
    setEmbedConsent('youtube', false);
    expect([hasEmbedConsent('youtube'), hasEmbedConsent('tiktok')]).toEqual([false, true]);
    clearEmbedConsent();
    expect(CONSENT_PROVIDERS.some((p) => hasEmbedConsent(p.id))).toBe(false);
    expect(calls).toBe(4);
    off();
    setEmbedConsent('youtube', true);
    expect(calls).toBe(4);
  });
});

describe('while personal data is being cleared, nothing is written back', () => {
  it('blocks consent and feed-position writes', () => {
    beginWipe();
    expect(isWiping()).toBe(true);
    setEmbedConsent('youtube', true);
    savePosition(null, 'some-post');
    expect(Object.keys(store)).toEqual([]);
  });
  it('blocks the database snapshot, including the one taken when the page hides', async () => {
    const dist = path.join(__dirname, '..', 'node_modules', 'sql.js', 'dist');
    const init = require(path.join(dist, 'sql-wasm.js'));
    const SQL = await init({ wasmBinary: fs.readFileSync(path.join(dist, 'sql-wasm.wasm')) });
    let saves = 0;
    const persist: Persistence = { load: async () => null, save: async () => { saves++; } };
    const db = sqlJsAdapter(new SQL.Database() as SqlJsDatabase, persist, 5);
    await db.execAsync('CREATE TABLE n(x TEXT)');
    await db.flush();
    const before = saves;
    expect(before).toBeGreaterThan(0);
    beginWipe();
    await db.runAsync('INSERT INTO n VALUES (?)', ['old private data']);
    await db.flush();
    await new Promise((r) => setTimeout(r, 30));
    expect(saves).toBe(before);
  });
});
