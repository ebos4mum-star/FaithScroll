// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import React from 'react';
import { Alert } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Repository } from '../src/db/repository';
import type { SqlDb } from '../src/db/types';
import { POSTS } from '../src/data/posts';
import { snapshotFromPost } from '../src/notes/snapshot';

// Same root cause and fix as cloudflareCatalogBuild.test.ts and shell.test.tsx: real component rendering
// is legitimately slower than Jest's default 5000ms per-test timeout under real parallel-run system load,
// not an app-code bug or real flakiness.
jest.setTimeout(30000);

jest.mock('react-native-webview', () => {
  const R = require('react');
  const { View } = require('react-native');
  return { WebView: () => R.createElement(View, { testID: 'webview' }) };
});

let mockRepo: Repository;
jest.mock('../src/db/open', () => ({ getRepository: () => Promise.resolve(mockRepo) }));

import { PostPage } from '../src/feed/PostPage';
import { HomeActions } from '../src/feed/HomeActions';
import { NoteEditor } from '../src/notes/NoteEditor';
import { NotesScreen } from '../src/notes/NotesScreen';

function memoryDb(): SqlDb {
  const raw = new DatabaseSync(':memory:');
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

// A specific YouTube post, not POSTS[0]: which post leads POSTS shifts whenever dev rows are added or marked
// unsuitable (as 93 YouTube Shorts were on 2026-12-23), and this suite's assertions need a YouTube post whose
// biblicalLocation text renders only once on the page (some locations' name repeats in a pack subtitle too).
const post = POSTS.find((p) => p.id === 'dev-josephs-granaries-short')!;
const baseProps = () => ({
  post, width: 390, height: 700, mounted: false, active: false, muted: true, liked: false, saved: false, noteCount: 0,
  onMutedChange: jest.fn(), onLike: jest.fn(), onSave: jest.fn(), onComment: jest.fn(), onShare: jest.fn(), onNote: jest.fn(),
  onOpenSheet: jest.fn(), onMetric: jest.fn(), onMore: jest.fn(),
});

describe('PostPage', () => {
  it('offers all eight actions, each reachable by accessible name', async () => {
    const p = baseProps();
    await render(<PostPage {...p} />);
    for (const name of ['Like', 'Comment', 'Save', 'Share', 'Note', 'Heritage', 'Scripture', 'Prayer']) {
      expect(screen.getByRole('button', { name })).toBeTruthy();
    }
  });
  it('wires every action to its handler', async () => {
    const p = baseProps();
    await render(<PostPage {...p} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Like' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Comment' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Share' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Note' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Heritage' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Scripture' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Prayer' }));
    expect(p.onLike).toHaveBeenCalled(); expect(p.onComment).toHaveBeenCalled(); expect(p.onSave).toHaveBeenCalled();
    expect(p.onShare).toHaveBeenCalled(); expect(p.onNote).toHaveBeenCalled();
    expect(p.onOpenSheet.mock.calls.map((c: unknown[]) => c[0])).toEqual(['heritage', 'scripture', 'prayer']);
  });
  it('shows attribution, title and location, and a note-count badge', async () => {
    await render(<PostPage {...baseProps()} noteCount={3} />);
    expect(screen.getByText(post.title)).toBeTruthy();
    expect(screen.getByText(`by ${post.creator.name}`)).toBeTruthy();
    expect(screen.getByText('YouTube')).toBeTruthy();
    expect(screen.getByText(new RegExp(post.biblicalLocation!))).toBeTruthy();
    expect(screen.getByText(new RegExp(post.pack.region))).toBeTruthy(); // region and biblical connection sit with the place name
    expect(screen.getByText('3')).toBeTruthy();
  });
  it('shows no engagement counts for demo actions', async () => {
    await render(<PostPage {...baseProps()} liked saved />);
    expect(screen.queryByText(/\d+\s*(likes?|comments?|saves?)/i)).toBeNull();
  });
  it('mounts a player only when told to', async () => {
    const { rerender } = await render(<PostPage {...baseProps()} mounted={false} />);
    expect(screen.queryByTestId('webview')).toBeNull();
    await rerender(<PostPage {...baseProps()} mounted />);
    // This post's video is YouTube, which now shows FaithScroll's own branded tap-to-play facade over the
    // official thumbnail before the WebView mounts (see EmbedPlayer.tsx) \u2014 tap through it, same as a viewer.
    await act(async () => fireEvent.press(screen.getByLabelText('Play video from YouTube')));
    expect(screen.getByTestId('webview')).toBeTruthy();
  });
});

describe('NoteEditor', () => {
  it('refuses an empty note and parses topics on save', async () => {
    const onSave = jest.fn();
    await render(<NoteEditor initialTopics={['Faith']} savedWith="x" onSave={onSave} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Save note' }));
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('Write something first.')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Note text'), 'My note');
    await fireEvent.changeText(screen.getByLabelText('Note topics'), 'Faith, healing ,faith');
    await fireEvent.press(screen.getByRole('button', { name: 'Save note' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith('My note', ['Faith', 'healing']));
  });
  it('asks for confirmation before deleting', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const onDelete = jest.fn();
    await render(<NoteEditor initialBody="x" initialTopics={[]} savedWith="x" onSave={jest.fn()} onDelete={onDelete} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Delete' }));
    expect(alert).toHaveBeenCalled();
    expect(onDelete).not.toHaveBeenCalled();
    const buttons = alert.mock.calls[0][2]!;
    await act(async () => void buttons.find((b) => b.text === 'Delete')!.onPress!());
    expect(onDelete).toHaveBeenCalled();
  });
});

describe('NotesScreen (real SQLite repository, mocked WebView/Share)', () => {
  beforeEach(async () => {
    mockRepo = new Repository(memoryDb());
    await mockRepo.init(POSTS);
    await mockRepo.createNote(snapshotFromPost(POSTS.find((p) => p.id === 'gethsemane')!), 'Friends carried him to Jesus', undefined, 1000);
    await mockRepo.createNote(snapshotFromPost(POSTS.find((p) => p.id === 'tt-bethlehem')!), 'Do whatever he tells you', undefined, 2000);
    await mockRepo.createNote({ ...snapshotFromPost(POSTS[0]), postId: 'retired-post', postTitle: 'A retired post' }, 'Kept after removal', undefined, 3000);
  });

  it('lists all notes with their saved references', async () => {
    await render(<NotesScreen onOpenPost={jest.fn()} refreshKey={0} />);
    await waitFor(() => expect(screen.getByText('Friends carried him to Jesus')).toBeTruthy());
    expect(screen.getByText('Do whatever he tells you')).toBeTruthy();
    expect(screen.getByText(/3 notes/)).toBeTruthy();
  });

  it('searches', async () => {
    await render(<NotesScreen onOpenPost={jest.fn()} refreshKey={0} />);
    await waitFor(() => screen.getByText('Friends carried him to Jesus'));
    await fireEvent.changeText(screen.getByLabelText('Search notes'), 'whatever');
    await waitFor(() => expect(screen.queryByText('Friends carried him to Jesus')).toBeNull());
    expect(screen.getByText('Do whatever he tells you')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Search notes'), 'zzzz');
    await waitFor(() => expect(screen.getByText('No notes match')).toBeTruthy());
  });

  it('filters by location chip and clears it', async () => {
    await render(<NotesScreen onOpenPost={jest.fn()} refreshKey={0} />);
    await waitFor(() => screen.getByText('Friends carried him to Jesus'));
    await fireEvent.press(screen.getByRole('button', { name: /^Bethlehem · 1$/ }));
    await waitFor(() => expect(screen.queryByText('Friends carried him to Jesus')).toBeNull());
    expect(screen.getByText('Do whatever he tells you')).toBeTruthy();
    await fireEvent.press(screen.getByText(/Clear/));
    await waitFor(() => expect(screen.getByText('Friends carried him to Jesus')).toBeTruthy());
  });

  it('returns to the referenced post, and warns when the post is gone but keeps the note', async () => {
    const onOpenPost = jest.fn();
    await render(<NotesScreen onOpenPost={onOpenPost} refreshKey={0} />);
    await waitFor(() => screen.getByText('Kept after removal'));
    expect(screen.getByText('This post is no longer in the app. Your note and its references are kept.')).toBeTruthy();
    expect(screen.getAllByText('Go to post')).toHaveLength(2); // only the two catalog posts
    await fireEvent.press(screen.getAllByText('Go to post')[0]); // newest catalog note first -> tt-bethlehem
    expect(onOpenPost).toHaveBeenCalledWith('tt-bethlehem');
  });

  it('edits and deletes a note', async () => {
    jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, b) => void b!.find((x) => x.text === 'Delete')!.onPress!());
    await render(<NotesScreen onOpenPost={jest.fn()} refreshKey={0} />);
    await waitFor(() => screen.getByText('Do whatever he tells you'));
    const edits = screen.getAllByText('Edit');
    await fireEvent.press(edits[1]); // cana
    await fireEvent.changeText(screen.getByLabelText('Note text'), 'Edited text');
    await fireEvent.press(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(screen.getByText('Edited text')).toBeTruthy());
    // The edited note is now the most recently modified, so it is listed first.
    expect(screen.getAllByText('Edit').length).toBe(3);
    await fireEvent.press(screen.getAllByText('Edit')[0]);
    await fireEvent.press(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(screen.queryByText('Edited text')).toBeNull());
    expect((await mockRepo.searchNotes()).length).toBe(2);
  });

  it('restores a backup from pasted JSON and reports errors', async () => {
    const { buildBackup } = require('../src/notes/backup');
    const other = new Repository(memoryDb());
    await other.init(POSTS);
    await other.createNote(snapshotFromPost(POSTS.find((p) => p.id === 'tt-galilee-2')!), 'From my other phone', undefined, 9000);
    const json = buildBackup(await other.exportNotes());

    await render(<NotesScreen onOpenPost={jest.fn()} refreshKey={0} />);
    await waitFor(() => screen.getByText(/3 notes/));
    await fireEvent.press(screen.getByText('Restore…'));
    await fireEvent.changeText(screen.getByLabelText('Backup text'), 'garbage');
    await fireEvent.press(screen.getByText('Restore'));
    await waitFor(() => expect(screen.getAllByText(/not valid JSON/).length).toBeGreaterThan(0));
    await fireEvent.changeText(screen.getByLabelText('Backup text'), json);
    await fireEvent.press(screen.getByText('Restore'));
    await waitFor(() => expect(screen.getByText(/Restored: 1 added/)).toBeTruthy());
    await waitFor(() => expect(screen.getByText('From my other phone')).toBeTruthy());
  });
});

describe('HomeActions (shared floating Reels top bar)', () => {
  it('shows the FaithScroll brand mark centered between Discover and Saved/Settings', async () => {
    const onDiscover = jest.fn(), onSaved = jest.fn(), onSettings = jest.fn();
    await render(<HomeActions onDiscover={onDiscover} onSaved={onSaved} onSettings={onSettings} />);
    expect(screen.getByText('FaithScroll')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Discover' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Saved' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Settings' }));
    expect(onDiscover).toHaveBeenCalled();
    expect(onSaved).toHaveBeenCalled();
    expect(onSettings).toHaveBeenCalled();
  });
});
