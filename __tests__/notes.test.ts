// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import { Repository } from '../src/db/repository';
import { migrate, SCHEMA_VERSION } from '../src/db/schema';
import type { SqlDb } from '../src/db/types';
import { parseMediaUrl } from '../src/media/registry';
import { LOCATIONS } from '../src/data/locations';
import type { Post } from '../src/types';
import { snapshotFromPost, snapshotFromPassage, snapshotFromPassageWithPost, isPassageNote, parseTopics } from '../src/notes/snapshot';
import { BackupError, buildBackup, notesToMarkdown, parseBackup } from '../src/notes/backup';

/**
 * Note storage is tested against its own fixed, local fixture posts, not the live `POSTS` catalog: this suite is
 * about SQLite/snapshot mechanics (search, facets, migration, backup), and must keep working the same way
 * regardless of which content the vertical-only video standard currently allows into the real app feed. These
 * five mirror catalog entries that predate that standard (regular landscape YouTube videos, since replaced or
 * withheld in production) purely so this file's long-standing assertions (titles, Scripture, locations) still hold.
 */
const ROW = (id: string, title: string, url: string, creator: string, pack: string): Post => ({
  id, title, media: parseMediaUrl(url)!, creator: { name: creator }, sourcePlatform: 'YouTube',
  verification: { status: 'oembed-verified', checkedOn: '2026-12-15', method: 'test fixture' },
  biblicalLocation: LOCATIONS[pack].name, pack: LOCATIONS[pack],
});
const POSTS: Post[] = [
  ROW('capernaum', 'Capernaum: the town Jesus called home', 'https://www.youtube.com/watch?v=5t6EEYsx81E', 'Bible and Theology Matters', 'capernaum'),
  ROW('cana', 'Cana: the first sign at a wedding', 'https://www.youtube.com/watch?v=7o7-j2uVsNk', 'Jerusalem Experience', 'cana'),
  ROW('galilee', 'Sea of Galilee: storms, nets and a risen Lord', 'https://www.youtube.com/watch?v=uItl3nfCnos', 'HolyLandTravel', 'galilee'),
  ROW('jordan', 'The Jordan: where heaven opened', 'https://www.youtube.com/watch?v=oKjZCoCf9zA', 'i24NEWS English', 'jordan'),
  ROW('jericho', 'Jericho: the city of walls and welcomes', 'https://www.youtube.com/watch?v=weKvIKzL2Ag', 'The Holy Land, by Zahi Shaked', 'jericho'),
];

function memoryDb(raw = new DatabaseSync(':memory:')): SqlDb {
  return {
    execAsync: async (sql) => void raw.exec(sql),
    runAsync: async (sql, p = []) => {
      const r = raw.prepare(sql).run(...p);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    getAllAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => raw.prepare(sql).all(...p) as T[],
    getFirstAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => (raw.prepare(sql).get(...p) as T) ?? null,
  };
}
const post = (id: string) => POSTS.find((p) => p.id === id)!;
async function fresh() {
  const repo = new Repository(memoryDb());
  await repo.init(POSTS);
  return repo;
}

describe('snapshot', () => {
  it('captures every reference a note must keep', () => {
    const s = snapshotFromPost(post('capernaum'));
    expect(s).toMatchObject({
      postId: 'capernaum',
      mediaKey: 'youtube:5t6EEYsx81E',
      postTitle: post('capernaum').title,
      mediaUrl: 'https://www.youtube.com/watch?v=5t6EEYsx81E',
      creatorName: 'Bible and Theology Matters',
      biblicalLocation: 'Capernaum',
    });
    expect(s.scripture).toContain('Mark 1:21-28');
    expect(s.topics).toContain('Healing');
  });
  it('parses topics: trims, dedupes case-insensitively, caps', () => {
    expect(parseTopics(' Faith, faith ;Healing\n  Joy  ,, ')).toEqual(['Faith', 'Healing', 'Joy']);
    expect(parseTopics(Array.from({ length: 30 }, (_, i) => `t${i}`).join(',')).length).toBe(12);
  });
  it('snapshotFromPassage captures a journey-stop note about Scripture alone, with no post or location at all', () => {
    const s = snapshotFromPassage('Numbers 17:1-11');
    expect(s).toMatchObject({ postId: 'scripture:Numbers 17:1-11', mediaProvider: 'scripture', mediaFormat: 'passage', biblicalLocation: null });
    expect(s.scripture).toEqual(['Numbers 17:1-11']);
    expect(isPassageNote(s)).toBe(true);
    expect(isPassageNote(snapshotFromPost(post('capernaum')))).toBe(false);
  });
  it('snapshotFromPassageWithPost keeps the passage first, ahead of the post\'s own references', () => {
    const s = snapshotFromPassageWithPost('Mark 1:29-31', post('capernaum'));
    expect(s.scripture[0]).toBe('Mark 1:29-31');
    expect(s.scripture).toContain('Mark 1:21-28');
  });
});

describe('My Bible Notes (SQLite)', () => {
  it('creates a note that automatically retains post references and dates', async () => {
    const repo = await fresh();
    const n = await repo.createNote(snapshotFromPost(post('capernaum')), '  Lowered through the roof.  ', undefined, 1000);
    const got = (await repo.getNote(n.uid))!;
    expect(got.body).toBe('Lowered through the roof.');
    expect(got).toMatchObject({ postId: 'capernaum', creatorName: 'Bible and Theology Matters', biblicalLocation: 'Capernaum', createdAt: 1000, updatedAt: 1000 });
    expect(got.scripture).toEqual(post('capernaum').pack.scripture.map((s) => s.reference));
    expect(got.mediaUrl).toMatch(/^https:/);
  });

  it('rejects empty notes', async () => {
    const repo = await fresh();
    await expect(repo.createNote(snapshotFromPost(post('cana')), '   ')).rejects.toThrow();
  });

  it('a journey-stop study note (no post, Scripture reference only) saves, reopens by searchNotes, edits and survives a fresh repository instance (item 2: distinct from a Reel note\'s own code path)', async () => {
    const repo = await fresh();
    const n = await repo.createNote(snapshotFromPassage('Numbers 17:1-11'), 'Aaron did not choose this; God confirmed it.', ['Trust'], 1000);
    expect(n.body).toBe('Aaron did not choose this; God confirmed it.');

    // Reopening: the journey-stop UI looks notes up by scripture reference (NoteSheet's `passage` branch), never by postId.
    const found = await repo.searchNotes({ scripture: 'Numbers 17:1-11' });
    expect(found).toHaveLength(1);
    expect(found[0].postId).toBe('scripture:Numbers 17:1-11');
    expect(found[0].biblicalLocation).toBeNull(); // a text-only lesson has no location, and must never fabricate one

    // Editing: same path a real edit-and-save would take.
    const edited = (await repo.updateNote(n.uid, { body: 'Aaron did not choose this; God confirmed it. Still true today.' }, 2000))!;
    expect(edited.body).toContain('Still true today');
    expect(edited.updatedAt).toBe(2000);

    // Persistence across restart: a fresh Repository instance over the SAME underlying db (not a new one),
    // exactly what re-opening the app does — proves this is real storage, not in-memory component state.
    const reopened = new Repository(repo.db);
    const again = await reopened.searchNotes({ scripture: 'Numbers 17:1-11' });
    expect(again).toHaveLength(1);
    expect(again[0].body).toContain('Still true today');
  });

  it('editing changes body/topics/updatedAt but never the saved references', async () => {
    const repo = await fresh();
    const n = await repo.createNote(snapshotFromPost(post('cana')), 'v1', undefined, 1000);
    const upd = (await repo.updateNote(n.uid, { body: 'v2', topics: ['Joy'] }, 5000))!;
    expect(upd).toMatchObject({ body: 'v2', topics: ['Joy'], createdAt: 1000, updatedAt: 5000, postTitle: n.postTitle, mediaUrl: n.mediaUrl, scripture: n.scripture });
    expect((await repo.getNote(n.uid))!.updatedAt).toBe(5000);
    expect(await repo.updateNote('missing', { body: 'x' })).toBeNull();
    await expect(repo.updateNote(n.uid, { body: ' ' })).rejects.toThrow();
  });

  it('deletes', async () => {
    const repo = await fresh();
    const n = await repo.createNote(snapshotFromPost(post('cana')), 'x');
    expect(await repo.deleteNote(n.uid)).toBe(true);
    expect(await repo.deleteNote(n.uid)).toBe(false);
    expect(await repo.getNote(n.uid)).toBeNull();
  });

  it('keeps several notes per post and counts them', async () => {
    const repo = await fresh();
    const s = snapshotFromPost(post('jordan'));
    await repo.createNote(s, 'a', undefined, 1);
    await repo.createNote(s, 'b', undefined, 2);
    await repo.createNote(snapshotFromPost(post('cana')), 'c', undefined, 3);
    expect((await repo.listNotesForPost('jordan')).map((n) => n.body)).toEqual(['b', 'a']);
    expect(await repo.noteCountsByPost()).toEqual({ jordan: 2, cana: 1 });
  });

  describe('search and filters', () => {
    async function seeded() {
      const repo = await fresh();
      await repo.createNote(snapshotFromPost(post('capernaum')), 'The paralysed man and his four friends', undefined, 1);
      await repo.createNote(snapshotFromPost(post('galilee')), 'Peace in the storm: 100% trust_in Him', ['Fear', 'Trust'], 2);
      await repo.createNote(snapshotFromPost(post('cana')), 'Wine at the wedding', undefined, 3);
      return repo;
    }
    it('finds text in the note body, case-insensitively, newest first', async () => {
      const repo = await seeded();
      expect((await repo.searchNotes({ text: 'PARALYSED' })).map((n) => n.postId)).toEqual(['capernaum']);
      expect((await repo.searchNotes()).map((n) => n.postId)).toEqual(['cana', 'galilee', 'capernaum']);
    });
    it('also searches the saved references: title, creator, location, Scripture, topics', async () => {
      const repo = await seeded();
      expect((await repo.searchNotes({ text: 'Mark 1:21' })).map((n) => n.postId)).toContain('capernaum');
      expect((await repo.searchNotes({ text: 'galilee' })).map((n) => n.postId)).toContain('galilee');
      expect((await repo.searchNotes({ text: 'sababa' })).length).toBe(0);
      expect((await repo.searchNotes({ text: 'trust' })).map((n) => n.postId)).toEqual(['galilee']);
    });
    it('requires every term to match', async () => {
      const repo = await seeded();
      expect((await repo.searchNotes({ text: 'wine wedding' })).length).toBe(1);
      expect((await repo.searchNotes({ text: 'wine storm' })).length).toBe(0);
    });
    it('treats % and _ literally (no wildcard injection)', async () => {
      const repo = await seeded();
      expect((await repo.searchNotes({ text: '100%' })).map((n) => n.postId)).toEqual(['galilee']);
      expect((await repo.searchNotes({ text: '%' })).length).toBe(1);
      expect((await repo.searchNotes({ text: 'trust_in' })).length).toBe(1);
      expect((await repo.searchNotes({ text: "'; DROP TABLE bible_notes;--" })).length).toBe(0);
      expect((await repo.searchNotes()).length).toBe(3);
    });
    it('filters by location, Scripture and topic, alone or combined with text', async () => {
      const repo = await seeded();
      expect((await repo.searchNotes({ location: 'Cana of Galilee' })).map((n) => n.postId)).toEqual(['cana']);
      expect((await repo.searchNotes({ scripture: 'Mark 2:1-12' })).map((n) => n.postId)).toEqual(['capernaum']);
      expect((await repo.searchNotes({ scripture: 'Mark 2:1' })).length).toBe(0);
      expect((await repo.searchNotes({ topic: 'fear' })).map((n) => n.postId)).toEqual(['galilee']);
      expect((await repo.searchNotes({ topic: 'Fear', text: 'storm' })).length).toBe(1);
      expect((await repo.searchNotes({ topic: 'Fear', text: 'wine' })).length).toBe(0);
    });
    it('reports facets with counts for the filter chips', async () => {
      const repo = await seeded();
      const f = await repo.getNoteFacets();
      expect(f.locations.map((l) => l.value).sort()).toEqual(['Cana of Galilee', 'Capernaum', 'Sea of Galilee']);
      expect(f.scripture.find((s) => s.value === 'Mark 2:1-12')?.count).toBe(1);
      expect(f.topics.map((t) => t.value)).toEqual(expect.arrayContaining(['Fear', 'Trust', 'Healing', 'Marriage']));
    });
  });

  describe('durability when media or posts disappear', () => {
    it('notes survive the post being removed from the catalog and a content reseed', async () => {
      const raw = new DatabaseSync(':memory:');
      const db = memoryDb(raw);
      const repo = new Repository(db);
      await repo.init(POSTS);
      const n = await repo.createNote(snapshotFromPost(post('jericho')), 'Zacchaeus came down', undefined, 10);
      // Simulate a new catalog release that drops the post entirely.
      await db.runAsync("DELETE FROM prefs WHERE key='content_version'");
      await repo.init(POSTS.filter((p) => p.id !== 'jericho'));
      expect((await repo.loadPosts()).some((p) => p.id === 'jericho')).toBe(false);
      const kept = (await repo.getNote(n.uid))!;
      expect(kept.postTitle).toBe(post('jericho').title);
      expect(kept.mediaUrl).toBe(post('jericho').media.url);
      expect(kept.biblicalLocation).toBe('Jericho');
      expect((await repo.searchNotes({ text: 'zacchaeus' })).length).toBe(1);
    });
  });

  describe('migration', () => {
    it('upgrades a v1 database, keeping old comments as demo comments', async () => {
      const raw = new DatabaseSync(':memory:');
      raw.exec(`CREATE TABLE local_notes (id INTEGER PRIMARY KEY AUTOINCREMENT, post_id TEXT NOT NULL, body TEXT NOT NULL, created_at INTEGER NOT NULL);
        CREATE INDEX idx_notes_post ON local_notes(post_id);
        INSERT INTO local_notes (post_id, body, created_at) VALUES ('cana','old comment',1);
        PRAGMA user_version = 1;`);
      // v1 tables the migration expects to exist
      raw.exec(`CREATE TABLE location_packs (id TEXT PRIMARY KEY NOT NULL, json TEXT NOT NULL);
        CREATE TABLE posts (id TEXT PRIMARY KEY NOT NULL, position INTEGER NOT NULL, provider TEXT NOT NULL, format TEXT NOT NULL, media_id TEXT NOT NULL, media_url TEXT NOT NULL, title TEXT NOT NULL, creator_name TEXT NOT NULL, creator_url TEXT, source_platform TEXT NOT NULL, biblical_location TEXT, verification_status TEXT NOT NULL, verification_checked_on TEXT NOT NULL, verification_method TEXT NOT NULL, pack_id TEXT NOT NULL);
        CREATE TABLE user_state (post_id TEXT PRIMARY KEY NOT NULL, liked INTEGER NOT NULL DEFAULT 0, saved INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL);
        CREATE TABLE prefs (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);`);
      const db = memoryDb(raw);
      await migrate(db);
      await migrate(db); // idempotent
      const repo = new Repository(db);
      expect((await repo.listComments('cana')).map((c) => c.body)).toEqual(['old comment']);
      const n = await repo.createNote(snapshotFromPost(post('cana')), 'works after migration');
      expect((await repo.getNote(n.uid))!.body).toBe('works after migration');
      expect((await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))!.user_version).toBe(SCHEMA_VERSION);
    });
  });
});

describe('export / backup / restore', () => {
  it('round-trips through JSON with no loss', async () => {
    const repo = await fresh();
    await repo.createNote(snapshotFromPost(post('capernaum')), 'one — unicode ✝ “quotes”', undefined, 100);
    await repo.createNote(snapshotFromPost(post('cana')), 'two', ['Joy'], 200);
    const notes = await repo.exportNotes();
    const back = parseBackup(buildBackup(notes, 999));
    expect(back).toEqual(notes);
  });

  it('restores into an empty device and merges safely (newer wins, nothing duplicated)', async () => {
    const a = await fresh();
    const n1 = await a.createNote(snapshotFromPost(post('capernaum')), 'original', undefined, 100);
    const json = buildBackup(await a.exportNotes());

    const b = await fresh();
    expect(await b.importNotes(parseBackup(json))).toEqual({ added: 1, updated: 0, skipped: 0 });
    expect(await b.importNotes(parseBackup(json))).toEqual({ added: 0, updated: 0, skipped: 1 });

    await a.updateNote(n1.uid, { body: 'edited on A' }, 500);
    expect(await b.importNotes(parseBackup(buildBackup(await a.exportNotes())))).toEqual({ added: 0, updated: 1, skipped: 0 });
    expect((await b.getNote(n1.uid))!.body).toBe('edited on A');

    await b.updateNote(n1.uid, { body: 'newer on B' }, 900);
    expect(await b.importNotes(parseBackup(json))).toMatchObject({ skipped: 1 });
    expect((await b.getNote(n1.uid))!.body).toBe('newer on B');
    expect((await b.searchNotes()).length).toBe(1);
  });

  it.each([
    ['not json', 'is not valid JSON'],
    ['{"format":"other","version":1,"notes":[]}', 'not a FaithScroll'],
    [JSON.stringify({ format: 'faithscroll-notes', version: 99, notes: [] }), 'newer version'],
    [JSON.stringify({ format: 'faithscroll-notes', version: 1 }), 'no notes list'],
  ])('rejects bad backup %#', (text, msg) => {
    expect(() => parseBackup(text)).toThrow(BackupError);
    expect(() => parseBackup(text)).toThrow(msg);
  });

  it('sanitises hostile or malformed entries instead of trusting them', () => {
    const notes = parseBackup(
      JSON.stringify({
        format: 'faithscroll-notes', version: 1,
        notes: [
          { uid: 'ok', body: 'fine', scripture: ['Mark 1:1', 5, null], topics: 'nope', createdAt: 'x', postTitle: 'T' },
          { uid: '', body: 'no uid' },
          { uid: 'blank', body: '   ' },
          'garbage',
          { uid: 'big', body: 'x'.repeat(50000) },
        ],
      }),
    );
    expect(notes.map((n) => n.uid)).toEqual(['ok', 'big']);
    expect(notes[0].scripture).toEqual(['Mark 1:1']);
    expect(notes[0].topics).toEqual([]);
    expect(notes[0].createdAt).toBeGreaterThan(0);
    expect(notes[1].body.length).toBe(20000);
  });

  it('writes a readable Markdown export containing references and dates', async () => {
    const repo = await fresh();
    await repo.createNote(snapshotFromPost(post('capernaum')), 'Note body here', undefined, Date.UTC(2026, 11, 1));
    const md = notesToMarkdown(await repo.exportNotes(), Date.UTC(2026, 11, 15));
    expect(md).toContain('# My Bible Notes');
    expect(md).toContain('**Location:** Capernaum');
    expect(md).toContain('Mark 1:21-28');
    expect(md).toContain('https://www.youtube.com/watch?v=5t6EEYsx81E');
    expect(md).toContain('**Written:** 2026-12-01');
    expect(md).toContain('Note body here');
  });
});
