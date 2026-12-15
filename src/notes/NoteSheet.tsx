import { SheetFrame } from '../ui/kit';
import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Post } from '../types';
import type { Repository } from '../db/repository';
import { colors, lazyStyles, radius, space, type } from '../theme';
import { NoteEditor } from './NoteEditor';
import { snapshotFromPassage, snapshotFromPassageWithPost, snapshotFromPost } from './snapshot';
import type { NoteRecord } from './types';

const when = (t: number) => new Date(t).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

/** Per-post "My Bible Notes" sheet: separate from comments, stored privately in SQLite. */
/** With `passage`, the note is about a Bible passage (optionally with the media post it was written from). */
export function NoteSheet({ post, passage, repo, onClose, onChanged }: { post: Post | null; passage?: { reference: string; post?: Post | null } | null; repo: Repository | null; onClose: () => void; onChanged: () => void }) {
  const [notes, setNotes] = useState<NoteRecord[]>([]);
  const [editing, setEditing] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!repo) return;
    if (passage) setNotes(await repo.searchNotes({ scripture: passage.reference }));
    else if (post) setNotes(await repo.listNotesForPost(post.id));
  }, [post, passage, repo]);
  useEffect(() => {
    setEditing(null);
    void reload();
  }, [reload]);

  if (!post && !passage) return null;
  const snap = passage ? (passage.post ? snapshotFromPassageWithPost(passage.reference, passage.post) : snapshotFromPassage(passage.reference)) : snapshotFromPost(post!);
  const savedWith = passage ? `${passage.reference}${passage.post ? ` · ${passage.post.title}` : ''} · Scripture reference saved automatically` : `${snap.postTitle} · ${snap.creatorName} · ${snap.biblicalLocation ?? 'no location'} · ${snap.scripture.slice(0, 3).join(', ')}${snap.scripture.length > 3 ? '…' : ''}`;

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
<SheetFrame>
      <Pressable style={s.scrim} onPress={onClose} accessibilityLabel="Close notes" />
      <View style={s.sheet}>
        <View style={s.grab} />
        <Text style={s.h1}>My Bible Notes</Text>
        <Text style={s.sub}>Private to this device. No account, no cloud. Separate from comments.</Text>
        {!repo && <Text style={s.err}>Storage is unavailable, so notes cannot be saved right now.</Text>}
        <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.md }} keyboardShouldPersistTaps="handled">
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
              <Pressable key={n.uid} onPress={() => setEditing(n.uid)} style={s.card} accessibilityRole="button" accessibilityLabel="Edit note">
                <Text style={s.body}>{n.body}</Text>
                <Text style={s.meta}>
                  {n.updatedAt !== n.createdAt ? `Edited ${when(n.updatedAt)} · ` : ''}Written {when(n.createdAt)} · tap to edit
                </Text>
              </Pressable>
            ),
          )}
        </ScrollView>
      </View>
    </SheetFrame>
</Modal>
  );
}

const s = lazyStyles(() => StyleSheet.create({
  scrim: { flex: 1, backgroundColor: colors.scrim },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%', paddingBottom: space.md },
  grab: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.line, marginVertical: space.sm },
  h1: { color: colors.text, fontSize: type.title, fontWeight: '700', paddingHorizontal: space.lg },
  sub: { color: colors.textDim, fontSize: type.caption, paddingHorizontal: space.lg, marginTop: 2 },
  err: { color: colors.danger, fontSize: type.caption, paddingHorizontal: space.lg, marginTop: space.xs },
  card: { backgroundColor: colors.surfaceHi, borderRadius: radius.md, padding: space.md, gap: space.xs },
  body: { color: colors.text, fontSize: type.bodyLg, lineHeight: 22 },
  meta: { color: colors.textFaint, fontSize: type.caption },
}));
