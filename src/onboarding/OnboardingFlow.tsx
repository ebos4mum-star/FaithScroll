import React, { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, AppState, Dimensions, Easing, Image, Pressable, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useReducedMotion, haptic, PressableScale } from '../ui/motion';
import { Icon } from '../ui/Icon';
import { radius, space, type, serif } from '../theme';
import { ChapterScene } from './ChapterScene';
import { BookOpening } from './BookOpening';

/**
 * First-launch onboarding: a fun, modern, illustrated storybook introduction (new creative direction), not a
 * dashboard-style walkthrough with illustrations bolted on top. A one-shot "book opening" (`BookOpening.tsx`)
 * plays first, then four full-screen illustrated chapters (`ChapterScene.tsx`) tell one continuous day —
 * dawn, midday, golden hour, night — each with the recurring dove companion doing something that belongs to
 * that chapter, reusing the exact illustration technique (`Animated` + react-native-svg) and the dove
 * component itself from the PIN storybook and Daily Faith's journey path, so it reads as one world. The
 * same `scrollX` Animated.Value (native-driver, 60fps regardless of JS load) that used to drive photo
 * parallax now drives each chapter's scenery parallax and its text's coordinated reveal — that part of the
 * previous version's technique is kept, only what it animates has changed. Skip/Back/Continue, the dot
 * indicator, the final wordmark reveal and `onDone` completion are all unchanged in behavior.
 *
 * One still-relevant fix from the photographic version is preserved: the previous screen was wrapped in a
 * `SafeAreaView` using the app's normal theme background, reserved for the status-bar and home-indicator
 * insets — on a screen with its own full-bleed art direction that showed as a mismatched band above and
 * below the content. `App.tsx` still reserves only the left/right insets for this screen; this component
 * paints its own background all the way to every edge and applies top/bottom inset padding only to the
 * interactive controls (Skip, the bottom button stack) via `useSafeAreaInsets`.
 */

const FOREST = '#1F2E26';
const FOREST_SOLID = '#17251D';
const GOLD = '#E8CC98';
const IVORY = '#FBF7EF';
const ON_GOLD = '#1A1408';

interface ScreenDef {
  headline: string;
  description: string;
  supporting?: string;
  button: string;
}

const SCREENS: ScreenDef[] = [
  {
    headline: 'Real places. Timeless stories.',
    description: 'Understand the scriptures more with the understanding of the places it all happened.',
    supporting: 'Less doomscrolling, more soul scrolling.',
    button: 'Continue',
  },
  {
    headline: 'Walk where faith began.',
    description: 'Explore real biblical locations, ancient history and the people behind Scripture.',
    button: 'Continue',
  },
  {
    headline: 'The Bible beyond the pages.',
    description: "Read, study and discover the deeper meaning of God's Word, one day at a time.",
    button: 'Continue',
  },
  {
    headline: 'You never walk alone.',
    description: 'Make room for prayer, encouragement and a closer relationship with God.',
    button: 'Begin my journey',
  },
];

/** Pauses ambient (non-gesture-driven) motion the moment the app backgrounds, per brief §5. Reimplemented
 *  locally rather than imported: the same small hook already exists, not exported, in `CapsuleArt.tsx` and
 *  `PlusArt.tsx` (Batches 7-8), each screen's own copy rather than a shared export, consistent with that
 *  precedent. */
function useAppIsActive(): boolean {
  const active = useRef(AppState.currentState === 'active');
  const [, bump] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { active.current = s === 'active'; bump(); });
    return () => sub.remove();
  }, []);
  return active.current;
}

export function OnboardingFlow({ onDone }: { onDone: () => void }) {
  const { width, height } = Dimensions.get('window');
  const insets = useSafeAreaInsets();
  const ref = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  const screen = SCREENS[index];
  const last = index === SCREENS.length - 1;
  const scrollX = useRef(new Animated.Value(0)).current;
  const onScroll = useRef(Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: true })).current;

  // §2E "a memorable final transition": a brief (not a long mandatory) animated wordmark reveal plays only
  // after the user presses the last screen's own button, then hands off to `onDone` -- never gating or
  // delaying the first four screens' completion, and never trapping the user: a hard failsafe timeout calls
  // `onDone` even if the Animated callback chain never fires, the same safeguard Batch 7's Time Capsule uses.
  const [finishing, setFinishing] = useState(false);
  const finishV = useRef(new Animated.Value(0)).current;
  const finish = useCallback(() => {
    if (reduced) { onDone(); return; }
    setFinishing(true);
    haptic('success');
    const done = () => onDone();
    const timer = setTimeout(done, 900);
    Animated.timing(finishV, { toValue: 1, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(() => { clearTimeout(timer); done(); });
  }, [reduced, onDone, finishV]);

  const go = useCallback((i: number) => {
    const n = Math.max(0, Math.min(SCREENS.length - 1, i));
    setIndex(n);
    ref.current?.scrollTo({ x: n * width, animated: !reduced });
    AccessibilityInfo.announceForAccessibility?.(`Screen ${n + 1} of ${SCREENS.length}`);
  }, [width, reduced]);
  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width));

  // "A beautiful animated book opening" (brief §1), the first thing shown. Purely a cosmetic cover over the
  // first chapter, which is already mounted underneath -- it never gates Skip/Back/Continue or completion,
  // and `BookOpening` itself has its own failsafe timeout, so a stuck animation can never trap a user here.
  const [opened, setOpened] = useState(false);

  return (
    <View style={{ flex: 1, backgroundColor: FOREST_SOLID }}>
      <Animated.ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onEnd} onScroll={onScroll} scrollEventThrottle={16} style={{ flex: 1 }}>
        {SCREENS.map((s, i) => (
          <OnboardingPanel key={s.headline} screen={s} index={i} width={width} height={height} scrollX={scrollX} active={index === i} reduced={reduced} />
        ))}
      </Animated.ScrollView>

      <Pressable onPress={onDone} accessibilityRole="button" accessibilityLabel="Skip onboarding" style={[styles.skip, { top: insets.top + space.md }]} hitSlop={10}>
        <Text style={styles.skipT}>Skip</Text>
      </Pressable>

      <View style={[styles.bottomStack, { paddingBottom: insets.bottom + space.lg }]}>
        <View style={styles.dots} pointerEvents="none" accessibilityElementsHidden>
          {SCREENS.map((_, i) => <Dot key={i} i={i} scrollX={scrollX} width={width} />)}
        </View>
        <View style={styles.nav}>
          {index > 0 ? (
            <PressableScale onPress={() => go(index - 1)} accessibilityRole="button" accessibilityLabel="Back" style={styles.backBtn} haptic="tap"><Icon name="back" size={20} color={IVORY} /></PressableScale>
          ) : <View style={styles.backBtn} />}
          <PressableScale onPress={() => (last ? finish() : go(index + 1))} accessibilityRole="button" accessibilityLabel={screen.button} style={styles.primary} haptic="tap">
            <Text style={styles.primaryT}>{screen.button}</Text>
          </PressableScale>
        </View>
        {last && <Text style={styles.footer}>No sign-up. No ads. Just faith.</Text>}
      </View>

      {finishing && (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.finishOverlay, { opacity: finishV }]}>
          <Animated.View style={{ opacity: finishV, transform: [{ scale: finishV.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }}>
            <Image source={require('../../assets/icon.png')} style={styles.finishMark} resizeMode="contain" />
            <Text style={styles.finishWordmark}>FaithScroll</Text>
            <Text style={styles.finishSlogan}>You never walk alone.</Text>
          </Animated.View>
        </Animated.View>
      )}

      {!opened && <BookOpening reduced={reduced} onOpen={() => setOpened(true)} />}
    </View>
  );
}

/** The active dot widens and brightens as a direct, 1:1 function of the real scroll position -- not an
 *  independent ambient animation -- so it stays meaningful (and un-skipped) under Reduce Motion too; only the
 *  ScrollView's own button-triggered `scrollTo` snaps instantly instead of easing in that case. Grows via a
 *  `scaleX` transform rather than an animated `width`, which (like an animated `left`, fixed the same way in
 *  FaithScroll Plus's membership card, Batch 8) the native animated module rejects on a native-driven value. */
function Dot({ i, scrollX, width }: { i: number; scrollX: Animated.Value; width: number }) {
  const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
  const scaleX = scrollX.interpolate({ inputRange, outputRange: [1, 2.75, 1], extrapolate: 'clamp' });
  const opacity = scrollX.interpolate({ inputRange, outputRange: [0.45, 1, 0.45], extrapolate: 'clamp' });
  return <Animated.View style={[styles.dot, { opacity, transform: [{ scaleX }] }]} />;
}

/** Reserved height, below the headline panel, for the bottom control stack this screen overlays on every
    slide (dots + back/primary buttons + the last slide's footer line) -- a fixed estimate, not a measured
    layout, deliberately generous so the panel's text never sits under the buttons even on the tallest variant. */
const BOTTOM_CONTROLS_RESERVE = 190;

function OnboardingPanel({ screen, index, width, height, scrollX, active, reduced }: { screen: ScreenDef; index: number; width: number; height: number; scrollX: Animated.Value; active: boolean; reduced: boolean }) {
  const insets = useSafeAreaInsets();
  const appActive = useAppIsActive();
  const running = active && appActive && !reduced;

  // Coordinated, staggered headline/body reveal (brief §2B): three elements with slightly offset input ranges
  // around the same `scrollX`, so the headline, rule and description settle in sequence as a swipe completes,
  // purely as a function of scroll position -- never a separate, re-triggered JS-timed animation to fall out
  // of sync with a fast or interrupted swipe. Kept unchanged from the photographic version: it is independent
  // of what the background actually shows.
  const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
  const contentOpacity = scrollX.interpolate({ inputRange, outputRange: [0, 1, 0], extrapolate: 'clamp' });
  const headlineY = scrollX.interpolate({ inputRange, outputRange: [22, 0, -22], extrapolate: 'clamp' });
  const ruleScale = scrollX.interpolate({ inputRange: [(index - 1) * width, (index - 0.55) * width, index * width, (index + 0.55) * width, (index + 1) * width], outputRange: [0, 0, 1, 0, 0], extrapolate: 'clamp' });
  const descY = scrollX.interpolate({ inputRange, outputRange: [14, 0, -14], extrapolate: 'clamp' });

  return (
    <View style={{ width, height, backgroundColor: FOREST_SOLID, overflow: 'hidden' }}>
      {/* The illustrated chapter itself: full-screen scenery, scroll parallax, the dove, and one tappable
          discovery, all in `ChapterScene.tsx`. `running` (this panel's own active-and-foregrounded-and-not-
          reduced-motion state) gates its ambient drift and night-chapter dove pose, same as the photographic
          version gated its Ken Burns drift. */}
      <View style={[StyleSheet.absoluteFill, { zIndex: 0 }]}>
        <ChapterScene index={index} width={width} height={height} scrollX={scrollX} active={running} reduced={reduced} />
      </View>

      {/* A single smooth gradient, live-rendered with react-native-svg: transparent over the upper scenery so
          it reads as open and immersive, resolving to solid at the very bottom where the text panel needs
          full legibility. */}
      <Svg width={width} height={height} style={[StyleSheet.absoluteFill, { zIndex: 1 }]} pointerEvents="none">
        <Defs>
          <LinearGradient id="onb" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={FOREST} stopOpacity={0} />
            <Stop offset="0.42" stopColor={FOREST} stopOpacity={0} />
            <Stop offset="0.62" stopColor={FOREST} stopOpacity={0.55} />
            <Stop offset="0.78" stopColor={FOREST_SOLID} stopOpacity={0.92} />
            <Stop offset="1" stopColor={FOREST_SOLID} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill="url(#onb)" />
      </Svg>

      <View style={styles.content} pointerEvents="box-none">
        <View style={styles.brand} pointerEvents="none">
          <Image source={require('../../assets/icon.png')} style={styles.brandMark} resizeMode="contain" />
          <Text style={styles.brandWordmark}>FaithScroll</Text>
        </View>

        <View style={{ flex: 1 }} />
        <Animated.View style={[styles.panel, { opacity: reduced ? 1 : contentOpacity }]}>
          <Animated.Text style={[styles.headline, !reduced && { transform: [{ translateY: headlineY }] }]}>{screen.headline}</Animated.Text>
          <Animated.View style={[styles.rule, !reduced && { transform: [{ scaleX: ruleScale }] }]} />
          <Animated.Text style={[styles.description, !reduced && { transform: [{ translateY: descY }] }]}>{screen.description}</Animated.Text>
          {screen.supporting && <Text style={styles.supporting}>{screen.supporting}</Text>}
        </Animated.View>
        <View style={{ height: BOTTOM_CONTROLS_RESERVE + insets.bottom }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 2, flexDirection: 'column' },
  panel: { paddingHorizontal: space.xl, gap: space.sm },
  brand: { position: 'absolute', top: '6%', left: 0, right: 0, alignItems: 'center', gap: space.xs },
  brandMark: { width: 34, height: 34 },
  brandWordmark: { fontFamily: serif, fontSize: type.bodyLg, color: GOLD, fontWeight: '600', letterSpacing: 0.3, textShadowColor: 'rgba(0,0,0,0.45)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  headline: { fontFamily: serif, fontSize: type.display, color: IVORY, textAlign: 'center', lineHeight: 38 },
  rule: { width: 56, height: 2, backgroundColor: GOLD, borderRadius: 1, alignSelf: 'center', marginTop: space.xs },
  description: { fontSize: type.bodyLg, color: IVORY, opacity: 0.88, textAlign: 'center', lineHeight: 24, marginTop: space.xs },
  supporting: { fontSize: type.small, color: GOLD, textAlign: 'center', fontStyle: 'italic', fontWeight: '600' },
  skip: { position: 'absolute', right: space.xl, zIndex: 5 },
  skipT: { color: IVORY, opacity: 0.9, fontSize: type.body, fontWeight: '600', textShadowColor: 'rgba(0,0,0,0.45)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  bottomStack: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingTop: space.md, gap: space.md, zIndex: 3 },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: space.sm, height: 8 },
  dot: { height: 8, borderRadius: radius.sm / 2, backgroundColor: GOLD, width: 8 },
  nav: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.xl, gap: space.md },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  primary: { flex: 1, backgroundColor: GOLD, borderRadius: radius.pill, paddingVertical: space.md, alignItems: 'center' },
  primaryT: { color: ON_GOLD, fontWeight: '700', fontSize: type.bodyLg },
  footer: { textAlign: 'center', color: IVORY, opacity: 0.6, fontSize: type.caption },
  finishOverlay: { zIndex: 10, backgroundColor: FOREST_SOLID, alignItems: 'center', justifyContent: 'center', gap: space.sm },
  finishMark: { width: 56, height: 56, alignSelf: 'center', marginBottom: space.sm },
  finishWordmark: { fontFamily: serif, fontSize: type.display, color: IVORY, fontWeight: '700', textAlign: 'center' },
  finishSlogan: { fontFamily: serif, fontStyle: 'italic', fontSize: type.body, color: GOLD, textAlign: 'center', marginTop: space.xs },
});
