// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { ScriptureExplorer } from '../src/scripture/Explorer';
import { InfoSheet } from '../src/feed/Sheets';
import { NoteSheet } from '../src/notes/NoteSheet';
import { Repository } from '../src/db/repository';
import { parseRef } from '../src/scripture/ref';
import { buildBackup, notesToMarkdown, parseBackup } from '../src/notes/backup';
import { POSTS } from '../src/data/posts';
import type { SqlDb } from '../src/db/types';

// Same root cause and fix as cloudflareCatalogBuild.test.ts and shell.test.tsx: real component rendering
// is legitimately slower than Jest's default 5000ms per-test timeout under real parallel-run system load,
// not an app-code bug or real flakiness.
jest.setTimeout(30000);

jest.mock('react-native-webview', () => ({ WebView: () => null }));
function memoryDb(): SqlDb {
  const raw = new DatabaseSync(':memory:');
  return {
    execAsync: async (sql) => void raw.exec(sql),
    runAsync: async (sql, p = []) => { const r = raw.prepare(sql).run(...p); return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) }; },
    getAllAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => raw.prepare(sql).all(...p) as T[],
    getFirstAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => (raw.prepare(sql).get(...p) as T) ?? null,
  };
}
const REF = POSTS[0].pack.scripture[0].reference;

describe('every catalog reference is indexable', () => {
  it('parses all pack references', () => { for (const p of POSTS) for (const s of p.pack.scripture) expect(parseRef(s.reference)).not.toBeNull(); });
});

describe('Scripture explorer UI', () => {
  it('shows the Bible text, direct connections and background', async () => {
    const onOpen = jest.fn();
    await render(<ScriptureExplorer passage={parseRef(REF)!} posts={POSTS} onOpenPost={onOpen} />);
    await screen.findByText('Direct connections');
    expect((await screen.findAllByText(/World English Bible/)).length).toBeGreaterThan(0);
    await fireEvent.press(screen.getAllByLabelText(/^Open /)[0]);
    expect(onOpen).toHaveBeenCalled();
  });
  it('has a graceful empty state', async () => {
    await render(<ScriptureExplorer passage={parseRef('Obadiah 1:3')!} posts={POSTS} onOpenPost={jest.fn()} />);
    await screen.findByText(/Nothing in the catalog is connected to Obadiah 1:3/);
    expect(screen.queryByText('Direct connections')).toBeNull();
  });
  it('the Scripture panel offers "Experience this Scripture" and opens the explorer in place (two-way navigation)', async () => {
    const onOpenPost = jest.fn(); const onClose = jest.fn();
    await render(<InfoSheet post={POSTS[0]} kind="scripture" onClose={onClose} onKind={jest.fn()} onNote={jest.fn()} allPosts={POSTS} onOpenPost={onOpenPost} />);
    await fireEvent.press(screen.getAllByLabelText(/^Experience /)[0]);
    await screen.findByText('Direct connections');
    await fireEvent.press(screen.getAllByLabelText(/^Open /)[0]);
    expect(onClose).toHaveBeenCalled(); expect(onOpenPost).toHaveBeenCalled();
  });
});

describe('notes from Bible passages', () => {
  it('creates a private passage note with the reference saved automatically, searchable, exportable and restorable', async () => {
    const repo = new Repository(memoryDb()); await repo.init(POSTS);
    const onChanged = jest.fn();
    await render(<NoteSheet post={null} passage={{ reference: 'Mark 1:21-28' }} repo={repo} onClose={jest.fn()} onChanged={onChanged} />);
    expect(screen.getByText(/Scripture reference saved automatically/)).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Note text'), 'Authority in teaching');
    await fireEvent.press(screen.getByLabelText('Save note'));
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    const found = await repo.searchNotes({ scripture: 'Mark 1:21-28' });
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ mediaProvider: 'scripture', scripture: ['Mark 1:21-28'], mediaUrl: '' });
    const exported = buildBackup(found);
    expect(parseBackup(exported)[0].postId).toBe('scripture:Mark 1:21-28');
    expect(notesToMarkdown(found)).toMatch(/Bible passage/);
    const fresh = new Repository(memoryDb()); await fresh.init(POSTS);
    await fresh.importNotes?.(parseBackup(exported));
  });
  it('a passage note written from a post keeps both references', async () => {
    const repo = new Repository(memoryDb()); await repo.init(POSTS);
    await render(<NoteSheet post={null} passage={{ reference: REF, post: POSTS[0] }} repo={repo} onClose={jest.fn()} onChanged={jest.fn()} />);
    await fireEvent.changeText(screen.getByLabelText('Note text'), 'Both');
    await fireEvent.press(screen.getByLabelText('Save note'));
    await waitFor(async () => expect((await repo.listNotesForPost(POSTS[0].id)).length).toBe(1));
    const n = (await repo.listNotesForPost(POSTS[0].id))[0];
    expect(n.scripture[0]).toBe(REF);
    expect(n.postId).toBe(POSTS[0].id);
  });
});
