import { BottomSheet } from '../ui/kit';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Post } from '../types';
import type { Repository } from '../db/repository';
import { colors, lazyStyles, radius, serif, space, type } from '../theme';
import { PressableScale } from '../ui/motion';
import { NoteEditor } from './NoteEditor';
import { snapshotFromPassage, snapshotFromPassageWithPost, snapshotFromPost } from './snapshot';
import type { NoteRecord } from './types';

const when = (t: number) => new Date(t).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

/** Per-post "My Bible Notes" sheet: separate from comments, stored privately in SQLite. */
/** With `passage`, the note is about a Bible passage (optionally with the media post it was written from). */
export function NoteSheet({ post, passage, repo, onClose, onChanged }: { post: Post | null; passage?: { reference: string; post?: Post | null } | null; repo: Repository | null; onClose: () => void; onChanged: () => void }) {
  const [notes, setNotes] = useState<NoteRecord[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  // Guards against a stale load winning a race: if the viewer rapidly swipes between posts/passages (or the
  // sheet reopens) while an earlier repo.searchNotes/listNotesForPost is still in flight, only the result for
  // the CURRENT post/passage is ever applied -- an out-of-order resolution can no longer show post A's notes
  // mislabelled under post B's sheet.
  const seq = useRef(0);

  const reload = useCallback(async () => {
    if (!repo) return;
    const mySeq = ++seq.current;
    const list = passage ? await repo.searchNotes({ scripture: passage.reference }) : post ? await repo.listNotesForPost(post.id) : [];
    if (seq.current === mySeq) setNotes(list);
  }, [post, passage, repo]);
  useEffect(() => {
    setEditing(null);
    void reload();
  }, [reload]);

  if (!post && !passage) return null;
  const snap = passage ? (passage.post ? snapshotFromPassageWithPost(passage.reference, passage.post) : snapshotFromPassage(passage.reference)) : snapshotFromPost(post!);
  const savedWith = passage ? `${passage.reference}${passage.post ? ` · ${passage.post.title}` : ''} · Scripture reference saved automatically` : `${snap.postTitle} · ${snap.creatorName} · ${snap.biblicalLocation ?? 'no location'} · ${snap.scripture.slice(0, 3).join(', ')}${snap.scripture.length > 3 ? '…' : ''}`;

  return (
    <BottomSheet visible onClose={onClose} title="My Bible Notes" subtitle="Private to this device. No account, no cloud. Separate from comments." scrimLabel="Close notes">
        {!repo && <Text style={s.err}>Storage is unavailable, so notes cannot be saved right now.</Text>}
        <ScrollView contentContainerStyle={{ paddingHorizontal: space.xl, paddingTop: space.sm, paddingBottom: space.xl, gap: space.md }} keyboardShouldPersistTaps="handled">
          {repo && (
            <NoteEditor
              key="new"
              initialTopics={snap.topics}
              savedWith={savedWith}
              onSave={async (body, topics) => {
                await repo.createNote(snap, body, topics);
                await reload();
                onChanged();
              }}
            />
          )}
          {notes.map((n) =>
            editing === n.uid ? (
              <NoteEditor
                key={n.uid}
                initialBody={n.body}
                initialTopics={n.topics}
                savedWith={`${n.postTitle} · created ${when(n.createdAt)}`}
                saveLabel="Save changes"
                onSave={async (body, topics) => {
                  await repo!.updateNote(n.uid, { body, topics });
                  setEditing(null);
                  await reload();
                  onChanged();
                }}
                onCancel={() => setEditing(null)}
                onDelete={async () => {
                  await repo!.deleteNote(n.uid);
                  setEditing(null);
                  await reload();
                  onChanged();
                }}
              />
            ) : (
              <PressableScale key={n.uid} onPress={() => setEditing(n.uid)} style={s.card} accessibilityRole="button" accessibilityLabel="Edit note">
                <Text style={s.body}>{n.body}</Text>
                <Text style={s.meta}>
                  {n.updatedAt !== n.createdAt ? `Edited ${when(n.updatedAt)} · ` : ''}Written {when(n.createdAt)} · tap to edit
                </Text>
              </PressableScale>
            ),
          )}
        </ScrollView>
    </BottomSheet>
  );
}

const s = lazyStyles(() => StyleSheet.create({
  err: { color: colors.danger, fontSize: type.caption, paddingHorizontal: space.xl, marginTop: space.xs },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.lg, gap: space.xs },
  body: { color: colors.text, fontFamily: serif, fontSize: type.bodyLg, lineHeight: 24 },
  meta: { color: colors.textFaint, fontSize: type.caption },
}));
