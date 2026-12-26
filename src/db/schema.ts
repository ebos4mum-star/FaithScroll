import type { SqlDb } from './types';

/** Bump when catalog content changes; content tables are rebuilt, user tables are preserved. */
export const CONTENT_VERSION = 7; // 7: bundled posts now persist a native authorized video (video_json), alongside slides. 6: location packs carry country + interestingFacts; devOnly posts. 4: bundled posts now persist scriptureLinks (PR-01), so existing installs must reseed
export const SCHEMA_VERSION = 11;

/** Changes whenever the shipped catalog (incl. owner entries) changes, so edits to content/entries.json reseed. */
export function contentKey(seed: unknown): string {
  const s = JSON.stringify(seed);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return `${CONTENT_VERSION}:${(h >>> 0).toString(36)}`;
}

const V1 = `
CREATE TABLE IF NOT EXISTS location_packs (
  id TEXT PRIMARY KEY NOT NULL,
  json TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY NOT NULL,
  position INTEGER NOT NULL,
  provider TEXT NOT NULL,
  format TEXT NOT NULL,
  media_id TEXT NOT NULL,
  media_url TEXT NOT NULL,
  title TEXT NOT NULL,
  creator_name TEXT NOT NULL,
  creator_url TEXT,
  source_platform TEXT NOT NULL,
  biblical_location TEXT,
  verification_status TEXT NOT NULL,
  verification_checked_on TEXT NOT NULL,
  verification_method TEXT NOT NULL,
  pack_id TEXT NOT NULL REFERENCES location_packs(id)
);
CREATE INDEX IF NOT EXISTS idx_posts_position ON posts(position);
-- LOCAL DEMO STATE ONLY. Never presented as real engagement.
CREATE TABLE IF NOT EXISTS user_state (
  post_id TEXT PRIMARY KEY NOT NULL,
  liked INTEGER NOT NULL DEFAULT 0,
  saved INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS local_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS prefs (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);
`;

// v2: comments (demo) are separated from Bible notes (real, private, durable).
const V2 = `
ALTER TABLE local_notes RENAME TO demo_comments;
DROP INDEX IF EXISTS idx_notes_post;
CREATE INDEX IF NOT EXISTS idx_demo_comments_post ON demo_comments(post_id);

-- No foreign key to posts on purpose: a note must outlive its post and its media.
CREATE TABLE IF NOT EXISTS bible_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  uid TEXT NOT NULL UNIQUE,
  post_id TEXT NOT NULL,
  media_key TEXT NOT NULL,
  post_title TEXT NOT NULL,
  media_provider TEXT NOT NULL,
  media_format TEXT NOT NULL,
  media_url TEXT NOT NULL,
  creator_name TEXT NOT NULL,
  creator_url TEXT,
  biblical_location TEXT,
  scripture_json TEXT NOT NULL,
  topics_json TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_bible_notes_post ON bible_notes(post_id);
CREATE INDEX IF NOT EXISTS idx_bible_notes_updated ON bible_notes(updated_at);
`;

// v3 (Phase 2): local personalisation, trivia, daily faith, reflections, saved prayers, Prayer Wall (local/demo).
const V3 = `
CREATE TABLE IF NOT EXISTS view_history (
  post_id TEXT PRIMARY KEY NOT NULL,
  first_viewed_at INTEGER NOT NULL,
  last_viewed_at INTEGER NOT NULL,
  view_count INTEGER NOT NULL DEFAULT 1,
  total_ms INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_view_last ON view_history(last_viewed_at);
CREATE TABLE IF NOT EXISTS trivia_answers (
  question_id TEXT PRIMARY KEY NOT NULL,
  chosen INTEGER NOT NULL,
  correct INTEGER NOT NULL,
  answered_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS saved_prayers (
  pack_id TEXT PRIMARY KEY NOT NULL,
  saved_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS reflections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  uid TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  ref_date TEXT,
  pack_id TEXT,
  prompt TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS daily_progress (
  date TEXT PRIMARY KEY NOT NULL,
  pack_id TEXT NOT NULL,
  steps_json TEXT NOT NULL,
  started_at INTEGER NOT NULL,
  completed_at INTEGER
);
CREATE TABLE IF NOT EXISTS prayer_requests (
  id TEXT PRIMARY KEY NOT NULL,
  source TEXT NOT NULL,
  category TEXT NOT NULL,
  body TEXT NOT NULL,
  anonymous INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'open',
  created_at INTEGER NOT NULL,
  answered_at INTEGER,
  answer_note TEXT
);
CREATE TABLE IF NOT EXISTS prayer_prayed (
  request_id TEXT PRIMARY KEY NOT NULL,
  at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS prayer_encouragements (
  id TEXT PRIMARY KEY NOT NULL,
  request_id TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_enc_req ON prayer_encouragements(request_id);
`;

// v4 (Phase 4): downloaded catalog items (posts, trivia) + tombstones. Never touched by bundled reseeding or by user-data features.
const V4 = `
CREATE TABLE IF NOT EXISTS catalog_items (
  kind TEXT NOT NULL,
  id TEXT NOT NULL,
  hash TEXT NOT NULL,
  version INTEGER NOT NULL,
  body TEXT,
  removed INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (kind, id)
);
`;

// v5 (audit PR-01): bundled posts keep their editor-defined passage links, so bundled and downloaded posts index identically.
const V5 = `ALTER TABLE posts ADD COLUMN links_json TEXT;`;

// v6: authorized photo slideshows keep their slides (each with its own recorded rights).
const V6 = `ALTER TABLE posts ADD COLUMN slides_json TEXT;`;

// v7: FaithScroll's own native video posts keep their video (rights recorded on the video itself, like a slide).
const V7 = `ALTER TABLE posts ADD COLUMN video_json TEXT;`;

// v8: screen-dwell time (total_ms) alone cannot tell a post that actually played from one stuck on a
// provider error card the whole time it was open. confirmed_ms counts only dwell time while the embed's
// own player reported a genuine playback status (ready/playing/paused/buffering/ended), never while it
// was idle, loading, erroring or unavailable -- so "Watched" (confirmed_ms-based) can no longer be true
// for a post whose provider failed to load.
const V8 = `ALTER TABLE view_history ADD COLUMN confirmed_ms INTEGER NOT NULL DEFAULT 0;`;

// v9 (Phase 7): Spiritual Time Capsule. A new, additive table only -- no existing table is touched, and
// every other v1-v8 table and column is unchanged, per the plan's own "non-destructive migrations" instruction.
const V9 = `
CREATE TABLE IF NOT EXISTS time_capsule_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  uid TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  scripture_ref TEXT,
  unlock_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  opened_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_capsule_unlock ON time_capsule_entries(unlock_at);
`;

// v10 (Round 3): explicit, user-initiated early opening of a Spiritual Time Capsule, honestly tracked. The
// owner's original ask was "symbolic sealing, not permanently locking users out of their own personal
// records" (Round 2 review, docs/32); this adds a real early-open path (confirmation dialog in the UI,
// src/capsule/CapsuleScreens.tsx) rather than only the data-export workaround recorded previously. A new,
// additive, nullable-default column only -- no existing column or table is touched, no existing row's
// `opened_at`/`unlock_at` semantics change.
const V10 = `ALTER TABLE time_capsule_entries ADD COLUMN opened_early INTEGER NOT NULL DEFAULT 0;`;

// v11 (Round 3): optional multi-day spiritual experiences across For Your Heart's 42 topics (src/heart/
// multiDay.ts). A day is just one of a topic's existing cardsForTopic() cards in order -- no new editorial
// content, only sequencing and progress over what already exists. A new, additive table only.
const V11 = `
CREATE TABLE IF NOT EXISTS heart_multiday_progress (
  topic_id TEXT PRIMARY KEY,
  started_at INTEGER NOT NULL,
  completed_days_json TEXT NOT NULL DEFAULT '[]',
  last_activity_at INTEGER NOT NULL
);
`;

/** Thrown when the database was written by a newer app build; opening it with this build could corrupt it. */
export class SchemaTooNewError extends Error { constructor(readonly found: number) { super(`Database schema ${found} is newer than this app supports (${SCHEMA_VERSION}).`); this.name = 'SchemaTooNewError'; } }

export async function migrate(db: SqlDb): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const from = row?.user_version ?? 0;
  if (from > SCHEMA_VERSION) throw new SchemaTooNewError(from);
  if (from < 1) {
    await db.execAsync(V1);
    await db.execAsync('PRAGMA user_version = 1');
  }
  if (from < 2) {
    await db.execAsync('BEGIN');
    try {
      await db.execAsync(V2);
      await db.execAsync('PRAGMA user_version = 2');
      await db.execAsync('COMMIT');
    } catch (e) {
      await db.execAsync('ROLLBACK');
      throw e;
    }
  }
  if (from < 3) {
    await db.execAsync('BEGIN');
    try {
      await db.execAsync(V3);
      await db.execAsync(`PRAGMA user_version = 3`);
      await db.execAsync('COMMIT');
    } catch (e) {
      await db.execAsync('ROLLBACK');
      throw e;
    }
  }
  if (from < 4) {
    await db.execAsync('BEGIN');
    try {
      await db.execAsync(V4);
      await db.execAsync(`PRAGMA user_version = 4`);
      await db.execAsync('COMMIT');
    } catch (e) {
      await db.execAsync('ROLLBACK');
      throw e;
    }
  }
  if (from < 5) {
    await db.execAsync('BEGIN');
    try {
      await db.execAsync(V5);
      await db.execAsync(`PRAGMA user_version = 5`);
      await db.execAsync('COMMIT');
    } catch (e) {
      await db.execAsync('ROLLBACK');
      throw e;
    }
  }
  if (from < 6) {
    await db.execAsync('BEGIN');
    try {
      await db.execAsync(V6);
      await db.execAsync('PRAGMA user_version = 6');
      await db.execAsync('COMMIT');
    } catch (e) {
      await db.execAsync('ROLLBACK');
      throw e;
    }
  }
  if (from < 7) {
    await db.execAsync('BEGIN');
    try {
      await db.execAsync(V7);
      await db.execAsync('PRAGMA user_version = 7');
      await db.execAsync('COMMIT');
    } catch (e) {
      await db.execAsync('ROLLBACK');
      throw e;
    }
  }
  if (from < 8) {
    await db.execAsync('BEGIN');
    try {
      await db.execAsync(V8);
      await db.execAsync('PRAGMA user_version = 8');
      await db.execAsync('COMMIT');
    } catch (e) {
      await db.execAsync('ROLLBACK');
      throw e;
    }
  }
  if (from < 9) {
    await db.execAsync('BEGIN');
    try {
      await db.execAsync(V9);
      await db.execAsync('PRAGMA user_version = 9');
      await db.execAsync('COMMIT');
    } catch (e) {
      await db.execAsync('ROLLBACK');
      throw e;
    }
  }
  if (from < 10) {
    await db.execAsync('BEGIN');
    try {
      await db.execAsync(V10);
      await db.execAsync('PRAGMA user_version = 10');
      await db.execAsync('COMMIT');
    } catch (e) {
      await db.execAsync('ROLLBACK');
      throw e;
    }
  }
  if (from < 11) {
    await db.execAsync('BEGIN');
    try {
      await db.execAsync(V11);
      await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
      await db.execAsync('COMMIT');
    } catch (e) {
      await db.execAsync('ROLLBACK');
      throw e;
    }
  }
}
