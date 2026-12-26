import React, { useCallback, useRef, useState } from 'react';
import { AccessibilityInfo, Dimensions, Image, Pressable, ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useReducedMotion } from '../ui/motion';
import { Icon } from '../ui/Icon';
import { radius, space, type, serif } from '../theme';
import { ONBOARDING_IMAGE_CREDITS } from './imageCredits';

/**
 * First-launch onboarding (brief §4, redesigned per the owner's Round 3 visual feedback): four full-bleed,
 * edge-to-edge screens, each built from a real, rights-cleared photograph of an authentic location or subject
 * (assets/onboarding/photo-*.jpg; disclosure and license in imageCredits.ts) rather than the earlier AI-generated
 * illustrations -- every piece of UI (logo, headline, body, button, dots, Skip/Back) is still independently
 * rendered on top of the photo, so it can be localized, resized and made accessible like any other screen.
 *
 * Two real bugs in the previous version are fixed here, not just restyled:
 *  1. On web, react-native-web renders an Image's visual layer at `zIndex: -1` by default, which an opaque
 *     ancestor background then paints over entirely -- the photo was invisible on web, not merely "heavy."
 *     Fixed by giving the photo layer an explicit positive `zIndex` so it always paints above the screen's
 *     own background and below the overlay content.
 *  2. The previous screen was wrapped in a `SafeAreaView` using the app's normal theme background
 *     (`colors.bg`), reserved for the status-bar and home-indicator insets -- on a screen with its own dark,
 *     full-bleed art direction, that showed as a mismatched band above and below the content (the owner's
 *     "white gaps"). Fixed by having `App.tsx` reserve only the left/right insets for this screen and letting
 *     this component paint its own background and photo all the way to every edge, applying top/bottom inset
 *     padding only to the interactive controls (Skip, the bottom button stack) via `useSafeAreaInsets`.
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
  image: ReturnType<typeof require>;
  imageFile: string;
}

const SCREENS: ScreenDef[] = [
  {
    headline: 'Real places. Timeless stories.',
    description: 'Understand the scriptures more with the understanding of the places it all happened.',
    supporting: 'Less doomscrolling, more soul scrolling.',
    button: 'Continue',
    image: require('../../assets/onboarding/photo-jerusalem.jpg'),
    imageFile: 'photo-jerusalem.jpg',
  },
  {
    headline: 'Walk where faith began.',
    description: 'Explore real biblical locations, ancient history and the people behind Scripture.',
    button: 'Continue',
    image: require('../../assets/onboarding/photo-galilee-v4.jpg'),
    imageFile: 'photo-galilee-v4.jpg',
  },
  {
    headline: 'The Bible beyond the pages.',
    description: "Read, study and discover the deeper meaning of God's Word, one day at a time.",
    button: 'Continue',
    image: require('../../assets/onboarding/photo-bible-v3.jpg'),
    imageFile: 'photo-bible-v3.jpg',
  },
  {
    headline: 'You never walk alone.',
    description: 'Make room for prayer, encouragement and a closer relationship with God.',
    button: 'Begin my journey',
    image: require('../../assets/onboarding/photo-gethsemane.jpg'),
    imageFile: 'photo-gethsemane.jpg',
  },
];

export function OnboardingFlow({ onDone }: { onDone: () => void }) {
  const { width, height } = Dimensions.get('window');
  const insets = useSafeAreaInsets();
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  const screen = SCREENS[index];
  const last = index === SCREENS.length - 1;

  const go = useCallback((i: number) => {
    const n = Math.max(0, Math.min(SCREENS.length - 1, i));
    setIndex(n);
    ref.current?.scrollTo({ x: n * width, animated: !reduced });
    AccessibilityInfo.announceForAccessibility?.(`Screen ${n + 1} of ${SCREENS.length}`);
  }, [width, reduced]);
  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width));

  return (
    <View style={{ flex: 1, backgroundColor: FOREST_SOLID }}>
      <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onEnd} scrollEventThrottle={32} style={{ flex: 1 }}>
        {SCREENS.map((s) => (
          <OnboardingPanel key={s.headline} screen={s} width={width} height={height} />
        ))}
      </ScrollView>

      <Pressable onPress={onDone} accessibilityRole="button" accessibilityLabel="Skip onboarding" style={[styles.skip, { top: insets.top + space.md }]} hitSlop={10}>
        <Text style={styles.skipT}>Skip</Text>
      </Pressable>

      <View style={[styles.bottomStack, { paddingBottom: insets.bottom + space.lg }]}>
        <View style={styles.dots} pointerEvents="none" accessibilityElementsHidden>
          {SCREENS.map((_, i) => <View key={i} style={[styles.dot, i === index && styles.dotOn]} />)}
        </View>
        <View style={styles.nav}>
          {index > 0 ? (
            <Pressable onPress={() => go(index - 1)} accessibilityRole="button" accessibilityLabel="Back" style={styles.backBtn}><Icon name="back" size={20} color={IVORY} /></Pressable>
          ) : <View style={styles.backBtn} />}
          <Pressable onPress={() => (last ? onDone() : go(index + 1))} accessibilityRole="button" accessibilityLabel={screen.button} style={styles.primary}>
            <Text style={styles.primaryT}>{screen.button}</Text>
          </Pressable>
        </View>
        {last && <Text style={styles.footer}>No sign-up. No ads. Just faith.</Text>}
      </View>
    </View>
  );
}

/** Reserved height, below the headline panel, for the bottom control stack this screen overlays on every
    slide (dots + back/primary buttons + the last slide's footer line) -- a fixed estimate, not a measured
    layout, deliberately generous so the panel's text never sits under the buttons even on the tallest variant. */
const BOTTOM_CONTROLS_RESERVE = 190;

function OnboardingPanel({ screen, width, height }: { screen: ScreenDef; width: number; height: number }) {
  const credit = ONBOARDING_IMAGE_CREDITS.find((c) => c.file === screen.imageFile);
  const insets = useSafeAreaInsets();
  return (
    <View style={{ width, height, backgroundColor: FOREST_SOLID, overflow: 'hidden' }}>
      {/* Full-bleed photo, edge to edge (no reserved white/dark bands above or below): zIndex explicit so it
          always paints above this screen's own background, which fixes the web-only invisibility bug noted above. */}
      <Image source={screen.image} style={[StyleSheet.absoluteFill, { zIndex: 0 }]} resizeMode="cover" accessible={false} />

      {/* A single smooth gradient, live-rendered with react-native-svg (already a dependency elsewhere in the
          app, so no new map/gradient library was added): transparent over the upper photo so it reads as open
          and immersive, resolving to solid at the very bottom where the text panel needs full legibility --
          replacing the previous version's three stacked flat opacity bands, which read as a visible hard seam. */}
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

        {/* Placed below the brand lockup, never near the headline panel at the bottom: that panel's height
            varies with how much the description text wraps, and a bottom-anchored credit line was found, on
            an actual device, to collide with the "supporting" tagline whenever the description wrapped to two
            lines -- moved up here, where nothing else ever renders, once that was caught in review. */}
        {credit && <Text style={styles.credit} pointerEvents="none">{credit.onScreen}</Text>}

        <View style={{ flex: 1 }} />
        <View style={styles.panel}>
          <Text style={styles.headline}>{screen.headline}</Text>
          <View style={styles.rule} />
          <Text style={styles.description}>{screen.description}</Text>
          {screen.supporting && <Text style={styles.supporting}>{screen.supporting}</Text>}
        </View>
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
  dots: { flexDirection: 'row', justifyContent: 'center', gap: space.sm },
  dot: { width: 8, height: 8, borderRadius: radius.sm / 2, backgroundColor: 'rgba(251,247,239,0.45)' },
  dotOn: { backgroundColor: GOLD, width: 22 },
  nav: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.xl, gap: space.md },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  primary: { flex: 1, backgroundColor: GOLD, borderRadius: radius.pill, paddingVertical: space.md, alignItems: 'center' },
  primaryT: { color: ON_GOLD, fontWeight: '700', fontSize: type.bodyLg },
  footer: { textAlign: 'center', color: IVORY, opacity: 0.6, fontSize: type.caption },
  credit: { position: 'absolute', top: '14%', left: space.md, right: space.md, textAlign: 'center', color: 'rgba(251,247,239,0.7)', fontSize: type.caption, textShadowColor: 'rgba(0,0,0,0.6)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
});
