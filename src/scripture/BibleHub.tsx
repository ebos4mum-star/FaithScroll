import React, { useCallback, useContext, useEffect, useState } from 'react';
import { Animated, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { capsuleClearance } from '../ui/FloatingTabBar';
import { BibleScreen } from './BibleScreen';
import { NotesScreen } from '../notes/NotesScreen';
import { ProtectedGate } from '../pin/ProtectedGate';
import { bookIndex } from './books';
import { getPassage } from './bible';
import { parseRef } from './ref';
import { loadReaderState, saveBookmarks, saveHighlights, type Hue, type ReaderState } from './readerState';
import { getStores } from '../db/open';
import type { Repository } from '../db/repository';
import type { Post } from '../types';
import { session, type BibleSeg } from '../state/session';
import { Empty, Eyebrow, StateCard } from '../ui/kit';
import { FadeIn, PressableScale, useSlidingIndicator } from '../ui/motion';
import { colors, lazyStyles, radius, serif, space, type } from '../theme';
import { Icon } from '../ui/Icon';
import { LibraryFrame } from './world/BibleWorld';

const SEGS: [BibleSeg, string][] = [['read', 'Read'], ['notes', 'Notes'], ['highlights', 'Highlights'], ['bookmarks', 'Bookmarks']];
const HUE_COLOR: Record<Hue, string> = { gold: '#C7A65E', olive: '#A4AF74', rose: '#D98E86', sky: '#86B4CF' };

/** The Bible tab: Read (the reader), and your Notes, Highlights and Bookmarks. All personal records are the existing ones. */
export function BibleHub({ request, onRequestConsumed, active, onPrefsChanged, onOpenPost, onExperience, notesVersion, posts = [], onOpenJourney }: { request?: { reference?: string; nonce: number } | null; onRequestConsumed?: () => void; active: boolean; onPrefsChanged?: () => void; onOpenPost: (id: string) => void; onExperience?: (reference: string) => void; notesVersion: number; /** The catalog, so Read and Scroll can show "see the real place" cards. */ posts?: Post[]; onOpenJourney?: (journeyId: string, eventId?: string) => void }) {
  const [seg, setSegState] = useState<BibleSeg>(session.bibleSeg);
  const setSeg = (s: BibleSeg) => { session.bibleSeg = s; setSegState(s); };
  const [deep, setDeep] = useState(false);
  const [req, setReq] = useState(request ?? null);
  useEffect(() => { if (request) { setReq(request); setSeg('read'); } }, [request?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps
  const open = useCallback((reference: string) => { setReq({ reference, nonce: Date.now() }); setSeg('read'); }, []);
  const showHeader = seg !== 'read' || !deep;
  const { indicatorX, indicatorW, ready, onLayoutFor } = useSlidingIndicator(seg, SEGS.length);
  return (
    <View style={{ flex: 1 }}>
      {showHeader && (
        <FadeIn style={{ paddingHorizontal: space.lg, paddingTop: space.lg }}>
          <Eyebrow>BIBLE</Eyebrow>
          <Text style={st.heroTitle}>Scripture, Unhurried</Text>
          <Text style={st.heroSubtitle}>World English Bible · works offline</Text>
          <View style={st.segWrap} accessibilityRole="tablist">
            {ready && <Animated.View pointerEvents="none" style={[st.segIndicator, { width: indicatorW, transform: [{ translateX: indicatorX }] }]} />}
            {SEGS.map(([id, label]) => (
              <PressableScale key={id} onPress={() => setSeg(id)} onLayout={onLayoutFor(id)} style={st.seg} accessibilityRole="tab" accessibilityLabel={id === 'read' ? 'Read the Bible' : `Bible ${label.toLowerCase()}`} accessibilityState={{ selected: seg === id }} haptic={null}>
                <Text style={[st.segText, seg === id && st.segTextOn]}>{label}</Text>
              </PressableScale>
            ))}
          </View>
        </FadeIn>
      )}
      <FadeIn k={seg} style={{ flex: 1 }}>
        {seg === 'read' && <BibleScreen request={req} onRequestConsumed={() => { setReq(null); onRequestConsumed?.(); }} active={active} onPrefsChanged={onPrefsChanged} onDepth={setDeep} posts={posts} onOpenPost={onOpenPost} onOpenJourney={onOpenJourney} />}
        {seg === 'notes' && <ProtectedGate><NotesScreen onOpenPost={onOpenPost} refreshKey={notesVersion} onExperience={onExperience} /></ProtectedGate>}
        {seg === 'highlights' && <Marks kind="highlights" onOpen={open} onBrowse={() => setSeg('read')} />}
        {seg === 'bookmarks' && <Marks kind="bookmarks" onOpen={open} onBrowse={() => setSeg('read')} />}
      </FadeIn>
    </View>
  );
}

interface Item { ref: string; hue?: Hue; at?: number }
const order = (ref: string) => { const p = parseRef(ref); return p ? [bookIndex(p.book), p.chapter ?? 0, p.verse ?? 0] : [999, 0, 0]; };

/** Your highlighted or bookmarked verses with their text; tap one to open the chapter at that verse. */
function Marks({ kind, onOpen, onBrowse }: { kind: 'highlights' | 'bookmarks'; onOpen: (ref: string) => void; onBrowse: () => void }) {
  // Without this, the last bookmark/highlight row's "Remove" control sat behind the floating tab bar capsule.
  const insets = useContext(SafeAreaInsetsContext);
  const bottomClearance = capsuleClearance(insets?.bottom ?? 0, space.lg);
  const [repo, setRepo] = useState<Repository | null>(null);
  const [state, setState] = useState<ReaderState | null>(null);
  const [text, setText] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState(false);
  useEffect(() => { getStores().then(async (s) => { setRepo(s.repo); setState(await loadReaderState(s.repo)); }).catch(() => setFailed(true)); }, []);
  const items: Item[] = !state ? [] : kind === 'highlights'
    ? Object.entries(state.highlights).map(([ref, hue]) => ({ ref, hue }))
    : state.bookmarks.map((b) => ({ ref: b.ref, at: b.at }));
  items.sort((a, b) => { const x = order(a.ref), y = order(b.ref); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; });
  const key = items.map((i) => i.ref).join('|');
  useEffect(() => {
    let alive = true;
    (async () => {
      // Flushed in small batches rather than one `setText` per verse: with a large highlight/bookmark
      // collection (hundreds of saved verses), one state update per item meant hundreds of re-renders of
      // this whole screen in a row for one mount. Batching keeps the same progressive "text fills in as it
      // loads" feel (still visibly incremental) while cutting re-render count by ~10x.
      let batch: Record<string, string> = {};
      let sinceFlush = 0;
      const flush = () => { if (!alive || !sinceFlush) return; setText((t) => ({ ...t, ...batch })); batch = {}; sinceFlush = 0; };
      for (const it of items.slice(0, 200)) {
        if (!alive) return;
        if (text[it.ref] !== undefined) continue;
        const p = parseRef(it.ref);
        const pt = p ? await getPassage(p).catch(() => null) : null;
        if (!alive) return;
        batch[it.ref] = pt ? pt.verses.map((v) => v.text).join(' ') : '';
        sinceFlush += 1;
        if (sinceFlush >= 20) flush();
      }
      flush();
    })();
    return () => { alive = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const remove = async (ref: string) => {
    if (!repo || !state) return;
    if (kind === 'highlights') { const next = { ...state.highlights }; delete next[ref]; await saveHighlights(repo, next); setState({ ...state, highlights: next }); }
    else { const next = state.bookmarks.filter((b) => b.ref !== ref); await saveBookmarks(repo, next); setState({ ...state, bookmarks: next }); }
  };
  const renderItem = ({ item: it }: { item: Item }) => {
    const tint = it.hue ? HUE_COLOR[it.hue] : colors.gold;
    return (
      <LibraryFrame color={tint} style={st.card}>
        <View pointerEvents="none" style={[st.badge, { backgroundColor: tint }]}><Icon name={kind === 'highlights' ? 'star' : 'save'} size={12} color={colors.onGold} filled /></View>
        <Pressable onPress={() => onOpen(it.ref)} accessibilityRole="button" accessibilityLabel={`Open ${it.ref}`}>
          <View style={st.refRow}>
            {it.hue && <View style={[st.dot, { backgroundColor: HUE_COLOR[it.hue] }]} />}
            <Text style={st.ref}>{it.ref}</Text>
          </View>
          {!!text[it.ref] && <Text style={st.verse} numberOfLines={4}>{text[it.ref]}</Text>}
        </Pressable>
        <Pressable onPress={() => void remove(it.ref)} accessibilityRole="button" accessibilityLabel={`Remove ${kind === 'highlights' ? 'highlight' : 'bookmark'} ${it.ref}`} hitSlop={8}><Text style={st.rm}>Remove</Text></Pressable>
      </LibraryFrame>
    );
  };
  return (
    // A FlatList, not a `ScrollView`+`.map()`: highlights/bookmarks can grow into the hundreds over time, and
    // an unbounded ScrollView mounts every single row (every `LibraryFrame`/`Pressable`/animated value inside
    // it) up front, whether on screen or not. FlatList only mounts what's near the viewport.
    <FlatList
      data={items}
      keyExtractor={(it) => it.ref}
      renderItem={renderItem}
      contentContainerStyle={{ padding: space.lg, paddingBottom: bottomClearance }}
      ListHeaderComponent={<>
        {failed && <Empty text="Your reading marks could not be opened. Nothing was deleted." />}
        {state && !items.length && (
          kind === 'highlights'
            ? <StateCard icon="star" title="Let His Word stay with you." text="Highlight verses that speak to your heart." action={{ label: 'Read Scripture', onPress: onBrowse }} />
            : <StateCard icon="save" title="Words worth remembering." text="Bookmark meaningful verses and return to them anytime." action={{ label: 'Explore the Bible', onPress: onBrowse }} />
        )}
      </>}
      ListFooterComponent={<Text style={st.fine}>Tap a verse to open it in the reader. Notes on verses are in Notes.</Text>}
      initialNumToRender={12}
      windowSize={7}
      removeClippedSubviews
    />
  );
}

const st = lazyStyles(() => StyleSheet.create({
  heroTitle: { color: colors.text, fontFamily: serif, fontSize: type.display, lineHeight: type.display + 6, fontWeight: '700', marginTop: space.xs },
  heroSubtitle: { color: colors.textDim, fontSize: type.small, marginTop: 2, marginBottom: space.md },
  segWrap: { flexDirection: 'row', marginBottom: space.sm },
  seg: { paddingVertical: space.sm, paddingHorizontal: space.md, minHeight: 40, justifyContent: 'center' },
  segIndicator: { position: 'absolute', left: 0, bottom: 0, height: 2, backgroundColor: colors.gold },
  segText: { color: colors.textDim, fontSize: type.body, fontWeight: '700' },
  segTextOn: { color: colors.text },
  card: { backgroundColor: colors.surface, marginBottom: space.sm, position: 'relative' },
  badge: { position: 'absolute', top: -8, right: space.md, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  refRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  dot: { width: 12, height: 12, borderRadius: 6 },
  ref: { color: colors.gold, fontSize: type.caption, fontWeight: '800', letterSpacing: 1.1, textTransform: 'uppercase' },
  verse: { color: colors.text, fontFamily: serif, fontSize: type.bodyLg, lineHeight: 25, marginTop: space.xs },
  rm: { color: colors.textDim, fontSize: type.small, fontWeight: '700', marginTop: space.sm },
  fine: { color: colors.textFaint, fontSize: type.caption, marginTop: space.lg },
}));
