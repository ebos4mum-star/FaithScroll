import { BottomSheet, SheetFrame } from '../ui/kit';
import { isPackReviewed } from '../content/review';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Claim, LocationPack, Post } from '../types';
import { Icon, type IconName } from '../ui/Icon';
import { BASIS_LABEL, colors, lazyStyles, serif, radius, space, type } from '../theme';
import type { Repository } from '../db/repository';
import { Column, ClaimBlock, Footnote, Para, PrayerBlock, PubHeader, PubSection, ReflectionPanel, ScriptureEntry } from './Publication';
import { PlaceReflection } from './PlaceReflection';
import { FadeIn, PressableScale, haptic, useReducedMotion } from '../ui/motion';
const openStores = () => import('../db/open').then((m) => m.getStores());
import { ScriptureExplorer } from '../scripture/Explorer';
import { formatRef, parseRef, type Passage } from '../scripture/ref';
import { LOCATIONS } from '../data/locations';
import { journeysForEvent } from '../pilgrimage/journeys';
import { assetsForGeo } from '../geo/registry';
import type { HistoricalAsset } from '../types';

const STATUS_LABEL: Record<NonNullable<LocationPack['identificationStatus']>, string> = {
  documented: 'Documented location', traditional: 'Traditional site', disputed: 'Disputed identification', unknown: 'Location uncertain',
};
const STATUS_NOTE: Record<NonNullable<LocationPack['identificationStatus']>, string> = {
  documented: 'The modern site is essentially uncontested.', traditional: 'A long church or pilgrim tradition names this site; it is not independently provable.',
  disputed: 'Scholars propose more than one possible site; no identification is settled.', unknown: 'No specific modern site is confidently identified.',
};

export type SheetKind = 'heritage' | 'scripture' | 'prayer';

/** The quiet bridge from one panel to the next: watching, learning, Scripture, prayer, reflection. */
function ContinueCta({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} haptic={null} accessibilityRole="button" accessibilityLabel={label} style={s.continueCta}>
      <Text style={s.continueText}>{label}</Text>
      <Icon name="next" size={15} color={colors.gold} />
    </PressableScale>
  );
}

/** The Heritage/Scripture/Prayer tabs, with a gold indicator that glides to the selected tab instead of
 *  snapping, so switching panels reads as one continuous motion rather than three independent toggles.
 *  Falls back to an instant jump under Reduce Motion. */
function InfoTabs({ tabs, kind, onKind }: { tabs: [SheetKind, string, IconName][]; kind: SheetKind; onKind: (k: SheetKind) => void }) {
  const reduced = useReducedMotion();
  const layouts = useRef<Record<string, { x: number; width: number }>>({});
  const indicatorX = useRef(new Animated.Value(0)).current;
  const indicatorW = useRef(new Animated.Value(0)).current;
  const [ready, setReady] = useState(false);
  const moveTo = useCallback((k: SheetKind, animate: boolean) => {
    const l = layouts.current[k];
    if (!l) return;
    if (!animate || reduced) { indicatorX.setValue(l.x); indicatorW.setValue(l.width); return; }
    Animated.parallel([
      Animated.timing(indicatorX, { toValue: l.x, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.timing(indicatorW, { toValue: l.width, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
    ]).start();
  }, [indicatorX, indicatorW, reduced]);
  useEffect(() => { if (ready) moveTo(kind, true); }, [kind, ready, moveTo]);
  return (
    <View style={s.tabs} accessibilityRole="tablist">
      {ready && (
        <Animated.View pointerEvents="none" style={[s.tabIndicator, { width: indicatorW, transform: [{ translateX: indicatorX }] }]} />
      )}
      {tabs.map(([k, label, ic]) => (
        <Pressable
          key={k}
          onPress={() => { haptic('tap'); onKind(k); }}
          onLayout={(e) => { const { x, width } = e.nativeEvent.layout; layouts.current[k] = { x, width }; if (Object.keys(layouts.current).length === tabs.length && !ready) { setReady(true); moveTo(kind, false); } }}
          style={s.tab}
          accessibilityRole="tab"
          accessibilityState={{ selected: kind === k }}
          aria-selected={kind === k}
        >
          <Icon name={ic} size={15} color={kind === k ? colors.gold : colors.textDim} />
          <Text style={[s.tabText, kind === k && s.tabTextOn]}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function useOwnPrayerSave(packId: string | null, enabled: boolean) {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!enabled || !packId) return;
    let alive = true;
    openStores().then((st) => st.library.savedPrayers()).then((l) => alive && setSaved(l.some((x) => x.packId === packId))).catch(() => {});
    return () => { alive = false; };
  }, [packId, enabled]);
  const toggle = useCallback(async () => {
    if (!packId) return;
    const st = await openStores().catch(() => null);
    if (!st) return;
    if (saved) await st.library.unsavePrayer(packId); else await st.library.savePrayer(packId);
    setSaved(!saved);
  }, [packId, saved]);
  return { saved, toggle };
}

export function InfoSheet({ post, kind, onClose, onKind, onNote, prayerSaved = false, onTogglePrayer, allPosts, onOpenPost, onPassageNote, onOpenJourney, onOpenHistoricalAsset }: { post: Post | null; kind: SheetKind; onClose: () => void; onKind: (k: SheetKind) => void; onNote: () => void; prayerSaved?: boolean; onTogglePrayer?: () => void; allPosts?: Post[]; onOpenPost?: (id: string) => void; onPassageNote?: (reference: string, post: Post) => void; /** §12 "Part of a Journey": opens Walk Through the Bible on the specific event this location/Reel belongs to. */ onOpenJourney?: (journeyId: string, eventId?: string) => void; /** Phase 2 "Interactive Bible Geography": opens a Footprints of History asset tied to this place via the shared geo registry (src/geo/registry.ts). Omitted = the section simply doesn't render. */ onOpenHistoricalAsset?: (asset: HistoricalAsset) => void }) {
  const [exploring, setExploring] = useState<Passage | null>(null);
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useEffect(() => { scroller.current?.scrollTo({ y: 0, animated: false }); }, [kind, post?.id]);
  // Discover (and anywhere else) can save a heritage prayer without the caller wiring it: the sheet reads and writes the same on-device library.
  const own = useOwnPrayerSave(post?.pack.id ?? null, !onTogglePrayer);
  if (!onTogglePrayer) { prayerSaved = own.saved; onTogglePrayer = own.toggle; }
  useEffect(() => { setExploring(null); }, [post?.id]);
  const tabs: [SheetKind, string, IconName][] = [['heritage', 'Heritage', 'heritage'], ['scripture', 'Scripture', 'scripture'], ['prayer', 'Prayer', 'prayer']];
  const p = post?.pack;
  const reviewed = !!p && isPackReviewed(p);
  return (
    <Modal visible={!!post} animationType="slide" transparent onRequestClose={onClose}>
<SheetFrame>
      <Pressable style={s.scrim} onPress={onClose} accessibilityLabel="Close panel" />
      <View style={s.sheet}>
        <View style={s.grab} />
        <View style={s.tabsRow}>
          <InfoTabs tabs={tabs} kind={kind} onKind={onKind} />
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close panel" style={s.closeBtn} hitSlop={6}><Icon name="close" size={18} color={colors.textDim} /></Pressable>
        </View>
        {p && post && (
          <ScrollView ref={scroller} contentContainerStyle={s.content}>
            <FadeIn k={`${post.id}:${kind}`}>
            <Column>
            <PubHeader eyebrow={kind === 'heritage' ? p.category : kind === 'scripture' ? 'Scripture' : 'Prayer'} title={p.name} place={`${p.country ? p.country + ' · ' : ''}${p.region} · ${p.modernSetting}`}
              note={kind === 'heritage' ? (reviewed ? 'Reviewed by named reviewers.' : 'Pending expert review. Treat historical and archaeological notes as study aids and check them against reliable sources.') : undefined} />
            {kind === 'heritage' && (
              <>
                {(p.identificationStatus || p.coordinates || p.modernName) && (
                  <View style={s.placeRow}>
                    {p.identificationStatus && (
                      <View style={[s.statusBadge, { borderColor: colors[p.identificationStatus === 'disputed' ? 'disputed' : p.identificationStatus === 'traditional' ? 'tradition' : p.identificationStatus === 'documented' ? 'evidence' : 'textDim'] }]}>
                        <Text style={[s.statusText, { color: colors[p.identificationStatus === 'disputed' ? 'disputed' : p.identificationStatus === 'traditional' ? 'tradition' : p.identificationStatus === 'documented' ? 'evidence' : 'textDim'] }]}>{STATUS_LABEL[p.identificationStatus]}</Text>
                      </View>
                    )}
                    {p.modernName && p.modernName !== p.name && <Text style={s.modernName}>Known today as {p.modernName}</Text>}
                    {p.coordinates && (
                      <PressableScale onPress={() => void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${p.coordinates!.lat},${p.coordinates!.lng}`)} accessibilityRole="link" accessibilityLabel={`Open ${p.name} in Maps`} style={s.mapLink}>
                        <Icon name="pin" size={14} color={colors.gold} /><Text style={s.mapLinkText}>Open in Maps</Text>
                      </PressableScale>
                    )}
                    {p.identificationStatus && <Text style={s.statusNote}>{STATUS_NOTE[p.identificationStatus]}</Text>}
                  </View>
                )}
                <PubSection title="The story" first>
                  {p.story.map((para, i) => <Para key={i} lede={i === 0}>{para}</Para>)}
                </PubSection>
                <PubSection title="Biblical heritage"><ClaimBlock claims={p.heritage} /></PubSection>
                <PubSection title="Historical context"><ClaimBlock claims={p.historicalContext} /></PubSection>
                {!!p.interestingFacts?.length && (
                  <PubSection title="Interesting facts">
                    {p.interestingFacts.map((a, i) => (
                      <View key={i} style={s.bullet}><View style={s.dot} /><Text style={s.bulletText}>{a}</Text></View>
                    ))}
                  </PubSection>
                )}
                <PubSection title="Spiritual meaning"><Para>{p.spiritual}</Para></PubSection>
                <PubSection title="Living it today">
                  {p.application.map((a, i) => (
                    <View key={i} style={s.bullet}><View style={s.dot} /><Text style={s.bulletText}>{a}</Text></View>
                  ))}
                </PubSection>
                {(p.reflection || !!p.reflectionQuestions?.length) && <ReflectionPanel intro={p.reflection} questions={p.reflectionQuestions} />}
                {!!p.relatedLocationIds?.length && (
                  <PubSection title="Related places">
                    <View style={s.relatedRow}>
                      {p.relatedLocationIds.map((id) => { const name = LOCATIONS[id]?.name; return name ? <View key={id} style={s.relatedChip}><Text style={s.relatedText}>{name}</Text></View> : null; })}
                    </View>
                  </PubSection>
                )}
                {onOpenHistoricalAsset && assetsForGeo(p.id).length > 0 && (
                  <PubSection title="Footprints of History here">
                    {assetsForGeo(p.id).map((a) => (
                      <Pressable key={a.id} onPress={() => onOpenHistoricalAsset(a)} accessibilityRole="button" accessibilityLabel={`View ${a.title}`} style={s.journeyRow}>
                        <Icon name="history" size={14} color={colors.gold} /><Text style={s.journeyText}>{a.title}</Text>
                      </Pressable>
                    ))}
                  </PubSection>
                )}
                {onOpenJourney && journeysForEvent(p.id).length > 0 && (
                  <PubSection title="Part of a Journey">
                    {journeysForEvent(p.id).map((j) => (
                      <Pressable key={j.id} onPress={() => onOpenJourney(j.id, p.id)} accessibilityRole="button" accessibilityLabel={`Study this story in ${j.title}`} style={s.journeyRow}>
                        <Icon name="pin" size={14} color={colors.gold} /><Text style={s.journeyText}>Study this story in {j.title}</Text>
                      </Pressable>
                    ))}
                  </PubSection>
                )}
                <ContinueCta label="Continue to Scripture" onPress={() => { haptic('tap'); onKind('scripture'); }} />
                <Footnote>Labels separate what the Bible says, what church tradition holds, and what archaeology or ancient sources support. Educational text is original to FaithScroll and has not yet had theological review.</Footnote>
              </>
            )}
            {kind === 'scripture' && exploring && allPosts && (
              <View style={{ marginTop: space.md }}>
                <ScriptureExplorer passage={exploring} posts={allPosts} onBack={() => setExploring(null)} onPassage={setExploring}
                  onOpenPost={(id) => { onClose(); onOpenPost?.(id); }}
                  onNote={(ps) => onPassageNote?.(formatRef(ps), post!)} />
              </View>
            )}
            {kind === 'scripture' && !exploring && (
              <PubSection title="Related Scripture" first>
                {p.scripture.map((r) => (
                  <View key={r.reference}>
                    <ScriptureEntry reference={r.reference} summary={r.summary} passage={r.passage} />
                    {allPosts && (
                      <PressableScale onPress={() => { const ps = parseRef(r.reference); if (ps) setExploring(ps); }} accessibilityRole="button" accessibilityLabel={`Experience ${r.reference}`} style={s.expBtn}>
                        <Text style={s.expText}>Experience this Scripture</Text>
                      </PressableScale>
                    )}
                  </View>
                ))}
                <Footnote>Summaries are paraphrases written for FaithScroll. The Bible text is the World English Bible (public domain), stored on your device. Tap “Read all of chapter” to read the verses around it.</Footnote>
                <ContinueCta label="Continue to Prayer" onPress={() => { haptic('tap'); onKind('prayer'); }} />
              </PubSection>
            )}
            {kind === 'prayer' && (
              <>
                <PrayerBlock title={`A prayer for ${p.name}`} text={p.prayer} anchors={p.prayerAnchors} />
                {onTogglePrayer && (
                  <PressableScale onPress={() => { onTogglePrayer?.(); }} haptic="success" style={[s.ghostCta, prayerSaved && { backgroundColor: colors.oliveSoft }]} accessibilityRole="button" accessibilityLabel={prayerSaved ? 'Remove saved prayer' : 'Save this prayer'}>
                    <Icon name="save" size={16} color={prayerSaved ? colors.olive : colors.text} filled={prayerSaved} />
                    <Text style={s.ghostText}>{prayerSaved ? 'Saved to your library' : 'Save this prayer'}</Text>
                  </PressableScale>
                )}
                <Text style={s.afterPrayer}>When you have prayed, put into your own words what stays with you.</Text>
                <PlaceReflection packId={p.id} placeName={p.name} questions={p.reflectionQuestions ?? []} />
              </>
            )}
            <PressableScale onPress={onNote} style={s.noteCta} accessibilityRole="button">
              <Icon name="note" size={16} color={colors.onGold} />
              <Text style={s.noteCtaText}>Write a Bible note about this</Text>
            </PressableScale>
            </Column>
            </FadeIn>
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
    <BottomSheet visible={!!post} onClose={onClose} title="Comments" subtitle="Demo only: real community comments need the live community service. These sample comments stay on this device and are not visible to anyone. For private study notes, use Note.">
      <ScrollView contentContainerStyle={s.content}>
        {notes.length === 0 && <Text style={s.meta}>No demo comments yet.</Text>}
        {notes.map((n) => <Text key={n.id} style={[s.body, s.note]}>{n.body}</Text>)}
      </ScrollView>
      <View style={s.compose}>
        <TextInput value={draft} onChangeText={setDraft} placeholder="Write a demo comment…" placeholderTextColor={colors.textFaint} style={s.input} multiline accessibilityLabel="Demo comment text" />
        <Pressable onPress={submit} style={s.send} accessibilityRole="button" accessibilityLabel="Save demo comment"><Text style={s.sendText}>Save</Text></Pressable>
      </View>
    </BottomSheet>
  );
}

const s = lazyStyles(() => StyleSheet.create({
  placeRow: { marginTop: space.md, marginBottom: space.sm, gap: space.xs },
  statusBadge: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 3 },
  statusText: { fontSize: type.caption, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase' },
  statusNote: { color: colors.textFaint, fontSize: type.caption, lineHeight: 17, marginTop: 2 },
  modernName: { color: colors.textDim, fontSize: type.small, fontStyle: 'italic' },
  mapLink: { flexDirection: 'row', alignItems: 'center', gap: space.xs, alignSelf: 'flex-start' },
  mapLinkText: { color: colors.gold, fontWeight: '700', fontSize: type.small },
  relatedRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  relatedChip: { backgroundColor: colors.surfaceHi, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.xs },
  relatedText: { color: colors.text, fontSize: type.small, fontWeight: '600' },
  journeyRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginBottom: space.xs },
  journeyText: { color: colors.gold, fontWeight: '600', fontSize: type.small },
  scrim: { flex: 1, backgroundColor: colors.scrim },
  sheet: { backgroundColor: colors.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '90%', width: '100%', maxWidth: 820, alignSelf: 'center', paddingBottom: space.lg },
  grab: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: colors.line, marginVertical: space.sm },
  tabsRow: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  tabs: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg, gap: space.lg },
  tab: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: 44 },
  tabIndicator: { position: 'absolute', left: 0, bottom: 0, height: 2, backgroundColor: colors.gold },
  tabText: { color: colors.textDim, fontWeight: '600', fontSize: type.body },
  tabTextOn: { color: colors.text },
  closeBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: space.xl, paddingTop: space.xl, paddingBottom: 48 },
  bullet: { flexDirection: 'row', gap: space.md, marginBottom: space.md, alignItems: 'flex-start' },
  bulletText: { flex: 1, color: colors.text, fontSize: type.bodyLg, lineHeight: 25 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.olive, marginTop: 10 },
  expBtn: { marginTop: -space.sm, marginBottom: space.xl, alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: space.lg, minHeight: 40, justifyContent: 'center', backgroundColor: colors.surfaceHi },
  expText: { color: colors.gold, fontWeight: '700', fontSize: type.small },
  ghostCta: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.surfaceHi, borderRadius: radius.pill, paddingHorizontal: space.xl, minHeight: 44 },
  ghostText: { color: colors.text, fontWeight: '600', fontSize: type.body },
  continueCta: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 48, paddingHorizontal: space.xl, marginTop: space.xl, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.goldDim },
  continueText: { color: colors.gold, fontWeight: '700', fontSize: type.body, letterSpacing: 0.3 },
  afterPrayer: { color: colors.textDim, fontFamily: serif, fontStyle: 'italic', fontSize: type.bodyLg, lineHeight: 24, textAlign: 'center', marginTop: space.xl },
  noteCta: { marginTop: space.xl, backgroundColor: colors.gold, borderRadius: radius.pill, minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm },
  noteCtaText: { color: colors.onGold, fontWeight: '700' },
  h1: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '600', lineHeight: 28 },
  meta: { color: colors.textDim, fontSize: type.small, marginTop: space.xs },
  legend: { color: colors.textDim, fontSize: type.caption, marginTop: space.lg, lineHeight: 18 },
  body: { color: colors.text, fontSize: type.bodyLg, lineHeight: 25 },
  note: { backgroundColor: colors.surface, padding: space.lg, borderRadius: radius.lg, marginBottom: space.sm },
  compose: { flexDirection: 'row', gap: space.sm, paddingHorizontal: space.xl, paddingTop: space.sm, alignItems: 'flex-end' },
  input: { flex: 1, color: colors.text, backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, paddingHorizontal: space.lg, paddingVertical: space.md, minHeight: 48, maxHeight: 110 },
  send: { backgroundColor: colors.gold, borderRadius: radius.pill, paddingHorizontal: space.xl, minHeight: 48, justifyContent: 'center' },
  sendText: { color: colors.onGold, fontWeight: '700' },
}));
