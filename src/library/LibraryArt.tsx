/**
 * Decorative artwork for the Personal Library (Batch 7, brief §3): distinctive illustrated collection
 * covers and empty-state art, drawn with react-native-svg (no new dependency, no third-party assets).
 */
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Icon, type IconName } from '../ui/Icon';
import { PressableScale, useReducedMotion } from '../ui/motion';
import { colors, lazyStyles, radius, serif, space, type } from '../theme';

export type CollectionKind = 'stories' | 'prayers' | 'heart';

/** A function, not a module-level object literal: `colors` is a live proxy over the current palette, so
 *  reading `colors.gold` etc. into a plain object at import time would freeze it to whichever scheme was
 *  active on first load and never follow a later Light/Dark switch (caught live on-device this session). */
function kindStyle(kind: CollectionKind): { tint: string; soft: string; icon: IconName; label: string; glyphLabel: string } {
  switch (kind) {
    case 'stories': return { tint: colors.gold, soft: colors.oliveSoft, icon: 'scripture', label: 'Saved Stories', glyphLabel: 'An open storybook' };
    case 'prayers': return { tint: colors.olive, soft: colors.oliveSoft, icon: 'prayer', label: 'Saved Prayers', glyphLabel: 'Two hands held in prayer' };
    case 'heart': return { tint: colors.application, soft: colors.oliveSoft, icon: 'like', label: 'For Your Heart', glyphLabel: 'A glowing heart' };
  }
}

/** One illustrated, book-cover-style tile with its own recognizable identity per collection (brief §3A). */
export function CollectionCover({ kind, count, onPress }: { kind: CollectionKind; count: number; onPress: () => void }) {
  const k = kindStyle(kind);
  const reduced = useReducedMotion();
  const peek = count > 1 ? Math.min(count - 1, 2) : 0;
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={`${k.label}, ${count} saved`} style={h.coverWrap}>
      {/* Stacked cards peeking from behind the cover give it depth without a second animated layer (brief §3B). */}
      {peek >= 2 && <View pointerEvents="none" style={[h.peek, { transform: [{ translateY: -10 }, { rotate: '-6deg' }], opacity: 0.5 }]} />}
      {peek >= 1 && <View pointerEvents="none" style={[h.peek, { transform: [{ translateY: -5 }, { rotate: '-3deg' }], opacity: 0.75 }]} />}
      <View style={[h.cover, { backgroundColor: k.soft }]}>
        <Svg width="100%" height={64} viewBox="0 0 120 64" style={{ position: 'absolute', top: 0, left: 0 }}>
          <Defs>
            <LinearGradient id={`glow-${kind}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={k.tint} stopOpacity={reduced ? 0.22 : 0.3} />
              <Stop offset="1" stopColor={k.tint} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Circle cx={60} cy={0} r={56} fill={`url(#glow-${kind})`} />
        </Svg>
        <View style={[h.glyph, { borderColor: k.tint }]}>
          <Icon name={k.icon} size={22} color={k.tint} strokeWidth={1.75} />
        </View>
        <Text style={[h.coverTitle, { color: colors.text }]} numberOfLines={1}>{k.label}</Text>
        <Text style={h.coverCount}>{count} saved</Text>
      </View>
    </PressableScale>
  );
}

/** Fades + lifts a collection's contents into view when it opens, approximating a shared-element transition
 *  with plain Animated (no Reanimated/Skia dependency added -- see brief §4's evaluate-before-adding rule). */
export function CollectionOpen({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) { v.setValue(1); return; }
    Animated.timing(v, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [v, reduced]);
  return (
    <Animated.View style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }] }}>
      {children}
    </Animated.View>
  );
}

/** A quiet open-book backdrop for the Saved Stories list -- the stories collection's own illustrated
 *  personality, matching the SanctumScene/Reflections scenes the prayers and reflections lists already
 *  sit in front of (brief: "opening a collection feels like opening a personal storybook"). Purely
 *  decorative and calm (no ambient motion at all, reduced-motion or not), so it never competes with
 *  reading or scrolling a long saved list. */
export function OpenBookPage({ height = 72 }: { height?: number }) {
  return (
    <View style={[h.bookWrap, { height }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height={height} viewBox={`0 0 320 ${height}`} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="bookSpine" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={colors.text} stopOpacity={0.05} />
            <Stop offset="0.5" stopColor={colors.text} stopOpacity={0} />
            <Stop offset="1" stopColor={colors.text} stopOpacity={0.05} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={320} height={height} fill={colors.surfaceHi} opacity={0.35} />
        <Rect x={0} y={0} width={320} height={height} fill="url(#bookSpine)" />
        <Path d={`M160 2 V${height - 2}`} stroke={colors.line} strokeWidth={2} opacity={0.6} />
      </Svg>
    </View>
  );
}

function Twinkle({ x, y, r, delay, reduced }: { x: number; y: number; r: number; delay: number; reduced: boolean }) {
  const v = useRef(new Animated.Value(reduced ? 0.5 : 0.18)).current;
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(v, { toValue: 0.6, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0.18, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v, reduced, delay]);
  return <Animated.View style={{ position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: radius.pill, backgroundColor: colors.gold, opacity: v }} />;
}

/** Empty bookshelf: a few quiet book spines on a shelf line (brief §3F). Replaces the generic icon-only StateCard. */
export function EmptyBookshelf() {
  const reduced = useReducedMotion();
  return (
    <View style={h.emptyArt} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={160} height={90} viewBox="0 0 160 90">
        <Rect x={10} y={54} width={26} height={30} rx={3} fill={colors.oliveSoft} />
        <Rect x={40} y={46} width={22} height={38} rx={3} fill={colors.surfaceHi} />
        <Rect x={66} y={58} width={18} height={26} rx={3} fill={colors.oliveSoft} />
        <Path d="M4 86 H156" stroke={colors.line} strokeWidth={2} strokeLinecap="round" />
      </Svg>
      <Twinkle x={108} y={30} r={4} delay={0} reduced={reduced} />
      <Twinkle x={128} y={48} r={3} delay={500} reduced={reduced} />
      <Twinkle x={92} y={16} r={3} delay={900} reduced={reduced} />
    </View>
  );
}

/** Empty prayer collection: a softly swaying bookmark ribbon (reduced-motion-safe: a still tilt instead). */
export function EmptyRibbon() {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: -1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v, reduced]);
  const rotate = v.interpolate({ inputRange: [-1, 1], outputRange: ['-6deg', '6deg'] });
  return (
    <View style={h.emptyArt} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={{ transform: reduced ? [{ rotate: '-4deg' }] : [{ rotate }] }}>
        <Svg width={70} height={90} viewBox="0 0 70 90">
          <Path d="M14 6 H56 V78 L35 62 L14 78 Z" fill={colors.oliveSoft} stroke={colors.olive} strokeWidth={2} />
        </Svg>
      </Animated.View>
    </View>
  );
}

/** Empty encouragement collection: a soft heart glow (a still, dim heart under Reduce Motion). */
export function EmptyHeartGlow() {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(reduced ? 0.5 : 0.35)).current;
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 0.8, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0.35, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v, reduced]);
  return (
    <View style={h.emptyArt} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={{ opacity: v }}>
        <Icon name="like" size={56} color={colors.application} strokeWidth={1.25} />
      </Animated.View>
    </View>
  );
}

const h = lazyStyles(() => ({
  coverWrap: { flex: 1, minWidth: 150 },
  peek: { position: 'absolute' as const, top: 0, left: space.sm, right: space.sm, height: 92, borderRadius: radius.lg, backgroundColor: colors.surfaceHi },
  cover: { borderRadius: radius.lg, padding: space.md, minHeight: 112, overflow: 'hidden' as const, justifyContent: 'flex-end' as const },
  glyph: { width: 40, height: 40, borderRadius: radius.pill, borderWidth: 1.5, alignItems: 'center' as const, justifyContent: 'center' as const, marginBottom: space.sm, backgroundColor: Platform.OS === 'web' ? 'transparent' : colors.surface },
  coverTitle: { fontFamily: serif, fontSize: type.bodyLg, fontWeight: '700' as const },
  coverCount: { fontSize: type.caption, color: colors.textDim, marginTop: 2 },
  emptyArt: { alignItems: 'center' as const, justifyContent: 'center' as const, height: 100, marginBottom: space.sm },
  bookWrap: { width: '100%' as const, borderRadius: radius.lg, overflow: 'hidden' as const, marginBottom: space.sm },
}));
