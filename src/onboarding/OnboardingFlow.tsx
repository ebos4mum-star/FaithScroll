import React, { useCallback, useRef, useState } from 'react';
import { AccessibilityInfo, Dimensions, Image, Pressable, ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useReducedMotion } from '../ui/motion';
import { Icon } from '../ui/Icon';
import { radius, space, type, serif } from '../theme';
import { ONBOARDING_IMAGE_CREDITS } from './imageCredits';

/**
 * First-launch onboarding (brief §4): four screens reproducing the owner-approved onboarding mockups
 * (design/references/onboarding/) with real components, not flattened screenshots. Each background is a cropped,
 * text-free plate taken from those mockups (assets/onboarding/v2-*.jpg; disclosure in imageCredits.ts) — the same
 * approved illustrations, with every piece of UI (logo, headline, body, button, dots, Skip/Back) independently
 * rendered on top, so it can be localized, resized and made accessible like any other screen.
 */

const FOREST = '#2B3C33';
const GOLD = '#E1C791';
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
    image: require('../../assets/onboarding/v2-discovery.jpg'),
    imageFile: 'v2-discovery.jpg',
  },
  {
    headline: 'Walk where faith began.',
    description: 'Explore real biblical locations, ancient history and the people behind Scripture.',
    button: 'Continue',
    image: require('../../assets/onboarding/v2-exploration.jpg'),
    imageFile: 'v2-exploration.jpg',
  },
  {
    headline: 'The Bible beyond the pages.',
    description: "Read, study and discover the deeper meaning of God's Word, one day at a time.",
    button: 'Continue',
    image: require('../../assets/onboarding/v2-understanding.jpg'),
    imageFile: 'v2-understanding.jpg',
  },
  {
    headline: "You'll never walk alone.",
    description: 'Make room for prayer, encouragement and a closer relationship with God.',
    button: 'Begin my journey',
    image: require('../../assets/onboarding/v2-journey.jpg'),
    imageFile: 'v2-journey.jpg',
  },
];

export function OnboardingFlow({ onDone }: { onDone: () => void }) {
  const { width, height } = Dimensions.get('window');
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
    <View style={{ flex: 1, backgroundColor: FOREST }}>
      <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onEnd} scrollEventThrottle={32} style={{ flex: 1 }}>
        {SCREENS.map((s) => (
          <OnboardingPanel key={s.headline} screen={s} width={width} height={height} />
        ))}
      </ScrollView>

      <Pressable onPress={onDone} accessibilityRole="button" accessibilityLabel="Skip onboarding" style={styles.skip} hitSlop={10}>
        <Text style={styles.skipT}>Skip</Text>
      </Pressable>

      <View style={styles.bottomStack}>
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

function OnboardingPanel({ screen, width, height }: { screen: ScreenDef; width: number; height: number }) {
  const credit = ONBOARDING_IMAGE_CREDITS.find((c) => c.file === screen.imageFile);
  const imageHeight = height * 0.56;
  return (
    <View style={{ width, height, backgroundColor: FOREST }}>
      <View style={{ width, height: imageHeight, overflow: 'hidden' }}>
        <Image source={screen.image} style={StyleSheet.absoluteFill} resizeMode="cover" accessible={false} />
        {/* Live-rendered seam gradient, not baked into the image: a soft fade from the photo into the solid
            panel below, in flat bands (no gradient library dependency) since the true-color-to-transparent
            edge needs only a short run to read as smooth at this size. */}
        <View style={[styles.seamBand, { bottom: 0, opacity: 0.35 }]} pointerEvents="none" />
        <View style={[styles.seamBand, { bottom: -14, opacity: 0.65 }]} pointerEvents="none" />
        <View style={[styles.seamBand, { bottom: -28, opacity: 1 }]} pointerEvents="none" />
        {credit && <Text style={styles.credit} pointerEvents="none">{credit.onScreen}</Text>}
      </View>
      <View style={styles.panel}>
        <Text style={styles.headline}>{screen.headline}</Text>
        <Text style={styles.description}>{screen.description}</Text>
        {screen.supporting && <Text style={styles.supporting}>{screen.supporting}</Text>}
      </View>
      <View style={styles.brand} pointerEvents="none">
        <Image source={require('../../assets/icon.png')} style={styles.brandMark} resizeMode="contain" />
        <Text style={styles.brandWordmark}>FaithScroll</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  seamBand: { position: 'absolute', left: 0, right: 0, height: 28, backgroundColor: FOREST },
  panel: { flex: 1, paddingHorizontal: space.xl, paddingTop: space.xxl, gap: space.md },
  brand: { position: 'absolute', top: space.xxl, left: 0, right: 0, alignItems: 'center', gap: space.xs },
  brandMark: { width: 34, height: 34 },
  brandWordmark: { fontFamily: serif, fontSize: type.bodyLg, color: GOLD, fontWeight: '600', letterSpacing: 0.3 },
  headline: { fontFamily: serif, fontSize: type.display, color: IVORY, textAlign: 'center', lineHeight: 36 },
  description: { fontSize: type.bodyLg, color: IVORY, opacity: 0.85, textAlign: 'center', lineHeight: 24 },
  supporting: { fontSize: type.small, color: GOLD, textAlign: 'center', fontStyle: 'italic', fontWeight: '600' },
  skip: { position: 'absolute', top: space.xxl, right: space.xl, zIndex: 5 },
  skipT: { color: IVORY, opacity: 0.85, fontSize: type.body, fontWeight: '600' },
  bottomStack: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingBottom: space.xxl, gap: space.md },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: space.sm },
  dot: { width: 8, height: 8, borderRadius: radius.sm / 2, backgroundColor: 'rgba(251,247,239,0.45)' },
  dotOn: { backgroundColor: GOLD, width: 22 },
  nav: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.xl, gap: space.md },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  primary: { flex: 1, backgroundColor: GOLD, borderRadius: radius.pill, paddingVertical: space.md, alignItems: 'center' },
  primaryT: { color: ON_GOLD, fontWeight: '700', fontSize: type.bodyLg },
  footer: { textAlign: 'center', color: IVORY, opacity: 0.6, fontSize: type.caption },
  credit: { position: 'absolute', bottom: space.sm, right: space.md, color: 'rgba(251,247,239,0.75)', fontSize: type.caption },
});
