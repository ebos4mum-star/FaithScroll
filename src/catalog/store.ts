import type { SqlDb } from '../db/types';
import type { EventReview, Post } from '../types';
import type { TriviaQuestion } from '../data/trivia';
import type { EncouragementCard } from '../heart/cards';
import type { ItemKind } from './types';

export interface CatalogState { version: number; setHash: string | null; checkedAt: number | null }

/** On-device cache of downloaded catalog items. Bundled content is never modified; synced items overlay it. */
export class CatalogStore {
  constructor(private readonly db: SqlDb) {}

  async state(): Promise<CatalogState> {
    const get = async (k: string) => (await this.db.getFirstAsync<{ value: string }>('SELECT value FROM prefs WHERE key = ?', [k]))?.value ?? null;
    return { version: Number((await get('catalog.version')) ?? 0), setHash: await get('catalog.set_hash'), checkedAt: (await get('catalog.checked_at')) ? Number(await get('catalog.checked_at')) : null };
  }
  async markChecked(now: number): Promise<void> {
    await this.db.runAsync('INSERT OR REPLACE INTO prefs (key, value) VALUES (?, ?)', ['catalog.checked_at', String(now)]);
  }
  async hashes(): Promise<Map<string, string>> {
    const rows = await this.db.getAllAsync<{ kind: string; id: string; hash: string }>('SELECT kind, id, hash FROM catalog_items WHERE removed = 0');
    return new Map(rows.map((r) => [`${r.kind}:${r.id}`, r.hash]));
  }

  /** Applies a verified delta atomically: all rows and the new version/set-hash commit together, or none do. */
  async apply(d: { version: number; setHash: string; now: number; upserts: { kind: ItemKind; id: string; hash: string; body: string }[]; removed: { kind: ItemKind; id: string }[] }): Promise<void> {
    await this.db.execAsync('BEGIN');
    try {
      const keep = new Set(d.upserts.map((u) => `${u.kind}:${u.id}`));
      for (const u of d.upserts) {
        await this.db.runAsync('INSERT OR REPLACE INTO catalog_items (kind, id, hash, version, body, removed, updated_at) VALUES (?,?,?,?,?,0,?)', [u.kind, u.id, u.hash, d.version, u.body, d.now]);
      }
      for (const r of d.removed) {
        if (keep.has(`${r.kind}:${r.id}`)) continue;
        await this.db.runAsync('INSERT OR REPLACE INTO catalog_items (kind, id, hash, version, body, removed, updated_at) VALUES (?,?,?,?,NULL,1,?)', [r.kind, r.id, 'removed', d.version, d.now]);
      }
      const set = (k: string, v: string) => this.db.runAsync('INSERT OR REPLACE INTO prefs (key, value) VALUES (?, ?)', [k, v]);
      await set('catalog.version', String(d.version)); await set('catalog.set_hash', d.setHash); await set('catalog.checked_at', String(d.now));
      await this.db.execAsync('COMMIT');
    } catch (e) {
      await this.db.execAsync('ROLLBACK');
      throw e;
    }
  }

  async posts(): Promise<Post[]> {
    const rows = await this.db.getAllAsync<{ body: string }>("SELECT body FROM catalog_items WHERE kind = 'post' AND removed = 0 ORDER BY id");
    return rows.map((r) => (JSON.parse(r.body) as { post: Post }).post);
  }
  async trivia(): Promise<TriviaQuestion[]> {
    const rows = await this.db.getAllAsync<{ body: string }>("SELECT body FROM catalog_items WHERE kind = 'trivia' AND removed = 0 ORDER BY id");
    return rows.map((r) => (JSON.parse(r.body) as { question: TriviaQuestion }).question);
  }
  /** Item 3 — Walk Through the Bible's catalog-delivered reviewer sign-offs, by canonical event id. */
  async eventReviews(): Promise<Record<string, EventReview>> {
    const rows = await this.db.getAllAsync<{ body: string }>("SELECT body FROM catalog_items WHERE kind = 'event-review' AND removed = 0 ORDER BY id");
    const out: Record<string, EventReview> = {};
    for (const r of rows) { const { id, review } = JSON.parse(r.body) as { id: string; review: EventReview }; out[id] = review; }
    return out;
  }
  /** Item 3 — For Your Heart's catalog-delivered cards (full content, since draft cards are dev-only in the bundle). */
  async cards(): Promise<EncouragementCard[]> {
    const rows = await this.db.getAllAsync<{ body: string }>("SELECT body FROM catalog_items WHERE kind = 'card' AND removed = 0 ORDER BY id");
    return rows.map((r) => (JSON.parse(r.body) as { card: EncouragementCard }).card);
  }
  async removedIds(kind: ItemKind): Promise<Set<string>> {
    const rows = await this.db.getAllAsync<{ id: string }>('SELECT id FROM catalog_items WHERE kind = ? AND removed = 1', [kind]);
    return new Set(rows.map((r) => r.id));
  }
}
