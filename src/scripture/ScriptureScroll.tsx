import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, FlatList, LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import type { Post } from '../types';
import type { Repository } from '../db/repository';
import { getChapter, WEB_ATTRIBUTION, type ChapterText } from './bible';
import type { Passage } from './ref';
import { copyVerses, shareVerses } from './verseShare';
import { HUES, saveBookmarks, saveHighlights, saveLastRead, verseRef, quoteVerses, type Hue, type ReaderState } from './readerState';
import { placesForVerse } from './placesIndex';
import { LocationPreview } from './LocationPreview';
import { Icon } from '../ui/Icon';
import { Pill, Skeleton } from '../ui/kit';
import { FadeIn, PressableScale, haptic, useReducedMotion } from '../ui/motion';
import { NoteSheet } from '../notes/NoteSheet';
import { colors, lazyStyles, radius, serif, space, type } from '../theme';

const HUE_DOT: Record<Hue, string> = { gold: '#C7A65E', olive: '#7C8F4E', rose: '#C97878', sky: '#6496C8' };
const HUE_BG: Record<Hue, string> = { gold: 'rgba(199,166,94,0.38)', olive: 'rgba(120,140,80,0.38)', rose: 'rgba(201,120,120,0.34)', sky: 'rgba(100,150,200,0.34)' };
const HUE_TRANSPARENT = 'rgba(0,0,0,0)';

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList) as unknown as new () => FlatList<ChapterText['verses'][number]>;

/** A verse's own scroll-linked "page-like" motion (brief §2A): a subtle perspective tilt + parallax rise/fall
 *  as it approaches and leaves the center of the screen, reading as one continuous unrolling scroll rather than
 *  a plain page-by-page swap. Deliberately gentle -- the brief's own "do not make verses difficult to read
 *  during or after transitions" -- and purely derived from `scrollY` (no loop, nothing moves once scrolling
 *  stops, satisfying "peaceful reading state", §2G). */
function useCardMotion(scrollY: Animated.Value, index: number, height: number, reduced: boolean) {
  return useMemo(() => {
    if (reduced || !height) return { opacity: 1 as const, transform: [] as const };
    const center = index * height;
    const inputRange = [center - height, center, center + height];
    return {
      opacity: scrollY.interpolate({ inputRange, outputRange: [0.82, 1, 0.82], extrapolate: 'clamp' }),
      transform: [
        { perspective: 900 },
        { translateY: scrollY.interpolate({ inputRange, outputRange: [26, 0, -26], extrapolate: 'clamp' }) },
        { rotateX: scrollY.interpolate({ inputRange, outputRange: ['6deg', '0deg', '-6deg'], extrapolate: 'clamp' }) },
      ] as const,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollY, index, height, reduced]);
}

/** A decorative ribbon that springs into place the moment a verse is genuinely bookmarked, and retracts the
 *  moment it's removed (brief §2C) -- driven entirely by the real `on` prop, never an optimistic guess, so it
 *  always reconciles to the actual saved state. */
function BookmarkRibbon({ on, reduced }: { on: boolean; reduced: boolean }) {
  const v = useRef(new Animated.Value(on ? 1 : 0)).current;
  const prevOn = useRef(on);
  useEffect(() => {
    if (prevOn.current === on) return;
    prevOn.current = on;
    if (reduced) { v.setValue(on ? 1 : 0); return; }
    Animated.spring(v, { toValue: on ? 1 : 0, useNativeDriver: true, friction: 7, tension: 70 }).start();
    if (on) haptic('success');
  }, [on, reduced, v]);
  return (
    <Animated.View pointerEvents="none" style={[s.ribbon, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-14, 0] }) }, { scaleY: v }] }]}>
      <Icon name="save" size={14} color={colors.onGold} filled />
    </Animated.View>
  );
}

/** One highlight dot in the action tray: a small spring pop when it becomes the active color, rather than an
 *  instant style swap (brief §2E, "animated selection indicators"). */
function HueDot({ hue, active, reduced, onPress, n }: { hue: Hue; active: boolean; reduced: boolean; onPress: () => void; n: number }) {
  const v = useRef(new Animated.Value(active ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) { v.setValue(active ? 1 : 0); return; }
    Animated.spring(v, { toValue: active ? 1 : 0, useNativeDriver: true, friction: 6, tension: 80 }).start();
  }, [active, reduced, v]);
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={`Highlight verse ${n} ${hue}`} style={s.dot} haptic={null}>
      <View style={[s.dotFill, { backgroundColor: HUE_DOT[hue] }]} />
      <Animated.View pointerEvents="none" style={[s.dotRing, { opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]} />
    </PressableScale>
  );
}

/** One verse's full card: scroll-linked page motion (`useCardMotion`), a bookmark ribbon, animated highlight
 *  dots and a color-sweep when a highlight is applied or changed. Kept as its own component (rather than an
 *  inline `renderItem` closure) specifically so these can use hooks safely -- each list cell gets a stable
 *  component identity FlatList itself manages, which inline hooks-in-a-callback would not reliably have. */
function VerseCard({ v, book, chapter, total, height, index, scrollY, reduced, hue, bookmarked, isLast, onHue, onBookmark, onNote, onShare, onCopy, onGo, onSwitchMode, places, onWatch }: {
  v: ChapterText['verses'][number]; book: string; chapter: number; total: number; height: number; index: number; scrollY: Animated.Value; reduced: boolean;
  hue: Hue | undefined; bookmarked: boolean; isLast: boolean;
  onHue: (h: Hue | null) => void; onBookmark: () => void; onNote: () => void; onShare: () => void; onCopy: () => void;
  onGo: (p: Passage | null) => void; onSwitchMode: () => void; places: ReturnType<typeof placesForVerse>; onWatch: (postId: string) => void;
}) {
  const motion = useCardMotion(scrollY, index, height, reduced);
  const sweep = useRef(new Animated.Value(1)).current;
  // `useState`, not a ref: the sweep's `outputRange` must be recomputed on a render that happens AFTER the
  // colors change, not read from a ref mutated inside the effect that follows the render -- a ref write there
  // can't un-stale an `interpolate()` node this same render already built with the old colors, which left the
  // highlight visibly not sweeping at all when first tried on-device.
  const [colorRange, setColorRange] = useState<[string, string]>([hue ? HUE_BG[hue] : HUE_TRANSPARENT, hue ? HUE_BG[hue] : HUE_TRANSPARENT]);
  const prevHue = useRef(hue);
  useEffect(() => {
    if (prevHue.current === hue) return;
    const from = prevHue.current ? HUE_BG[prevHue.current] : HUE_TRANSPARENT;
    const to = hue ? HUE_BG[hue] : HUE_TRANSPARENT;
    prevHue.current = hue;
    setColorRange([from, to]);
    sweep.setValue(0);
    if (reduced) { sweep.setValue(1); return; }
    Animated.timing(sweep, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [hue, reduced, sweep]);
  const highlightColor = sweep.interpolate({ inputRange: [0, 1], outputRange: colorRange });

  return (
    <Animated.View style={[s.card, { height, opacity: motion.opacity, transform: motion.transform as never }]}>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <View style={s.refChip}><Text style={s.refChipText}>{book} {chapter}:{v.n}</Text></View>
        <View>
          <Animated.View pointerEvents="none" style={[s.highlightSweep, { backgroundColor: highlightColor }]} />
          <Text style={s.verseText}>{v.text}</Text>
          <BookmarkRibbon on={bookmarked} reduced={reduced} />
        </View>
        {places.map((m) => <LocationPreview key={m.post.pack.id} match={m} onWatch={() => onWatch(m.post.id)} />)}
      </View>
      <View style={s.actionsTray}>
        {HUES.map((h) => <HueDot key={h} hue={h} n={v.n} active={hue === h} reduced={reduced} onPress={() => onHue(hue === h ? null : h)} />)}
        <PressableScale onPress={onBookmark} accessibilityRole="button" accessibilityLabel={bookmarked ? `Remove bookmark, verse ${v.n}` : `Bookmark verse ${v.n}`} style={s.act} haptic="tap"><Icon name="save" size={18} color={bookmarked ? colors.gold : colors.textDim} filled={bookmarked} /></PressableScale>
        <PressableScale onPress={onNote} accessibilityRole="button" accessibilityLabel={`Write a note on verse ${v.n}`} style={s.act} haptic="tap"><Icon name="note" size={18} color={colors.textDim} /></PressableScale>
        <PressableScale onPress={onShare} accessibilityRole="button" accessibilityLabel={`Share verse ${v.n}`} style={s.act} haptic="tap"><Icon name="share" size={18} color={colors.textDim} /></PressableScale>
        <PressableScale onPress={onCopy} accessibilityRole="button" accessibilityLabel={`Copy verse ${v.n}`} style={s.act} haptic="tap"><Text style={s.actT}>Copy</Text></PressableScale>
      </View>
      <Pill label="Read the full chapter" onPress={onSwitchMode} a11y="Read the full chapter around this verse" />
      {isLast && (
        <View style={s.pager}>
          {chapter > 1 && <Pill label={`‹ Chapter ${chapter - 1}`} a11y={`Previous chapter, ${chapter - 1}`} onPress={() => onGo({ book, chapter: chapter - 1 })} />}
          {chapter < total && <Pill label={`Chapter ${chapter + 1} ›`} a11y={`Next chapter, ${chapter + 1}`} onPress={() => onGo({ book, chapter: chapter + 1 })} />}
        </View>
      )}
      <Text style={s.src}>{WEB_ATTRIBUTION}</Text>
    </Animated.View>
  );
}

/**
 * The signature immersive reading mode: one verse (or short paragraph) per screen, swiped vertically like the video
 * feed, with the real-world location card and the usual verse actions on each card. "Read" and "Scroll" share the
 * same highlights/bookmarks/notes/last-read state, so switching modes never loses a mark or the reading position.
 */
export function ScriptureScroll({ book, chapter, total, startVerse, posts, st, patch, repo, onGo, onHome, onWatch, onSwitchMode }: {
  book: string; chapter: number; total: number; startVerse?: number; posts: Post[];
  st: ReaderState; patch: (p: Partial<ReaderState>) => void; repo: Repository | null;
  onGo: (p: Passage | null) => void; onHome: () => void; onWatch: (postId: string) => void; onSwitchMode: () => void;
}) {
  const [ch, setCh] = useState<ChapterText | null>(null);
  const [height, setHeight] = useState(0);
  const [index, setIndex] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const list = useRef<FlatList<ChapterText['verses'][number]> | null>(null);
  const flash = (t: string) => { setMsg(t); setTimeout(() => setMsg(null), 1800); };
  const reducedMotion = useReducedMotion();
  const scrollY = useRef(new Animated.Value(0)).current;
  const onScroll = useRef(Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })).current;

  React.useEffect(() => { let alive = true; getChapter(book, chapter).then((c) => alive && setCh(c)).catch(() => {}); return () => { alive = false; }; }, [book, chapter]);
  const verses = ch?.verses ?? [];
  const startIndex = useMemo(() => Math.max(0, verses.findIndex((v) => v.n === (startVerse ?? verses[0]?.n))), [verses, startVerse]);
  React.useEffect(() => { if (verses.length && height) { scrollY.setValue(startIndex * height); setTimeout(() => list.current?.scrollToIndex({ index: startIndex, animated: false }), 30); } }, [ch, height]); // eslint-disable-line react-hooks/exhaustive-deps

  const onViewable = useRef(({ viewableItems }: { viewableItems: { item?: { n: number } }[] }) => {
    const n = viewableItems[0]?.item?.n;
    if (typeof n === 'number') {
      setIndex(n);
      if (repo) void saveLastRead(repo, { book, chapter, at: Date.now(), verse: n }).catch(() => {});
      patch({ last: { book, chapter, at: Date.now(), verse: n } });
    }
  }).current;

  const setHue = (n: number, h: Hue | null) => {
    const k = verseRef(book, chapter, n);
    const next = { ...st.highlights };
    if (h) next[k] = h; else delete next[k];
    patch({ highlights: next }); if (repo) void saveHighlights(repo, next).catch(() => {});
  };
  const toggleBookmark = (n: number) => {
    const ref = verseRef(book, chapter, n);
    const has = st.bookmarks.some((b) => b.ref === ref);
    const next = has ? st.bookmarks.filter((b) => b.ref !== ref) : [...st.bookmarks, { ref, at: Date.now() }];
    patch({ bookmarks: next }); if (repo) void saveBookmarks(repo, next).catch(() => {});
    flash(has ? 'Bookmark removed' : 'Bookmarked');
  };

  const onLayout = useCallback((e: LayoutChangeEvent) => setHeight(e.nativeEvent.layout.height), []);
  const verseIdx = Math.max(0, verses.findIndex((v) => v.n === index));
  const progress = verses.length > 1 ? verseIdx / (verses.length - 1) : 0;
  // Smooth animated reading progress (brief §2B) in place of an abrupt `width: pct%` jump -- JS-driven
  // (`useNativeDriver: false`), the same documented exception `navMorph` already relies on elsewhere in this
  // app for an animated layout property the native driver cannot touch.
  const progressAnim = useRef(new Animated.Value(progress)).current;
  useEffect(() => {
    if (reducedMotion) { progressAnim.setValue(progress); return; }
    Animated.timing(progressAnim, { toValue: progress, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [progress, reducedMotion, progressAnim]);

  return (
    <View style={s.screen} onLayout={onLayout}>
      <View style={s.bar}>
        <PressableScale onPress={onHome} accessibilityRole="button" accessibilityLabel="Back to the Bible contents" style={s.barBtn} haptic={null}><Icon name="back" size={20} color={colors.text} /></PressableScale>
        <Text style={s.barTitle} numberOfLines={1}>{book} {chapter}{index ? `:${index}` : ''}</Text>
        <PressableScale onPress={onSwitchMode} accessibilityRole="button" accessibilityLabel="Switch to Read mode: the traditional chapter view" style={s.barBtn} haptic={null}><Text style={s.modeText}>Read</Text></PressableScale>
      </View>
      <View style={s.progressTrack}>
        <Animated.View style={[s.progressFill, { width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
        {[0.25, 0.5, 0.75].map((m) => <View key={m} pointerEvents="none" style={[s.progressMilestone, { left: `${m * 100}%` }]} />)}
      </View>
      {!ch && <View style={{ padding: space.lg }}><Skeleton height={height || 400} /></View>}
      {ch && height > 0 && (
        <FadeIn k={`${book}${chapter}`} style={{ flex: 1 }}>
        <AnimatedFlatList
          ref={list}
          data={verses}
          keyExtractor={(v: ChapterText['verses'][number]) => String(v.n)}
          getItemLayout={(_: unknown, i: number) => ({ length: height, offset: height * i, index: i })}
          snapToInterval={height}
          decelerationRate="fast"
          disableIntervalMomentum
          showsVerticalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={16}
          onViewableItemsChanged={onViewable}
          viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
          renderItem={({ item: v, index: i }: { item: ChapterText['verses'][number]; index: number }) => (
            <VerseCard
              v={v} book={book} chapter={chapter} total={total} height={height} index={i} scrollY={scrollY} reduced={reducedMotion}
              hue={st.highlights[verseRef(book, chapter, v.n)]} bookmarked={st.bookmarks.some((b) => b.ref === verseRef(book, chapter, v.n))}
              isLast={v.n === verses[verses.length - 1]?.n}
              onHue={(h) => setHue(v.n, h)} onBookmark={() => toggleBookmark(v.n)} onNote={() => setNoteOpen(true)}
              onShare={() => void shareVerses(quoteVerses(book, chapter, [v])).then((r) => r === 'copied' && flash('Copied'))}
              onCopy={() => void copyVerses(quoteVerses(book, chapter, [v])).then((r) => flash(r === 'copied' ? 'Copied' : ''))}
              onGo={onGo} onSwitchMode={onSwitchMode} places={placesForVerse(posts, book, chapter, v.n)} onWatch={onWatch}
            />
          )}
        />
        </FadeIn>
      )}
      {msg && <View style={s.toast} pointerEvents="none" accessibilityRole="alert"><Text style={s.toastT}>{msg}</Text></View>}
      <NoteSheet post={null} passage={noteOpen ? { reference: `${book} ${chapter}:${index || verses[startIndex]?.n || 1}` } : null} repo={repo} onClose={() => setNoteOpen(false)} onChanged={() => {}} />
    </View>
  );
}

const s = lazyStyles(() => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.sm, minHeight: 52, backgroundColor: colors.bg },
  barBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  barTitle: { flex: 1, color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '600', textAlign: 'center' },
  modeText: { color: colors.gold, fontWeight: '700', fontSize: type.small },
  progressTrack: { height: 2, backgroundColor: colors.line },
  progressFill: { height: 2, backgroundColor: colors.gold },
  progressMilestone: { position: 'absolute', top: 0, width: 1, height: 2, backgroundColor: colors.bg },
  card: { padding: space.xl, justifyContent: 'flex-start' },
  refChip: { alignSelf: 'flex-start', backgroundColor: colors.oliveSoft, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.xs },
  refChipText: { color: colors.olive, fontSize: type.caption, fontWeight: '800', letterSpacing: 1.1, textTransform: 'uppercase' },
  verseText: { color: colors.text, fontFamily: serif, fontSize: 27, lineHeight: 37, marginTop: space.lg },
  highlightSweep: { position: 'absolute', top: space.lg, left: 0, right: 0, bottom: 0, borderRadius: radius.sm },
  ribbon: { position: 'absolute', top: space.lg, right: -space.xs, width: 26, height: 34, backgroundColor: colors.gold, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  actionsTray: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: space.sm, backgroundColor: colors.surfaceHi, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.sm, marginTop: space.lg, marginBottom: space.md, alignSelf: 'flex-start' },
  dot: { width: 28, height: 28, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  dotFill: { position: 'absolute', top: 4, left: 4, right: 4, bottom: 4, borderRadius: radius.sm },
  dotRing: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius.md, borderWidth: 3, borderColor: colors.text },
  act: { minWidth: 40, minHeight: 40, alignItems: 'center', justifyContent: 'center' },
  actT: { color: colors.gold, fontWeight: '800', fontSize: type.small },
  pager: { flexDirection: 'row', justifyContent: 'space-between', marginTop: space.lg },
  src: { color: colors.textFaint, fontSize: type.caption, lineHeight: 16, marginTop: space.lg },
  toast: { position: 'absolute', bottom: 100, alignSelf: 'center', backgroundColor: colors.bannerBg, borderRadius: 999, paddingHorizontal: space.lg, paddingVertical: space.sm },
  toastT: { color: colors.text, fontSize: type.small },
}));
