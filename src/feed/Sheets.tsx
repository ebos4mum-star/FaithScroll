import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Claim, Post } from '../types';
import { BASIS_LABEL, colors } from '../theme';
import type { Repository } from '../db/repository';

export type SheetKind = 'heritage' | 'scripture' | 'prayer';

function ClaimList({ title, claims }: { title: string; claims: Claim[] }) {
  return (
    <View style={s.block}>
      <Text style={s.h2}>{title}</Text>
      {claims.map((c, i) => (
        <View key={i} style={s.claim}>
          <Text style={[s.badge, { color: colors[c.basis], borderColor: colors[c.basis] }]}>{BASIS_LABEL[c.basis]}</Text>
          <Text style={s.body}>{c.text}</Text>
        </View>
      ))}
    </View>
  );
}

export function InfoSheet({ post, kind, onClose, onKind, onNote, prayerSaved = false, onTogglePrayer }: { post: Post | null; kind: SheetKind; onClose: () => void; onKind: (k: SheetKind) => void; onNote: () => void; prayerSaved?: boolean; onTogglePrayer?: () => void }) {
  const tabs: [SheetKind, string][] = [['heritage', 'Heritage'], ['scripture', 'Scripture'], ['prayer', 'Prayer']];
  const p = post?.pack;
  return (
    <Modal visible={!!post} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={s.scrim} onPress={onClose} accessibilityLabel="Close panel" />
      <View style={s.sheet}>
        <View style={s.grab} />
        <View style={s.tabs}>
          {tabs.map(([k, label]) => (
            <Pressable key={k} onPress={() => onKind(k)} style={[s.tab, kind === k && s.tabOn]} accessibilityRole="tab" accessibilityState={{ selected: kind === k }}>
              <Text style={[s.tabText, kind === k && s.tabTextOn]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        {p && post && (
          <ScrollView contentContainerStyle={s.content}>
            <Text style={s.h1}>{p.name}</Text>
            <Text style={s.meta}>{p.region} · {p.modernSetting}</Text>
            {kind === 'heritage' && (
              <>
                <View style={s.block}>
                  <Text style={s.h2}>The story</Text>
                  {p.story.map((para, i) => (
                    <Text key={i} style={[s.body, { marginBottom: 10 }]}>{para}</Text>
                  ))}
                </View>
                <ClaimList title="Biblical heritage" claims={p.heritage} />
                <ClaimList title="Historical context" claims={p.historicalContext} />
                <View style={s.block}>
                  <Text style={s.h2}>Spiritual meaning</Text>
                  <Text style={s.body}>{p.spiritual}</Text>
                </View>
                <View style={s.block}>
                  <Text style={s.h2}>Living it today</Text>
                  {p.application.map((a, i) => (
                    <Text key={i} style={[s.body, { marginBottom: 8 }]}>•  {a}</Text>
                  ))}
                </View>
                {p.reflection && (
                  <View style={[s.block, s.reflect]}>
                    <Text style={s.h2}>Reflect</Text>
                    <Text style={[s.body, { fontStyle: 'italic' }]}>{p.reflection}</Text>
                  </View>
                )}
                <Text style={s.legend}>
                  Labels separate what the Bible says, what church tradition holds, and what archaeology or ancient sources support. Educational text is original to FaithScroll and has not yet had theological review.
                </Text>
              </>
            )}
            {kind === 'scripture' && (
              <View style={s.block}>
                <Text style={s.h2}>Related Scripture</Text>
                {p.scripture.map((r) => (
                  <View key={r.reference} style={s.ref}>
                    <Text style={s.refTitle}>{r.reference}</Text>
                    <Text style={s.body}>{r.summary}</Text>
                  </View>
                ))}
                <Text style={s.legend}>Summaries are paraphrases. Open your own Bible to read the passage in full.</Text>
              </View>
            )}
            {kind === 'prayer' && (
              <View style={s.block}>
                <Text style={s.h2}>A prayer for {p.name}</Text>
                <Text style={[s.body, s.prayer]}>{p.prayer}</Text>
                <Text style={s.legend}>This prayer draws on: {p.prayerAnchors.join(' · ')}</Text>
                {onTogglePrayer && (
                  <Pressable onPress={onTogglePrayer} style={s.noteCta} accessibilityRole="button" accessibilityLabel={prayerSaved ? 'Remove saved prayer' : 'Save this prayer'}>
                    <Text style={s.noteCtaText}>{prayerSaved ? '✓ Prayer saved — tap to remove' : '🙏 Save this prayer'}</Text>
                  </Pressable>
                )}
              </View>
            )}
            <Pressable onPress={onNote} style={s.noteCta} accessibilityRole="button">
              <Text style={s.noteCtaText}>📝  Write a Bible note about this</Text>
            </Pressable>
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}

export function CommentSheet({ post, repo, onClose }: { post: Post | null; repo: Repository | null; onClose: () => void }) {
  const [notes, setNotes] = useState<{ id: number; body: string }[]>([]);
  const [draft, setDraft] = useState('');
  useEffect(() => {
    if (post && repo) repo.listComments(post.id).then(setNotes);
  }, [post, repo]);
  const submit = async () => {
    if (!post || !repo || !draft.trim()) return;
    await repo.addComment(post.id, draft);
    setDraft('');
    setNotes(await repo.listComments(post.id));
  };
  return (
    <Modal visible={!!post} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={s.scrim} onPress={onClose} accessibilityLabel="Close comments" />
      <View style={[s.sheet, { maxHeight: '60%' }]}>
        <View style={s.grab} />
        <Text style={[s.h1, { paddingHorizontal: 20 }]}>Comments</Text>
        <Text style={[s.legend, { paddingHorizontal: 20 }]}>
          Demo only: real community comments arrive in a later phase. These sample comments are stored on this device and are not visible to anyone. For private study notes, use 📝 Note.
        </Text>
        <ScrollView contentContainerStyle={s.content}>
          {notes.length === 0 && <Text style={s.meta}>No demo comments yet.</Text>}
          {notes.map((n) => (
            <Text key={n.id} style={[s.body, s.note]}>{n.body}</Text>
          ))}
        </ScrollView>
        <View style={s.compose}>
          <TextInput value={draft} onChangeText={setDraft} placeholder="Write a demo comment…" placeholderTextColor={colors.textFaint} style={s.input} multiline />
          <Pressable onPress={submit} style={s.send} accessibilityRole="button" accessibilityLabel="Save demo comment">
            <Text style={s.sendText}>Save</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '82%', paddingBottom: 16 },
  grab: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.line, marginVertical: 10 },
  tabs: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 4 },
  tab: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 999, backgroundColor: colors.surfaceHi },
  tabOn: { backgroundColor: colors.gold },
  tabText: { color: colors.textDim, fontWeight: '600' },
  tabTextOn: { color: '#1A1408' },
  content: { padding: 20, paddingBottom: 40 },
  h1: { color: colors.text, fontSize: 22, fontWeight: '700' },
  h2: { color: colors.gold, fontSize: 13, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 },
  meta: { color: colors.textDim, fontSize: 13, marginTop: 4 },
  block: { marginTop: 20 },
  claim: { marginBottom: 12 },
  badge: { alignSelf: 'flex-start', fontSize: 10, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, marginBottom: 4 },
  body: { color: colors.text, fontSize: 15, lineHeight: 23 },
  reflect: { backgroundColor: colors.surfaceHi, padding: 14, borderRadius: 14 },
  ref: { marginBottom: 14 },
  refTitle: { color: colors.text, fontWeight: '700', fontSize: 16, marginBottom: 2 },
  prayer: { fontSize: 17, lineHeight: 27, fontStyle: 'italic' },
  legend: { color: colors.textFaint, fontSize: 12, marginTop: 20, lineHeight: 18 },
  noteCta: { marginTop: 24, backgroundColor: colors.gold, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  noteCtaText: { color: '#1A1408', fontWeight: '800' },
  note: { backgroundColor: colors.surfaceHi, padding: 12, borderRadius: 12, marginBottom: 8 },
  compose: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, alignItems: 'flex-end' },
  input: { flex: 1, color: colors.text, backgroundColor: colors.surfaceHi, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, maxHeight: 100 },
  send: { backgroundColor: colors.gold, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 11 },
  sendText: { color: '#1A1408', fontWeight: '700' },
});
