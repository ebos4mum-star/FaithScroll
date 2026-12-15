import { SheetFrame } from '../ui/kit';
import { isPackReviewed } from '../content/review';
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Claim, Post } from '../types';
import { Icon, type IconName } from '../ui/Icon';
import { BASIS_LABEL, colors, lazyStyles, serif, radius, space, type } from '../theme';
import type { Repository } from '../db/repository';
import { ScriptureExplorer } from '../scripture/Explorer';
import { formatRef, parseRef, type Passage } from '../scripture/ref';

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

export function InfoSheet({ post, kind, onClose, onKind, onNote, prayerSaved = false, onTogglePrayer, allPosts, onOpenPost, onPassageNote }: { post: Post | null; kind: SheetKind; onClose: () => void; onKind: (k: SheetKind) => void; onNote: () => void; prayerSaved?: boolean; onTogglePrayer?: () => void; allPosts?: Post[]; onOpenPost?: (id: string) => void; onPassageNote?: (reference: string, post: Post) => void }) {
  const [exploring, setExploring] = useState<Passage | null>(null);
  useEffect(() => { setExploring(null); }, [post?.id]);
  const tabs: [SheetKind, string, IconName][] = [['heritage', 'Heritage', 'heritage'], ['scripture', 'Scripture', 'scripture'], ['prayer', 'Prayer', 'prayer']];
  const p = post?.pack;
  return (
    <Modal visible={!!post} animationType="slide" transparent onRequestClose={onClose}>
<SheetFrame>
      <Pressable style={s.scrim} onPress={onClose} accessibilityLabel="Close panel" />
      <View style={s.sheet}>
        <View style={s.grab} />
        <View style={s.tabs}>
          {tabs.map(([k, label, ic]) => (
            <Pressable key={k} onPress={() => onKind(k)} style={[s.tab, kind === k && s.tabOn]} accessibilityRole="tab" accessibilityState={{ selected: kind === k }}>
              <Icon name={ic} size={15} color={kind === k ? colors.onGold : colors.textDim} />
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
                <Text style={[s.meta, { marginBottom: space.sm }]} accessibilityLabel={isPackReviewed(p) ? 'Reviewed teaching' : 'Teaching text pending expert review'}>
                  {isPackReviewed(p) ? 'Reviewed by named reviewers.' : 'Pending expert review. Treat historical and archaeological notes as study aids, and check them against reliable sources.'}
                </Text>
                <View style={s.block}>
                  <Text style={s.h2}>The story</Text>
                  {p.story.map((para, i) => (
                    <Text key={i} style={[s.body, s.serifBody, { marginBottom: space.md }]}>{para}</Text>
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
                    <View key={i} style={s.bullet}><View style={s.dot} /><Text style={[s.body, { flex: 1 }]}>{a}</Text></View>
                  ))}
                </View>
                {(p.reflection || !!p.reflectionQuestions?.length) && (
                  <View style={[s.block, s.reflect]}>
                    <Text style={s.h2}>Reflect</Text>
                    {!!p.reflection && <Text style={[s.body, s.serifBody, { fontStyle: 'italic' }]}>{p.reflection}</Text>}
                    {p.reflectionQuestions?.map((q, i) => <Text key={i} style={[s.body, s.serifBody, { fontStyle: 'italic', marginTop: space.sm }]}>{q}</Text>)}
                  </View>
                )}
                <Text style={s.legend}>
                  Labels separate what the Bible says, what church tradition holds, and what archaeology or ancient sources support. Educational text is original to FaithScroll and has not yet had theological review.
                </Text>
              </>
            )}
            {kind === 'scripture' && exploring && allPosts && (
              <View style={s.block}>
                <ScriptureExplorer passage={exploring} posts={allPosts} onBack={() => setExploring(null)} onPassage={setExploring}
                  onOpenPost={(id) => { onClose(); onOpenPost?.(id); }}
                  onNote={(ps) => onPassageNote?.(formatRef(ps), post!)} />
              </View>
            )}
            {kind === 'scripture' && !exploring && (
              <View style={s.block}>
                <Text style={s.h2}>Related Scripture</Text>
                {p.scripture.map((r) => (
                  <View key={r.reference} style={s.ref}>
                    <Text style={s.refTitle}>{r.reference}</Text>
                    <Text style={s.body}>{r.summary}</Text>
                    {r.passage && (
                      <View style={s.quote} accessible accessibilityLabel={`Quoted passage, ${r.passage.translation}. ${r.passage.text}`}>
                        <Text style={[s.body, s.serifBody]}>{r.passage.text}</Text>
                        <Text style={s.legend}>{r.passage.translation} · {r.passage.attribution}</Text>
                      </View>
                    )}
                    {allPosts && (
                      <Pressable onPress={() => { const ps = parseRef(r.reference); if (ps) setExploring(ps); }} accessibilityRole="button" accessibilityLabel={`Experience ${r.reference}`} style={s.expBtn}>
                        <Text style={s.expText}>Experience this Scripture</Text>
                      </Pressable>
                    )}
                  </View>
                ))}
                <Text style={s.legend}>Summaries are paraphrases written for FaithScroll. FaithScroll does not contain the full Bible; the Experience view can link to a full chapter on an external site.</Text>
              </View>
            )}
            {kind === 'prayer' && (
              <View style={s.block}>
                <Text style={s.h2}>A prayer for {p.name}</Text>
                <View style={s.prayerCard}><Text style={[s.body, s.prayer]}>{p.prayer}</Text></View>
                <Text style={s.legend}>This prayer draws on: {p.prayerAnchors.join(' · ')}</Text>
                {onTogglePrayer && (
                  <Pressable onPress={onTogglePrayer} style={s.noteCta} accessibilityRole="button" accessibilityLabel={prayerSaved ? 'Remove saved prayer' : 'Save this prayer'}>
                    <Text style={s.noteCtaText}>{prayerSaved ? 'Prayer saved — tap to remove' : 'Save this prayer'}</Text>
                  </Pressable>
                )}
              </View>
            )}
            <Pressable onPress={onNote} style={s.noteCta} accessibilityRole="button">
              <Text style={s.noteCtaText}>Write a Bible note about this</Text>
            </Pressable>
          </ScrollView>
        )}
      </View>
    </SheetFrame>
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
<SheetFrame>
      <Pressable style={s.scrim} onPress={onClose} accessibilityLabel="Close comments" />
      <View style={[s.sheet, { maxHeight: '60%' }]}>
        <View style={s.grab} />
        <Text style={[s.h1, { paddingHorizontal: space.lg }]}>Comments</Text>
        <Text style={[s.legend, { paddingHorizontal: space.lg }]}>
          Demo only: real community comments arrive in a later phase. These sample comments are stored on this device and are not visible to anyone. For private study notes, use Note.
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
    </SheetFrame>
</Modal>
  );
}

const s = lazyStyles(() => StyleSheet.create({
  scrim: { flex: 1, backgroundColor: colors.scrim },
  sheet: { backgroundColor: colors.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '88%', paddingBottom: space.lg, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  grab: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.line, marginVertical: space.sm },
  tabs: { flexDirection: 'row', paddingHorizontal: space.lg, gap: space.sm, marginBottom: space.xs },
  tab: { flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingVertical: space.sm, paddingHorizontal: space.lg, minHeight: 40, borderRadius: radius.pill, backgroundColor: colors.surfaceHi },
  tabOn: { backgroundColor: colors.gold },
  tabText: { color: colors.textDim, fontWeight: '600' },
  tabTextOn: { color: colors.onGold },
  content: { padding: space.xl, paddingBottom: 48 },
  serifBody: { fontFamily: serif, fontSize: type.bodyLg, lineHeight: 28 },
  bullet: { flexDirection: 'row', gap: space.sm, marginBottom: space.sm, alignItems: 'flex-start' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold, marginTop: space.sm },
  quote: { marginTop: space.sm, paddingLeft: space.md, borderLeftWidth: 2, borderLeftColor: colors.goldDim },
  expBtn: { marginTop: space.md, alignSelf: 'flex-start', backgroundColor: colors.gold, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.sm, minHeight: 40, justifyContent: 'center' },
  expText: { color: colors.onGold, fontWeight: '800', fontSize: type.small },
  prayerCard: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.xl, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  h1: { color: colors.text, fontFamily: serif, fontSize: type.display, fontWeight: '700', lineHeight: 36 },
  h2: { color: colors.gold, fontSize: type.caption, fontWeight: '800', letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: space.sm },
  meta: { color: colors.textDim, fontSize: type.small, marginTop: space.xs },
  block: { marginTop: space.lg },
  claim: { marginBottom: space.md },
  badge: { alignSelf: 'flex-start', fontSize: type.caption, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 2, marginBottom: space.xs },
  body: { color: colors.text, fontSize: type.bodyLg, lineHeight: 25 },
  reflect: { backgroundColor: colors.surface, padding: space.lg, borderRadius: radius.lg, borderLeftWidth: 3, borderLeftColor: colors.gold },
  ref: { marginBottom: space.md, backgroundColor: colors.surface, padding: space.lg, borderRadius: radius.lg, borderLeftWidth: 3, borderLeftColor: colors.gold },
  refTitle: { color: colors.text, fontFamily: serif, fontWeight: '700', fontSize: type.title, marginBottom: space.xs },
  prayer: { fontFamily: serif, fontSize: type.title, lineHeight: 31, fontStyle: 'italic' },
  legend: { color: colors.textDim, fontSize: type.caption, marginTop: space.lg, lineHeight: 18 },
  noteCta: { marginTop: space.xl, backgroundColor: colors.gold, borderRadius: radius.pill, paddingVertical: space.md, minHeight: 48, alignItems: 'center' },
  noteCtaText: { color: colors.onGold, fontWeight: '800' },
  note: { backgroundColor: colors.surfaceHi, padding: space.md, borderRadius: radius.md, marginBottom: space.sm },
  compose: { flexDirection: 'row', gap: space.sm, paddingHorizontal: space.lg, alignItems: 'flex-end' },
  input: { flex: 1, color: colors.text, backgroundColor: colors.surfaceHi, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm, maxHeight: 100 },
  send: { backgroundColor: colors.gold, borderRadius: radius.pill, paddingHorizontal: space.lg, paddingVertical: space.md },
  sendText: { color: colors.onGold, fontWeight: '700' },
}));
