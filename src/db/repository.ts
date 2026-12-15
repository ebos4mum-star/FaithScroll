import type { LocationPack, Post, ProviderId, MediaFormat } from '../types';
import { CONTENT_VERSION, migrate } from './schema';
import type { SqlDb } from './types';

export interface UserState {
  liked: boolean;
  saved: boolean;
}

interface PostRow {
  id: string;
  provider: ProviderId;
  format: MediaFormat;
  media_id: string;
  media_url: string;
  title: string;
  creator_name: string;
  creator_url: string | null;
  source_platform: string;
  biblical_location: string | null;
  verification_status: 'oembed-verified' | 'unverified';
  verification_checked_on: string;
  verification_method: string;
  pack_json: string;
}

export class Repository {
  constructor(private readonly db: SqlDb) {}

  /** Create schema and (re)seed content when CONTENT_VERSION changes. User tables are never touched. */
  async init(seed: Post[]): Promise<void> {
    await migrate(this.db);
    const current = await this.getPref('content_version');
    if (current === String(CONTENT_VERSION) && (await this.countPosts()) === seed.length) return;
    await this.db.execAsync('BEGIN');
    try {
      await this.db.execAsync('DELETE FROM posts; DELETE FROM location_packs;');
      const packs = new Map<string, LocationPack>();
      seed.forEach((p) => packs.set(p.pack.id, p.pack));
      for (const pack of packs.values()) {
        await this.db.runAsync('INSERT INTO location_packs (id, json) VALUES (?, ?)', [pack.id, JSON.stringify(pack)]);
      }
      let pos = 0;
      for (const p of seed) {
        await this.db.runAsync(
          `INSERT INTO posts (id, position, provider, format, media_id, media_url, title, creator_name, creator_url,
             source_platform, biblical_location, verification_status, verification_checked_on, verification_method, pack_id)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
          [p.id, pos++, p.media.provider, p.media.format, p.media.id, p.media.url, p.title, p.creator.name,
           p.creator.profileUrl ?? null, p.sourcePlatform, p.biblicalLocation, p.verification.status,
           p.verification.checkedOn, p.verification.method, p.pack.id],
        );
      }
      await this.setPref('content_version', String(CONTENT_VERSION));
      await this.db.execAsync('COMMIT');
    } catch (e) {
      await this.db.execAsync('ROLLBACK');
      throw e;
    }
  }

  async countPosts(): Promise<number> {
    const r = await this.db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM posts');
    return r?.n ?? 0;
  }

  async loadPosts(): Promise<Post[]> {
    const rows = await this.db.getAllAsync<PostRow>(
      `SELECT p.*, l.json AS pack_json FROM posts p JOIN location_packs l ON l.id = p.pack_id ORDER BY p.position`,
    );
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      media: { provider: r.provider, format: r.format, id: r.media_id, url: r.media_url },
      creator: { name: r.creator_name, profileUrl: r.creator_url ?? undefined },
      sourcePlatform: r.source_platform,
      verification: { status: r.verification_status, checkedOn: r.verification_checked_on, method: r.verification_method },
      biblicalLocation: r.biblical_location,
      pack: JSON.parse(r.pack_json) as LocationPack,
    }));
  }

  async getUserStates(): Promise<Record<string, UserState>> {
    const rows = await this.db.getAllAsync<{ post_id: string; liked: number; saved: number }>('SELECT * FROM user_state');
    return Object.fromEntries(rows.map((r) => [r.post_id, { liked: !!r.liked, saved: !!r.saved }]));
  }

  async setUserState(postId: string, patch: Partial<UserState>): Promise<UserState> {
    const cur = (await this.db.getFirstAsync<{ liked: number; saved: number }>('SELECT liked, saved FROM user_state WHERE post_id = ?', [postId])) ?? { liked: 0, saved: 0 };
    const next = { liked: patch.liked ?? !!cur.liked, saved: patch.saved ?? !!cur.saved };
    await this.db.runAsync(
      `INSERT INTO user_state (post_id, liked, saved, updated_at) VALUES (?,?,?,?)
       ON CONFLICT(post_id) DO UPDATE SET liked=excluded.liked, saved=excluded.saved, updated_at=excluded.updated_at`,
      [postId, next.liked ? 1 : 0, next.saved ? 1 : 0, Date.now()],
    );
    return next;
  }

  async addNote(postId: string, body: string): Promise<void> {
    const text = body.trim();
    if (!text) return;
    await this.db.runAsync('INSERT INTO local_notes (post_id, body, created_at) VALUES (?,?,?)', [postId, text, Date.now()]);
  }

  async listNotes(postId: string): Promise<{ id: number; body: string; createdAt: number }[]> {
    const rows = await this.db.getAllAsync<{ id: number; body: string; created_at: number }>(
      'SELECT id, body, created_at FROM local_notes WHERE post_id = ? ORDER BY id DESC',
      [postId],
    );
    return rows.map((r) => ({ id: r.id, body: r.body, createdAt: r.created_at }));
  }

  async getPref(key: string): Promise<string | null> {
    const r = await this.db.getFirstAsync<{ value: string }>('SELECT value FROM prefs WHERE key = ?', [key]);
    return r?.value ?? null;
  }

  async setPref(key: string, value: string): Promise<void> {
    await this.db.runAsync('INSERT INTO prefs (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', [key, value]);
  }
}
