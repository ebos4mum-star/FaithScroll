import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Alert } from '../ui/alert';
import { colors, lazyStyles, radius, serif, space, type } from '../theme';
import { parseTopics } from './snapshot';

interface Props {
  initialBody?: string;
  initialTopics: string[];
  /** One-line description of what is saved automatically with the note. */
  savedWith: string;
  onSave: (body: string, topics: string[]) => Promise<void> | void;
  onCancel?: () => void;
  onDelete?: () => Promise<void> | void;
  saveLabel?: string;
}

/** Shared by the per-post Note sheet and the My Bible Notes screen. */
export function NoteEditor(p: Props) {
  const [body, setBody] = useState(p.initialBody ?? '');
  const [topics, setTopics] = useState(p.initialTopics.join(', '));
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    if (!body.trim()) return setError('Write something first.');
    setError(null);
    try {
      await p.onSave(body, parseTopics(topics));
      if (!p.initialBody) setBody('');
    } catch (e) {
      setError(String((e as Error).message ?? e));
    }
  };
  const confirmDelete = () =>
    Alert.alert('Delete this note?', 'This permanently removes the note from this device. It cannot be undone unless you have a backup.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void p.onDelete?.() },
    ]);

  return (
    <View style={s.box}>
      <TextInput value={body} onChangeText={setBody} placeholder="What is God showing you through this?" placeholderTextColor={colors.textFaint} multiline style={s.input} accessibilityLabel="Note text" textAlignVertical="top" />
      <TextInput value={topics} onChangeText={setTopics} placeholder="Topics, separated by commas" placeholderTextColor={colors.textFaint} style={s.topics} accessibilityLabel="Note topics" autoCapitalize="words" />
      <Text style={s.saved}>Saved with this note: {p.savedWith}</Text>
      {error && <Text style={s.err}>{error}</Text>}
      <View style={s.row}>
        <Pressable onPress={save} style={s.save} accessibilityRole="button" accessibilityLabel={p.saveLabel ?? "Save note"}><Text style={s.saveText}>{p.saveLabel ?? 'Save note'}</Text></Pressable>
        {p.onCancel && <Pressable onPress={p.onCancel} style={s.ghost} accessibilityRole="button"><Text style={s.ghostText}>Cancel</Text></Pressable>}
        {p.onDelete && <Pressable onPress={confirmDelete} style={s.ghost} accessibilityRole="button"><Text style={[s.ghostText, { color: colors.danger }]}>Delete</Text></Pressable>}
      </View>
    </View>
  );
}

const s = lazyStyles(() => StyleSheet.create({
  box: { gap: space.sm },
  input: { backgroundColor: colors.surface, color: colors.text, borderRadius: radius.lg, padding: space.lg, minHeight: 120, fontFamily: serif, fontSize: type.bodyLg, lineHeight: 25, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  topics: { backgroundColor: colors.surface, color: colors.text, borderRadius: radius.lg, paddingHorizontal: space.lg, minHeight: 44, fontSize: type.small, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  saved: { color: colors.textFaint, fontSize: type.caption, lineHeight: 15 },
  err: { color: colors.danger, fontSize: type.caption },
  row: { flexDirection: 'row', gap: space.sm, alignItems: 'center' },
  save: { backgroundColor: colors.gold, borderRadius: radius.pill, paddingHorizontal: space.xl, minHeight: 44, justifyContent: 'center' },
  saveText: { color: colors.onGold, fontWeight: '800' },
  ghost: { paddingHorizontal: space.md, minHeight: 44, justifyContent: 'center' },
  ghostText: { color: colors.textDim, fontWeight: '600' },
}));
