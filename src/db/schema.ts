import type { SqlDb } from './types';

/** Bump when catalog content changes; content tables are rebuilt, user tables are preserved. */
export const CONTENT_VERSION = 1;
export const SCHEMA_VERSION = 1;

export const SCHEMA_SQL = `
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
CREATE INDEX IF NOT EXISTS idx_notes_post ON local_notes(post_id);
CREATE TABLE IF NOT EXISTS prefs (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);
`;

export async function migrate(db: SqlDb): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  await db.execAsync(SCHEMA_SQL);
}
