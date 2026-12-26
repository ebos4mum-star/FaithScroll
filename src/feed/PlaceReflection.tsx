import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { LibraryStore, ReflectionRecord } from '../db/library';
import { Button } from '../ui/kit';
import { haptic } from '../ui/motion';
import { Eyebrow } from '../ui/kit';
import { colors, lazyStyles, radius, space, type } from '../theme';

/**
 * Where a place's reflection questions become the viewer's own words. Saved on this device (Daily Faith → Journey → Personal reflections),
 * tied to the place, and shown again here so the thread from Scripture to prayer to reflection is never lost.
 */
export function PlaceReflection({ packId, placeName, questions }: { packId: string; placeName: string; questions: string[] }) {
  const [lib, setLib] = useState<LibraryStore | null>(null);
  const [mine, setMine] = useState<ReflectionRecord[]>([]);
  const [q, setQ] = useState(0);
  const [body, setBody] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const reload = useCallback(async (l: LibraryStore) => { setMine((await l.listReflections()).filter((r) => r.packId === packId)); }, [packId]);
  useEffect(() => { let alive = true; import('../db/open').then((m) => m.getStores()).then((s) => { if (!alive) return; setLib(s.library); return reload(s.library); }).catch(() => alive && setMsg('Your library could not be opened, so reflections cannot be saved right now.')); return () => { alive = false; }; }, [reload]);
  const prompt = questions[q] ?? `What stays with you from ${placeName}?`;
  const save = async () => {
    if (!lib) return;
    try { await lib.createReflection({ kind: 'free', packId, prompt, body }); haptic('success'); setBody(''); setMsg('Saved to Daily Faith → Journey → Personal reflections. Only on this device.'); await reload(lib); }
    catch (e) { setMsg(String((e as Error).message)); }
  };
  return (
    <View style={s.box} accessibilityLabel="Write your reflection">
      <Eyebrow tone="olive">Your reflection</Eyebrow>
      {questions.length > 1 && (
        <View style={s.qRow}>{questions.map((_, i) => <Text key={i} onPress={() => setQ(i)} accessibilityRole="button" accessibilityLabel={`Question ${i + 1}`} style={[s.qChip, i === q && s.qChipOn]}>{i + 1}</Text>)}</View>
      )}
      <Text style={s.prompt}>{prompt}</Text>
      <TextInput value={body} onChangeText={setBody} multiline placeholder="Write in your own words…" placeholderTextColor={colors.textFaint} style={s.input} accessibilityLabel="Your reflection" maxLength={4000} />
      <Button label="Save my reflection" disabled={!body.trim() || !lib} onPress={() => void save()} />
      {msg && <Text style={s.msg} accessibilityRole="alert">{msg}</Text>}
      {mine.length > 0 && (
        <View style={{ marginTop: space.md }}>
          <Text style={s.past}>Your earlier reflections here</Text>
          {mine.slice(0, 3).map((r) => (
            <View key={r.uid} style={s.item}><Text style={s.date}>{new Date(r.updatedAt).toLocaleDateString()} · {r.prompt}</Text><Text style={s.text}>{r.body}</Text></View>
          ))}
        </View>
      )}
    </View>
  );
}

const s = lazyStyles(() => StyleSheet.create({
  box: { marginTop: space.lg, padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.surface },
  qRow: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
  qChip: { minWidth: 32, textAlign: 'center', paddingVertical: 6, borderRadius: radius.pill, backgroundColor: colors.surfaceHi, color: colors.text, fontWeight: '700', overflow: 'hidden' },
  qChipOn: { backgroundColor: colors.gold, color: colors.onGold },
  prompt: { color: colors.text, fontSize: type.bodyLg, lineHeight: 24, marginTop: space.sm, fontStyle: 'italic' },
  input: { backgroundColor: colors.surfaceHi, color: colors.text, borderRadius: radius.md, padding: space.md, minHeight: 90, marginVertical: space.sm, fontSize: type.bodyLg, textAlignVertical: 'top' },
  msg: { color: colors.olive, fontSize: type.small, marginTop: space.xs },
  past: { color: colors.textDim, fontSize: type.caption, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  item: { marginTop: space.sm },
  date: { color: colors.textDim, fontSize: type.caption },
  text: { color: colors.text, fontSize: type.body, lineHeight: 22 },
}));
