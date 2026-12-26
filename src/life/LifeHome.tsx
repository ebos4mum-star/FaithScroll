import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { colors, lazyStyles, radius, serif, space, type } from '../theme';
import { BackBar, BottomSheet } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { FadeIn, PressableScale, useReducedMotion } from '../ui/motion';
import { LIFE_TOPICS, type LifeTopic } from './topics';
import { TopicDetail } from './TopicDetail';

/** One of four quiet tonal backdrops for a topic card, picked from its own title (stable across renders,
 * like `Cover`'s own tone selection in src/ui/kit.tsx) -- never a photograph: these 20 topics are original,
 * text-first educational content, and only 12 have a hand-verified matching Footprints of History asset
 * (see topics.ts's own header comment), so forcing a photo onto the other 8 would mean either an irrelevant
 * image or a fabricated one -- a decorative tint is honest instead. */
function tone(title: string) {
  const tones = [
    { a: colors.oliveSoft, b: colors.surfaceHi },
    { a: colors.bannerBg, b: colors.surfaceHi },
    { a: colors.surfaceHi, b: colors.oliveSoft },
    { a: colors.surfaceHi, b: colors.bannerBg },
  ];
  const i = [...title].reduce((a, c) => a + c.charCodeAt(0), 0) % tones.length;
  return tones[i];
}

/**
 * One topic card: the shared staggered `FadeIn` entrance plus a small "draw-in" pop for the topic's own
 * decorative icon, a touch after the card itself arrives. Its own hook, so it has to be a real component
 * (not inline in the grid's `.map`) rather than a bare JSX fragment. One-shot on mount -- no continuous
 * loop -- and instant under Reduce Motion.
 */
function TopicCard({ topic: t, tone: tn, delay, onPress }: { topic: LifeTopic; tone: { a: string; b: string }; delay: number; onPress: () => void }) {
  const reduced = useReducedMotion();
  const pop = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) { pop.setValue(1); return; }
    pop.setValue(0);
    const a = Animated.spring(pop, { toValue: 1, friction: 6, tension: 60, delay: delay + 140, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [t.id, reduced, pop, delay]);
  const iconScale = pop.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });
  return (
    <FadeIn k={t.id} delay={delay} style={st.cardWrap}>
      <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={t.title} haptic={null} style={[st.card, { backgroundColor: tn.a }]}>
        <View style={[st.cardAccent, { backgroundColor: tn.b }]} />
        <Animated.View style={[st.iconWrap, { transform: [{ scale: iconScale }], opacity: pop }]}>
          <Icon name={t.icon} size={22} color={colors.gold} />
        </Animated.View>
        <Text style={st.cardTitle}>{t.title}</Text>
        <Text style={st.cardSummary} numberOfLines={3}>{t.summary}</Text>
      </PressableScale>
    </FadeIn>
  );
}

/** Life in Bible Times (docs/32 Phase 3): the 20-topic landing grid, reached from Discover like Footprints
 * of History -- no new bottom tab, same pattern. */
export function LifeHome({ onBack, onOpenScripture }: { onBack: () => void; onOpenScripture?: (reference: string) => void }) {
  const [open, setOpen] = useState<LifeTopic | null>(null);
  return (
    <View style={{ flex: 1 }}>
      <BackBar label="Discover" onPress={onBack} />
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: space.xxl }} testID="life-home">
          <FadeIn style={st.hero}>
            <View style={{ flex: 1 }}>
              <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
                <Defs>
                  <LinearGradient id="lifeHero" x1="1" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={colors.oliveSoft} stopOpacity={1} />
                    <Stop offset="1" stopColor={colors.surfaceHi} stopOpacity={1} />
                  </LinearGradient>
                </Defs>
                <Rect x={0} y={0} width="100%" height="100%" fill="url(#lifeHero)" />
              </Svg>
              <View style={st.heroInner}>
                <View style={st.heroBadge}><Icon name="teaching" size={20} color={colors.gold} /></View>
                <Text style={st.heroTitle} accessibilityRole="header">Life in Bible Times</Text>
                <Text style={st.heroSlogan}>What everyday life really looked like, for the people Scripture is about.</Text>
              </View>
            </View>
          </FadeIn>

          <Text style={st.sectionLabel}>{LIFE_TOPICS.length} topics</Text>
          <View style={st.grid}>
            {LIFE_TOPICS.map((t, i) => (
              <TopicCard key={t.id} topic={t} tone={tone(t.title)} delay={Math.min(i, 10) * 35} onPress={() => setOpen(t)} />
            ))}
          </View>
      </ScrollView>
      <BottomSheet visible={!!open} onClose={() => setOpen(null)} title={open?.title ?? ''} tall>
        {open && <TopicDetail topic={open} onOpenScripture={(ref) => { setOpen(null); onOpenScripture?.(ref); }} />}
      </BottomSheet>
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  hero: { height: 136, borderRadius: radius.lg, overflow: 'hidden', marginBottom: space.lg },
  heroInner: { flex: 1, padding: space.lg, justifyContent: 'center' },
  heroBadge: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', marginBottom: space.sm },
  heroTitle: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '700' },
  heroSlogan: { color: colors.olive, fontFamily: serif, fontStyle: 'italic', fontSize: type.small, marginTop: 2 },
  sectionLabel: { color: colors.text, fontWeight: '700', fontSize: type.body, marginBottom: space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -space.xs },
  cardWrap: { width: '50%', padding: space.xs },
  card: { borderRadius: radius.lg, padding: space.md, overflow: 'hidden', minHeight: 150 },
  cardAccent: { position: 'absolute', right: -20, top: -20, width: 80, height: 80, borderRadius: radius.pill, opacity: 0.6 },
  iconWrap: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', marginBottom: space.sm },
  cardTitle: { color: colors.text, fontWeight: '700', fontSize: type.body },
  cardSummary: { color: colors.textDim, fontSize: type.small, marginTop: 2, lineHeight: 17 },
}));
