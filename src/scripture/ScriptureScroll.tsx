import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, FlatList, LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { capsuleClearance } from '../ui/FloatingTabBar';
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
import Svg from 'react-native-svg';
import { Sky } from '../worldkit/scenery';
import { worldPalette } from '../worldkit/palette';
import { ritualPhase } from '../companion/timeOfDay';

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

const TRAY_H = 44;
const TRAY_HINT_SIZE = 8;
/** Per-item stagger window within the tray's single `morph` progress (0..1): item `i` starts revealing at
 *  `i * TRAY_STAGGER` and finishes `TRAY_ITEM_SPAN` later, so the actions "emerge sequentially" purely as a
 *  function of one continuous value -- collapsing is simply animating the same value back to 0, which
 *  reverses every item's reveal symmetrically and supports mid-animation interruption for free (Animated's own
 *  `.spring()`/`.timing()` already retarget from the value's current position, not its start, when called
 *  again before the previous call finishes). */
const TRAY_STAGGER = 0.09;
const TRAY_ITEM_SPAN = 0.38;
function trayItemStyle(morph: Animated.Value, i: number) {
  const start = Math.min(0.92, i * TRAY_STAGGER);
  const end = Math.min(1, start + TRAY_ITEM_SPAN);
  return {
    opacity: morph.interpolate({ inputRange: [start, end], outputRange: [0, 1], extrapolate: 'clamp' }),
    transform: [
      { translateX: morph.interpolate({ inputRange: [start, end], outputRange: [-18, 0], extrapolate: 'clamp' }) },
      { scale: morph.interpolate({ inputRange: [start, end], outputRange: [0.5, 1], extrapolate: 'clamp' }) },
    ],
  };
}

/**
 * A premium morphing floating action tray (follow-up brief after Round 2's acceptance), the same continuous-
 * interpolation approach as the morphing bottom navigator (`FloatingTabBar.tsx`'s own `morph` value): one
 * `Animated.Value` drives the container's width and corner radius, the toggle control's icon cross-fade, and
 * every action's own staggered reveal, all under a single JS-driven subtree throughout (`useNativeDriver:
 * false` everywhere here, consistent with `morph`/`navMorph`'s own documented reason -- width and borderRadius
 * are layout properties the native driver cannot animate, and mixing a native-driven child under a JS-driven
 * ancestor in one Animated tree is the exact "unable to find node" crash class `FloatingTabBar.tsx` already
 * documents avoiding). Compact: a small circular control showing only the ellipsis icon (plus a small active-
 * state dot if this verse already has a bookmark or highlight). Expanded: the same container widens into a
 * rounded-rectangle tray, the ellipsis cross-fades into a close icon, and every existing action reveals in
 * sequence. There is no separate auto-collapse timer anywhere in this component, so selecting a highlight
 * color or opening the note sheet can never be interrupted by the tray closing on its own.
 */
function ActionTray({ n, hue, bookmarked, reduced, onHue, onBookmark, onNote, onShare, onCopy }: {
  n: number; hue: Hue | undefined; bookmarked: boolean; reduced: boolean;
  onHue: (h: Hue | null) => void; onBookmark: () => void; onNote: () => void; onShare: () => void; onCopy: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const morph = useRef(new Animated.Value(0)).current;
  const [contentW, setContentW] = useState(0);
  const toggle = () => {
    const next = !expanded;
    setExpanded(next);
    if (reduced) { morph.setValue(next ? 1 : 0); return; }
    Animated.spring(morph, { toValue: next ? 1 : 0, useNativeDriver: false, friction: 10, tension: 80 }).start();
  };
  // `contentW` is the inner row's own measured intrinsic width (via `onLayout`, not a guessed formula --
  // Round 2's own "measure, don't guess" lesson from the Discover carousel's width bug) with a sane fallback
  // for the first render before that layout pass has landed.
  const containerWidth = morph.interpolate({ inputRange: [0, 1], outputRange: [TRAY_H, TRAY_H + (contentW || 220) + space.sm] });
  const containerRadius = morph.interpolate({ inputRange: [0, 1], outputRange: [TRAY_H / 2, radius.lg] });
  const toggleRotate = morph.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] });
  const ellipsisOpacity = morph.interpolate({ inputRange: [0, 0.35], outputRange: [1, 0], extrapolate: 'clamp' });
  const closeOpacity = morph.interpolate({ inputRange: [0.65, 1], outputRange: [0, 1], extrapolate: 'clamp' });
  const hintColor = hue ? HUE_DOT[hue] : colors.gold;
  const showHint = !expanded && (bookmarked || !!hue);

  const items: { key: string; style: ReturnType<typeof trayItemStyle>; node: React.ReactNode }[] = [
    ...HUES.map((h, i) => ({ key: h, style: trayItemStyle(morph, i), node: <HueDot hue={h} n={n} active={hue === h} reduced={reduced} onPress={() => onHue(hue === h ? null : h)} /> })),
    { key: 'bookmark', style: trayItemStyle(morph, 4), node: <PressableScale onPress={onBookmark} accessibilityRole="button" accessibilityLabel={bookmarked ? `Remove bookmark, verse ${n}` : `Bookmark verse ${n}`} style={s.act} haptic="tap"><Icon name="save" size={18} color={bookmarked ? colors.gold : colors.textDim} filled={bookmarked} /></PressableScale> },
    { key: 'note', style: trayItemStyle(morph, 5), node: <PressableScale onPress={onNote} accessibilityRole="button" accessibilityLabel={`Write a note on verse ${n}`} style={s.act} haptic="tap"><Icon name="note" size={18} color={colors.textDim} /></PressableScale> },
    { key: 'share', style: trayItemStyle(morph, 6), node: <PressableScale onPress={onShare} accessibilityRole="button" accessibilityLabel={`Share verse ${n}`} style={s.act} haptic="tap"><Icon name="share" size={18} color={colors.textDim} /></PressableScale> },
    { key: 'copy', style: trayItemStyle(morph, 7), node: <PressableScale onPress={onCopy} accessibilityRole="button" accessibilityLabel={`Copy verse ${n}`} style={s.act} haptic="tap"><Text style={s.actT}>Copy</Text></PressableScale> },
  ];

  return (
    <Animated.View style={[s.trayContainer, { width: containerWidth, height: TRAY_H, borderRadius: containerRadius }]}>
      <PressableScale onPress={toggle} accessibilityRole="button" accessibilityLabel={expanded ? `Collapse verse ${n} actions` : `Show verse ${n} actions`} style={s.trayToggle} haptic="tap">
        <Animated.View style={[s.trayToggleIcon, { opacity: ellipsisOpacity, transform: [{ rotate: toggleRotate }] }]}>
          <Icon name="more" size={20} color={colors.text} />
        </Animated.View>
        <Animated.View style={{ opacity: closeOpacity, transform: [{ rotate: toggleRotate }] }}>
          <Icon name="close" size={20} color={colors.text} />
        </Animated.View>
        {showHint && <View pointerEvents="none" style={[s.trayHint, { backgroundColor: hintColor }]} />}
      </PressableScale>
      <View
        style={s.trayInner}
        onLayout={(e) => setContentW(e.nativeEvent.layout.width)}
        accessibilityElementsHidden={!expanded}
        importantForAccessibility={expanded ? 'yes' : 'no-hide-descendants'}
        pointerEvents={expanded ? 'auto' : 'none'}
      >
        {items.map((it) => <Animated.View key={it.key} style={it.style}>{it.node}</Animated.View>)}
      </View>
    </Animated.View>
  );
}

/** One verse's full card: scroll-linked page motion (`useCardMotion`), a bookmark ribbon, animated highlight
 *  dots and a color-sweep when a highlight is applied or changed. Kept as its own component (rather than an
 *  inline `renderItem` closure) specifically so these can use hooks safely -- each list cell gets a stable
 *  component identity FlatList itself manages, which inline hooks-in-a-callback would not reliably have. */
function VerseCard({ v, book, chapter, total, height, index, scrollY, reduced, hue, bookmarked, isLast, onHue, onBookmark, onNote, onShare, onCopy, onGo, onSwitchMode, places, onWatch, bottomClearance }: {
  v: ChapterText['verses'][number]; book: string; chapter: number; total: number; height: number; index: number; scrollY: Animated.Value; reduced: boolean;
  hue: Hue | undefined; bookmarked: boolean; isLast: boolean;
  onHue: (h: Hue | null) => void; onBookmark: () => void; onNote: () => void; onShare: () => void; onCopy: () => void;
  onGo: (p: Passage | null) => void; onSwitchMode: () => void; places: ReturnType<typeof placesForVerse>; onWatch: (postId: string) => void;
  /** Clear of the floating tab bar capsule: without it, the action tray (highlight, bookmark, note, share,
   *  copy) and "Read the full chapter" pill -- both pushed to the bottom of this fixed-height, full-screen
   *  card by the `flex: 1` verse-text block above them -- rendered directly behind the capsule, genuinely
   *  unreachable rather than merely crowded. */
  bottomClearance: number;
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
    <Animated.View style={[s.card, { height, paddingBottom: bottomClearance, opacity: motion.opacity, transform: motion.transform as never }]}>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <View style={s.refChip}><Text style={s.refChipText}>{book} {chapter}:{v.n}</Text></View>
        <View>
          <Animated.View pointerEvents="none" style={[s.highlightSweep, { backgroundColor: highlightColor }]} />
          <Text style={s.verseText}>{v.text}</Text>
          <BookmarkRibbon on={bookmarked} reduced={reduced} />
        </View>
        {places.map((m) => <LocationPreview key={m.post.pack.id} match={m} onWatch={() => onWatch(m.post.id)} />)}
      </View>
      <ActionTray n={v.n} hue={hue} bookmarked={bookmarked} reduced={reduced} onHue={onHue} onBookmark={onBookmark} onNote={onNote} onShare={onShare} onCopy={onCopy} />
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
  // Reads the context directly (not the `useSafeAreaInsets` hook, which throws without a provider), the same
  // defensive pattern `PostPage.tsx` uses elsewhere, so this still renders with insets defaulting to zero
  // wherever it's used without one.
  const insets = useContext(SafeAreaInsetsContext);
  const bottomClearance = capsuleClearance(insets?.bottom ?? 0, space.sm);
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

  const phase = ritualPhase();
  return (
    <View style={s.screen} onLayout={onLayout}>
      {/* A quiet storybook-sky wash behind the top bar only -- reflecting the real time of day, the same
          worldkit `Sky` used across the rest of the app -- kept confined to this one band so the verse cards
          below (and every bit of `VerseCard`/`ActionTray`'s interaction logic) are completely untouched and
          stay exactly as legible as before. */}
      <View style={s.barBackdrop} pointerEvents="none">
        <Svg width="100%" height="100%" viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice">
          <Sky w={400} h={120} palette={worldPalette(phase)} phase={phase} reduced />
        </Svg>
        {/* A scrim holding the bar's text to the exact same contrast it always had against `colors.bg` --
            the sky shows through as a tint, never as a legibility risk. */}
        <View style={s.barScrim} />
      </View>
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
              onGo={onGo} onSwitchMode={onSwitchMode} places={placesForVerse(posts, book, chapter, v.n)} onWatch={onWatch} bottomClearance={bottomClearance}
            />
          )}
        />
        </FadeIn>
      )}
      {msg && <View style={[s.toast, { bottom: bottomClearance }]} pointerEvents="none" accessibilityRole="alert"><Text style={s.toastT}>{msg}</Text></View>}
      <NoteSheet post={null} passage={noteOpen ? { reference: `${book} ${chapter}:${index || verses[startIndex]?.n || 1}` } : null} repo={repo} onClose={() => setNoteOpen(false)} onChanged={() => {}} />
    </View>
  );
}

const s = lazyStyles(() => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  barBackdrop: { position: 'absolute', left: 0, right: 0, top: 0, height: 60 },
  barScrim: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: colors.bg, opacity: 0.55 },
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.sm, minHeight: 52 },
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
  trayContainer: {
    flexDirection: 'row', alignItems: 'center', overflow: 'hidden', backgroundColor: colors.surfaceHi,
    marginTop: space.lg, marginBottom: space.md, alignSelf: 'flex-start',
    shadowColor: '#000000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 6, elevation: 3,
  },
  trayToggle: { width: TRAY_H, height: TRAY_H, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  trayToggleIcon: { position: 'absolute' },
  trayHint: { position: 'absolute', top: 6, right: 6, width: TRAY_HINT_SIZE, height: TRAY_HINT_SIZE, borderRadius: TRAY_HINT_SIZE / 2 },
  trayInner: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingRight: space.md },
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
