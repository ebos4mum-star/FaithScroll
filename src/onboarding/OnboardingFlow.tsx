import React, { useCallback, useRef, useState } from 'react';
import { AccessibilityInfo, Dimensions, Image, Pressable, ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useReducedMotion } from '../ui/motion';
import { Icon, type IconName } from '../ui/Icon';
import { Scrim } from '../feed/Scrim';
import { radius, serif, space, type } from '../theme';
import { ONBOARDING_IMAGE_CREDITS } from './imageCredits';

/**
 * First-launch onboarding (brief §3-§10). Each screen is a bundled, commercially-licensed location photograph
 * (assets/onboarding/, credits and license terms in imageCredits.ts — every one verified on its actual Wikimedia
 * Commons license page, not assumed) under the same dark scrim/serif treatment used by Home's Reels overlay, so
 * text stays legible over any photo without per-image tuning.
 *
 * The real "I was reading 1st Kings..." quotation on screen one needs the commenter's permission for commercial
 * use, which has not been obtained. __DEV__ shows the real quotation (so the owner can review the intended
 * design); any production build shows the approved original fallback line instead. This gate is on __DEV__, not
 * on a remote flag, so a production build can never accidentally ship the unlicensed quotation.
 */

const GOLD = '#C7A65E';
const IVORY = '#F1EAD9';
const DIM = '#B3AB95';

interface ScreenDef {
  eyebrow?: string;
  quote?: string;
  headline: string;
  description: string;
  supporting?: string;
  button: string;
  image: ReturnType<typeof require>;
  creditFile: string;
}

const SCREENS: ScreenDef[] = [
  {
    eyebrow: '“I was reading 1st Kings this evening, and the ENTIRE time I kept thinking, wow! I would have loved to see what he built!! And here it IS!!!”',
    headline: 'Ever felt the same?',
    description: "That's why we created FaithScroll. To take you beyond the pages and into the real world of the Bible.",
    button: 'Take Me There',
    image: require('../../assets/onboarding/jerusalem.jpg'),
    creditFile: 'jerusalem.jpg',
  },
  {
    headline: 'Real places. Timeless stories.',
    description: "Walk where Jesus walked. Explore ancient cities, sacred landscapes and the places you've spent your life reading about.",
    supporting: 'The biblical world, one swipe away.',
    button: 'Keep Exploring',
    image: require('../../assets/onboarding/galilee.jpg'),
    creditFile: 'galilee.jpg',
  },
  {
    headline: 'Know the places. Understand the Scriptures.',
    description: 'Discover the geography, history and culture behind the verses. See where it happened and understand Scripture in a whole new way.',
    supporting: 'Go beyond reading. Discover the context.',
    button: 'Go Deeper',
    image: require('../../assets/onboarding/capernaum.jpg'),
    creditFile: 'capernaum.jpg',
  },
  {
    headline: 'Less doomscrolling. More soul scrolling.',
    description: 'Fill your feed with faith, your mind with Scripture and your heart with encouragement. Make every scroll count.',
    button: 'Start My Journey',
    image: require('../../assets/onboarding/gethsemane.jpg'),
    creditFile: 'gethsemane.jpg',
  },
];
const PRODUCTION_SAFE_QUOTE = 'Have you ever been reading the Bible and wondered what those places actually looked like?';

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
    <View style={{ flex: 1, backgroundColor: '#0B0A08' }}>
      <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onEnd} scrollEventThrottle={32} style={{ flex: 1 }}>
        {SCREENS.map((s, i) => (
          <OnboardingPanel key={s.headline} screen={s} width={width} height={height} devQuote={i === 0} />
        ))}
      </ScrollView>

      <Pressable onPress={onDone} accessibilityRole="button" accessibilityLabel="Skip onboarding" style={[styles.skip, { top: space.xl }]} hitSlop={10}>
        <Text style={styles.skipT}>Skip</Text>
      </Pressable>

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
  );
}

function OnboardingPanel({ screen, width, height, devQuote }: { screen: ScreenDef; width: number; height: number; devQuote: boolean }) {
  const credit = ONBOARDING_IMAGE_CREDITS.find((c) => c.file === screen.creditFile);
  return (
    <View style={{ width, height, backgroundColor: '#0B0A08' }}>
      <Image source={screen.image} style={StyleSheet.absoluteFill} resizeMode="cover" accessible={false} />
      <Scrim from="top" height={height * 0.55} />
      <Scrim from="bottom" height={height * 0.6} />
      <View style={styles.content} pointerEvents="box-none">
        {screen.eyebrow && (
          <Text style={styles.quote}>{(devQuote && __DEV__) ? screen.eyebrow : PRODUCTION_SAFE_QUOTE}</Text>
        )}
        <Text style={styles.headline}>{screen.headline}</Text>
        <Text style={styles.description}>{screen.description}</Text>
        {screen.supporting && <Text style={styles.supporting}>{screen.supporting}</Text>}
      </View>
      {credit && <Text style={styles.credit} pointerEvents="none">{credit.attribution}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: space.xl, gap: space.lg, paddingBottom: space.xxl * 2 },
  quote: { fontFamily: serif, fontSize: type.bodyLg, color: GOLD, fontStyle: 'italic', textAlign: 'center', lineHeight: 26 },
  headline: { fontFamily: serif, fontSize: type.display, color: IVORY, textAlign: 'center', lineHeight: 36 },
  description: { fontSize: type.bodyLg, color: DIM, textAlign: 'center', lineHeight: 24 },
  supporting: { fontSize: type.small, color: GOLD, textAlign: 'center', fontWeight: '700', letterSpacing: 0.3 },
  skip: { position: 'absolute', right: space.xl, zIndex: 5 },
  skipT: { color: DIM, fontSize: type.body, fontWeight: '600' },
  dots: { position: 'absolute', bottom: 132, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: space.sm },
  dot: { width: 7, height: 7, borderRadius: radius.sm / 2.5, backgroundColor: 'rgba(241,234,217,0.3)' },
  dotOn: { backgroundColor: GOLD, width: 20 },
  nav: { position: 'absolute', bottom: space.xxl, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.xl, gap: space.md },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  primary: { flex: 1, backgroundColor: GOLD, borderRadius: radius.pill, paddingVertical: space.md, alignItems: 'center' },
  primaryT: { color: '#1A1408', fontWeight: '700', fontSize: type.bodyLg },
  footer: { position: 'absolute', bottom: space.xs, left: 0, right: 0, textAlign: 'center', color: DIM, fontSize: type.caption },
  credit: { position: 'absolute', bottom: 168, right: space.md, color: 'rgba(241,234,217,0.45)', fontSize: type.caption },
});
