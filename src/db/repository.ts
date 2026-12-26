import type { AuthorizedVideo, CoverImage, LocationPack, Post, ProviderId, MediaFormat, ScriptureLink } from '../types';
import { contentKey, migrate } from './schema';
import { CatalogStore } from '../catalog/store';
import type { TriviaQuestion } from '../data/trivia';
import { DEV_TRIVIA, OWNER_TRIVIA } from '../data/posts';
import type { SqlDb } from './types';
import type { NoteFacets, NoteQuery, NoteRecord, PostSnapshot } from '../notes/types';
import { newUid } from '../notes/snapshot';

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
  links_json: string | null;
  slides_json: string | null;
  video_json: string | null;
}

/** Every table that holds something the person created or a preference they chose. Catalog tables are not listed. */
export const PERSONAL_TABLES = ['user_state', 'local_notes', 'prefs', 'bible_notes', 'view_history', 'trivia_answers', 'saved_prayers', 'reflections', 'daily_progress', 'prayer_requests', 'prayer_prayed', 'prayer_encouragements', 'time_capsule_entries', 'heart_multiday_progress'] as const;

export class Repository {
  constructor(readonly db: SqlDb) {}

  /**
   * Deletes everything personal: notes, likes and saves, viewing history, trivia answers, saved prayers, reflections, Daily Faith progress,
   * the person's own prayer requests, and all preferences (including the saved feed position). The shipped catalog (posts, packs) stays.
   */
  async eraseAllPersonalData(): Promise<void> {
    await this.db.execAsync('BEGIN');
    try {
      const have = new Set((await this.db.getAllAsync<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table'")).map((r) => r.name));
      for (const t of PERSONAL_TABLES) if (have.has(t)) await this.db.execAsync(`DELETE FROM ${t}`);
      await this.db.execAsync('COMMIT');
    } catch (e) { await this.db.execAsync('ROLLBACK').catch(() => {}); throw e; }
  }

  /** Create schema and (re)seed content when CONTENT_VERSION changes. User tables are never touched. */
  async init(seed: Post[]): Promise<void> {
    await migrate(this.db);
    const current = await this.getPref('content_version');
    const key = contentKey(seed);
    if (current === key && (await this.countPosts()) === seed.length) return;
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
             source_platform, biblical_location, verification_status, verification_checked_on, verification_method, pack_id, links_json, slides_json, video_json)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
          [p.id, pos++, p.media.provider, p.media.format, p.media.id, p.media.url, p.title, p.creator.name,
           p.creator.profileUrl ?? null, p.sourcePlatform, p.biblicalLocation, p.verification.status,
           p.verification.checkedOn, p.verification.method, p.pack.id, p.scriptureLinks?.length ? JSON.stringify(p.scriptureLinks) : null, p.slides?.length ? JSON.stringify(p.slides) : null, p.video ? JSON.stringify(p.video) : null],
        );
      }
      await this.setPref('content_version', key);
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

  /** Bundled + downloaded catalog, minus anything withdrawn. Downloaded items override bundled ones with the same id. */
  async loadPosts(): Promise<Post[]> {
    const store = new CatalogStore(this.db);
    const [bundled, extra, gone] = await Promise.all([this.loadBundledPosts(), store.posts(), store.removedIds('post')]);
    const byId = new Map(bundled.filter((p) => !gone.has(p.id)).map((p) => [p.id, p]));
    for (const p of extra) byId.set(p.id, p);
    return [...byId.values()];
  }
  async loadTrivia(): Promise<TriviaQuestion[]> {
    const store = new CatalogStore(this.db);
    const [extra, gone] = await Promise.all([store.trivia(), store.removedIds('trivia')]);
    const byId = new Map([...DEV_TRIVIA, ...OWNER_TRIVIA].filter((q) => !gone.has(q.id)).map((q) => [q.id, q]));
    for (const q of extra) byId.set(q.id, q);
    return [...byId.values()];
  }

  async loadBundledPosts(): Promise<Post[]> {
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
      ...parseLinks(r.links_json),
      ...parseSlides(r.slides_json),
      ...parseVideo(r.video_json),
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

  // ---- Comments: LOCAL DEMO ONLY (not notes, not shared, not real engagement) ----
  async addComment(postId: string, body: string): Promise<void> {
    const text = body.trim();
    if (!text) return;
    await this.db.runAsync('INSERT INTO demo_comments (post_id, body, created_at) VALUES (?,?,?)', [postId, text, Date.now()]);
  }

  async listComments(postId: string): Promise<{ id: number; body: string; createdAt: number }[]> {
    const rows = await this.db.getAllAsync<{ id: number; body: string; created_at: number }>(
      'SELECT id, body, created_at FROM demo_comments WHERE post_id = ? ORDER BY id DESC',
      [postId],
    );
    return rows.map((r) => ({ id: r.id, body: r.body, createdAt: r.created_at }));
  }

  // ---- My Bible Notes: private, durable, separate from comments ----
  async createNote(snap: PostSnapshot, body: string, topics?: string[], now = Date.now()): Promise<NoteRecord> {
    const text = body.trim();
    if (!text) throw new Error('A note cannot be empty.');
    const rec: NoteRecord = { ...snap, topics: topics ?? snap.topics, body: text, uid: newUid(), createdAt: now, updatedAt: now };
    await this.insertNote(rec);
    return rec;
  }

  private async insertNote(n: NoteRecord): Promise<void> {
    await this.db.runAsync(
      `INSERT INTO bible_notes (uid, post_id, media_key, post_title, media_provider, media_format, media_url, creator_name,
         creator_url, biblical_location, scripture_json, topics_json, body, created_at, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [n.uid, n.postId, n.mediaKey, n.postTitle, n.mediaProvider, n.mediaFormat, n.mediaUrl, n.creatorName, n.creatorUrl,
       n.biblicalLocation, JSON.stringify(n.scripture), JSON.stringify(n.topics), n.body, n.createdAt, n.updatedAt],
    );
  }

  /** Edits body/topics only. The saved post references never change; only updatedAt moves. */
  async updateNote(uid: string, patch: { body?: string; topics?: string[] }, now = Date.now()): Promise<NoteRecord | null> {
    const cur = await this.getNote(uid);
    if (!cur) return null;
    const body = (patch.body ?? cur.body).trim();
    if (!body) throw new Error('A note cannot be empty.');
    const topics = patch.topics ?? cur.topics;
    await this.db.runAsync('UPDATE bible_notes SET body = ?, topics_json = ?, updated_at = ? WHERE uid = ?', [body, JSON.stringify(topics), now, uid]);
    return { ...cur, body, topics, updatedAt: now };
  }

  async deleteNote(uid: string): Promise<boolean> {
    const r = await this.db.runAsync('DELETE FROM bible_notes WHERE uid = ?', [uid]);
    return r.changes > 0;
  }

  async getNote(uid: string): Promise<NoteRecord | null> {
    const r = await this.db.getFirstAsync<NoteRow>('SELECT * FROM bible_notes WHERE uid = ?', [uid]);
    return r ? toNote(r) : null;
  }

  async listNotesForPost(postId: string): Promise<NoteRecord[]> {
    const rows = await this.db.getAllAsync<NoteRow>('SELECT * FROM bible_notes WHERE post_id = ? ORDER BY updated_at DESC, id DESC', [postId]);
    return rows.map(toNote);
  }

  async noteCountsByPost(): Promise<Record<string, number>> {
    const rows = await this.db.getAllAsync<{ post_id: string; n: number }>('SELECT post_id, COUNT(*) AS n FROM bible_notes GROUP BY post_id');
    return Object.fromEntries(rows.map((r) => [r.post_id, r.n]));
  }

  /** All terms must match somewhere in body, title, creator, location, Scripture or topics (case-insensitive). */
  async searchNotes(q: NoteQuery = {}): Promise<NoteRecord[]> {
    const where: string[] = [];
    const args: (string | number | null)[] = [];
    for (const term of (q.text ?? '').toLowerCase().split(/\s+/).filter(Boolean)) {
      where.push(`(lower(body || ' ' || post_title || ' ' || creator_name || ' ' || coalesce(biblical_location,'') || ' ' || scripture_json || ' ' || topics_json) LIKE ? ESCAPE '\\')`);
      args.push(`%${likeEscape(term)}%`);
    }
    if (q.location) {
      where.push('biblical_location = ?');
      args.push(q.location);
    }
    if (q.scripture) {
      where.push(`scripture_json LIKE ? ESCAPE '\\'`);
      args.push(`%${likeEscape(JSON.stringify(q.scripture))}%`);
    }
    if (q.topic) {
      where.push(`lower(topics_json) LIKE ? ESCAPE '\\'`);
      args.push(`%${likeEscape(JSON.stringify(q.topic.toLowerCase()))}%`);
    }
    const sql = `SELECT * FROM bible_notes ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY updated_at DESC, id DESC`;
    return (await this.db.getAllAsync<NoteRow>(sql, args)).map(toNote);
  }

  async getNoteFacets(): Promise<NoteFacets> {
    const all = await this.searchNotes();
    const count = (vals: (string | null)[]) => {
      const m = new Map<string, number>();
      vals.forEach((v) => v && m.set(v, (m.get(v) ?? 0) + 1));
      return [...m.entries()].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
    };
    return {
      scripture: count(all.flatMap((n) => n.scripture)),
      locations: count(all.map((n) => n.biblicalLocation)),
      topics: count(all.flatMap((n) => n.topics)),
    };
  }

  async exportNotes(): Promise<NoteRecord[]> {
    return this.searchNotes();
  }

  /** Merge by uid: new notes are added; an existing note is replaced only if the incoming copy is newer. */
  async importNotes(notes: NoteRecord[]): Promise<{ added: number; updated: number; skipped: number }> {
    const res = { added: 0, updated: 0, skipped: 0 };
    await this.db.execAsync('BEGIN');
    try {
      for (const n of notes) {
        const cur = await this.getNote(n.uid);
        if (!cur) {
          await this.insertNote(n);
          res.added++;
        } else if (n.updatedAt > cur.updatedAt) {
          await this.db.runAsync('UPDATE bible_notes SET body=?, topics_json=?, updated_at=? WHERE uid=?', [n.body, JSON.stringify(n.topics), n.updatedAt, n.uid]);
          res.updated++;
        } else res.skipped++;
      }
      await this.db.execAsync('COMMIT');
    } catch (e) {
      await this.db.execAsync('ROLLBACK');
      throw e;
    }
    return res;
  }

  async prefKeys(prefix: string): Promise<string[]> {
    const rows = await this.db.getAllAsync<{ key: string }>('SELECT key FROM prefs WHERE substr(key, 1, ?) = ?', [prefix.length, prefix]);
    return rows.map((r) => r.key);
  }
  async deletePref(key: string): Promise<void> {
    await this.db.runAsync('DELETE FROM prefs WHERE key = ?', [key]);
  }
  async getPref(key: string): Promise<string | null> {
    const r = await this.db.getFirstAsync<{ value: string }>('SELECT value FROM prefs WHERE key = ?', [key]);
    return r?.value ?? null;
  }

  async setPref(key: string, value: string): Promise<void> {
    await this.db.runAsync('INSERT INTO prefs (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', [key, value]);
  }
}

interface NoteRow {
  uid: string; post_id: string; media_key: string; post_title: string; media_provider: string; media_format: string;
  media_url: string; creator_name: string; creator_url: string | null; biblical_location: string | null;
  scripture_json: string; topics_json: string; body: string; created_at: number; updated_at: number;
}

const safeList = (j: string): string[] => {
  try {
    const v = JSON.parse(j);
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
};

function toNote(r: NoteRow): NoteRecord {
  return {
    uid: r.uid, postId: r.post_id, mediaKey: r.media_key, postTitle: r.post_title, mediaProvider: r.media_provider,
    mediaFormat: r.media_format, mediaUrl: r.media_url, creatorName: r.creator_name, creatorUrl: r.creator_url,
    biblicalLocation: r.biblical_location, scripture: safeList(r.scripture_json), topics: safeList(r.topics_json),
    body: r.body, createdAt: r.created_at, updatedAt: r.updated_at,
  };
}

function parseLinks(json: string | null | undefined): { scriptureLinks?: ScriptureLink[] } {
  if (!json) return {};
  try { const v = JSON.parse(json); return Array.isArray(v) && v.length ? { scriptureLinks: v as ScriptureLink[] } : {}; } catch { return {}; }
}

function likeEscape(s: string): string {
  return s.replace(/[\\%_]/g, (c) => '\\' + c);
}

function parseSlides(json: string | null | undefined): { slides?: CoverImage[] } {
  if (!json) return {};
  try { const v = JSON.parse(json); return Array.isArray(v) && v.length ? { slides: v as CoverImage[] } : {}; } catch { return {}; }
}

function parseVideo(json: string | null | undefined): { video?: AuthorizedVideo } {
  if (!json) return {};
  try { const v = JSON.parse(json); return v && typeof v === 'object' ? { video: v as AuthorizedVideo } : {}; } catch { return {}; }
}
