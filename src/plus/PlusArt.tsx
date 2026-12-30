/**
 * Decorative artwork for the FaithScroll Plus design preview (Batch 8, brief §1): an animated membership
 * card, feature-preview cards and pricing options, drawn with react-native-svg + Animated (no new
 * dependency). This is a visual preview only -- see src/screens/PlusScreen.tsx for the prominent "design
 * preview, nothing here is active" banner required by the brief's subscription restriction.
 */
import { useEffect, useReducer, useRef, useState } from 'react';
import { AppState, Animated, Easing, LayoutAnimation, PanResponder, Platform, Pressable, Text, UIManager, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { DestinationMark, StorybookButtonFace } from '../worldkit/scenery';
import { Dove, type DovePalette } from '../pin/garden/Dove';
import { Icon, type IconName } from '../ui/Icon';
import { PressableScale, haptic, useReducedMotion } from '../ui/motion';
import { getScheme, lazyStyles, radius, serif, space, type } from '../theme';

if (Platform.OS === 'android') UIManager.setLayoutAnimationEnabledExperimental?.(true);

/** A distinct, deliberately non-gold/non-olive "membership" palette (brief §1: "avoid making everything
 *  gold or green") -- a cool plum/indigo field with a platinum metallic accent, read at render time (not
 *  captured into a module-level object) per the color-reactivity bug Batch 7 found and fixed. */
function plusPalette() {
  const light = getScheme() === 'light';
  return light
    ? { bgA: '#EDE9F7', bgB: '#F8F5FB', metal: '#5B5470', metalBright: '#8A81A6', star: '#6B7FB3', text: '#2A2540', textDim: '#6A6480', line: 'rgba(91,84,112,0.22)' }
    : { bgA: '#2A2048', bgB: '#140F22', metal: '#C7D0DC', metalBright: '#F3EFE6', star: '#8FA6D9', text: '#F1EAD9', textDim: '#B7AFC9', line: 'rgba(199,208,220,0.22)' };
}

/** The recurring dove, re-skinned in this screen's own plum/platinum field rather than any other chapter's
 *  colors (brief: this screen keeps its own distinct palette) -- same `Dove` component, same four-color
 *  `DovePalette` contract, so the character stays instantly recognizable while never looking borrowed. */
function plusDovePalette(): DovePalette {
  const pal = plusPalette();
  return { dove: pal.metalBright, doveWing: pal.metal, doveBeak: '#E3A94F', key: pal.star };
}

function useAppIsActive(): boolean {
  const ref = useRef(AppState.currentState === 'active');
  const [, bump] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s: string) => { ref.current = s === 'active'; bump(); });
    return () => sub.remove();
  }, []);
  return ref.current;
}

function Glint({ x, y, r, delay, color, running }: { x: number; y: number; r: number; delay: number; color: string; running: boolean }) {
  const v = useRef(new Animated.Value(0.2)).current;
  useEffect(() => {
    if (!running) { v.stopAnimation(); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 0.85, duration: 1800, delay, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0.2, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [running, v, delay]);
  return <Animated.View style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: color, opacity: running ? v : 0.35 }} />;
}

/** A small illustrated backdrop (brief: "warm illustrated backdrop... the recurring Dove character welcome
 *  if it fits naturally") -- a dusk hillside under this screen's own plum/indigo sky, with the same
 *  recurring dove settling in to look things over. Purely decorative scenery: it carries no membership
 *  state and makes no claim about what exists yet. */
export function PlusHero() {
  const reduced = useReducedMotion();
  const pal = plusPalette();
  const dovePal = plusDovePalette();
  const enter = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(enter, { toValue: 1, friction: 7, tension: 36, useNativeDriver: true }).start();
  }, [enter]);
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
      Animated.timing(bob, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [bob, reduced]);
  const doveY = reduced ? 86 : bob.interpolate({ inputRange: [0, 1], outputRange: [86, 80] });
  const stars = [
    { x: 12, y: 16, r: 1.4, delay: 0 }, { x: 86, y: 22, r: 1.1, delay: 650 }, { x: 46, y: 10, r: 1.3, delay: 1300 },
  ];
  return (
    <Animated.View
      style={{ opacity: enter, transform: [{ scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }] }}
      accessibilityRole="image"
      accessibilityLabel="An illustrated dusk hillside, with the FaithScroll dove settling in to look things over"
    >
      <View style={[h.hero, { backgroundColor: pal.bgB }]}>
        <Svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0 }} viewBox="0 0 320 140" preserveAspectRatio="xMidYMax slice">
          <Defs>
            <LinearGradient id="plusHeroSky" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={pal.bgB} />
              <Stop offset="1" stopColor={pal.bgA} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={320} height={140} fill="url(#plusHeroSky)" />
          <Path d="M0 108 Q70 70 150 100 T320 90 L320 140 L0 140 Z" fill={pal.metal} opacity={0.22} />
          <Path d="M0 124 Q90 96 190 118 T320 112 L320 140 L0 140 Z" fill={pal.metal} opacity={0.34} />
        </Svg>
        {stars.map((s, i) => <Glint key={i} x={s.x} y={s.y} r={s.r} delay={s.delay} color={pal.star} running={!reduced} />)}
        <Animated.View style={{ position: 'absolute', left: '50%', top: 0, transform: [{ translateX: -32 }, { translateY: doveY }] }}>
          <Dove palette={dovePal} pose="curious" x={0} y={0} reduced={reduced} />
        </Animated.View>
        <Text style={[h.heroCaption, { color: pal.textDim }]}>Even here, the dove stays close</Text>
      </View>
    </Animated.View>
  );
}

/** The animated membership card (brief §1A): 3D perspective, gesture-responsive tilt that springs level on
 *  release, a metallic sheen that sweeps with the tilt, animated edge illumination and a few celestial
 *  glints -- plus a coordinated scale/fade entrance. Purely presentational: it carries no entitlement state
 *  and never implies an active membership (brief: "do not imply the user has an active membership"). */
export function MembershipCard() {
  const reduced = useReducedMotion();
  const appActive = useAppIsActive();
  const running = !reduced && appActive;
  const pal = plusPalette();
  const tiltX = useRef(new Animated.Value(0)).current;
  const tiltY = useRef(new Animated.Value(0)).current;
  const enter = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  const edge = useRef(new Animated.Value(0.35)).current;
  useEffect(() => {
    Animated.spring(enter, { toValue: 1, friction: 7, tension: 40, useNativeDriver: true }).start();
  }, [enter]);
  useEffect(() => {
    if (!running) { edge.stopAnimation(); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(edge, { toValue: 0.9, duration: 1900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(edge, { toValue: 0.35, duration: 1900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [running, edge]);
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => !reduced,
    onMoveShouldSetPanResponder: () => !reduced,
    onPanResponderMove: (_, g) => {
      tiltY.setValue(Math.max(-1, Math.min(1, g.dx / 70)));
      tiltX.setValue(Math.max(-1, Math.min(1, -g.dy / 70)));
    },
    onPanResponderRelease: () => {
      Animated.spring(tiltX, { toValue: 0, friction: 5, useNativeDriver: true }).start();
      Animated.spring(tiltY, { toValue: 0, friction: 5, useNativeDriver: true }).start();
    },
  })).current;
  const rotateX = tiltX.interpolate({ inputRange: [-1, 1], outputRange: ['10deg', '-10deg'] });
  const rotateY = tiltY.interpolate({ inputRange: [-1, 1], outputRange: ['-14deg', '14deg'] });
  const sheenX = tiltY.interpolate({ inputRange: [-1, 1], outputRange: [-110, 360] });
  const glints = [
    { x: 14, y: 20, r: 1.6, delay: 0 }, { x: 78, y: 14, r: 1.2, delay: 500 }, { x: 60, y: 68, r: 1.8, delay: 1100 }, { x: 24, y: 72, r: 1.2, delay: 300 },
  ];
  return (
    <Animated.View
      {...pan.panHandlers}
      style={{
        opacity: enter,
        transform: [
          { perspective: 900 },
          { scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) },
          { rotateX }, { rotateY },
        ],
      }}
      accessibilityRole="image"
      accessibilityLabel="FaithScroll Plus membership card, design preview"
    >
      <View style={[h.card, { backgroundColor: pal.bgB }]}>
        <Svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0 }} viewBox="0 0 320 190">
          <Defs>
            <LinearGradient id="plusBg" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={pal.bgA} />
              <Stop offset="1" stopColor={pal.bgB} />
            </LinearGradient>
            <LinearGradient id="plusEdge" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={pal.metalBright} stopOpacity={0.9} />
              <Stop offset="1" stopColor={pal.metal} stopOpacity={0.4} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={320} height={190} rx={18} fill="url(#plusBg)" />
          <Rect x={1.2} y={1.2} width={317.6} height={187.6} rx={17} fill="none" stroke="url(#plusEdge)" strokeWidth={1.6} />
          <Circle cx={270} cy={30} r={70} fill={pal.metal} opacity={0.06} />
        </Svg>
        {glints.map((g, i) => <Glint key={i} x={g.x} y={g.y} r={g.r} delay={g.delay} color={pal.star} running={running} />)}
        {/* Metallic sheen: a soft diagonal highlight that slides with the card's own tilt, like light
            moving across foil -- not a separate ambient loop, so it costs nothing while the card is still. */}
        <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 70, opacity: reduced ? 0 : 0.14, backgroundColor: pal.metalBright, transform: [{ translateX: sheenX }, { skewX: '-18deg' }] }} />
        <Animated.View pointerEvents="none" style={[h.cardGlow, { borderColor: pal.metalBright, opacity: running ? edge : 0.35 }]} />
        <View style={h.cardTop}>
          <View style={[h.cardBadge, { borderColor: pal.metal }]}><Icon name="gem" size={16} color={pal.metalBright} strokeWidth={1.6} /></View>
          <Text style={[h.cardEyebrow, { color: pal.textDim }]}>DESIGN PREVIEW</Text>
        </View>
        <Text style={[h.cardTitle, { color: pal.text }]}>FaithScroll Plus</Text>
        <Text style={[h.cardSub, { color: pal.textDim }]}>A premium way to support what you already love</Text>
      </View>
    </Animated.View>
  );
}

/** An original, hand-drawn mark for each real Plus benefit (brief: "using DestinationMark for each real
 *  benefit currently listed, not invented ones") -- a scroll for the Bible, a sealed letter for the Time
 *  Capsule, stacked books for the Personal Library, a compass for Biblical Journeys. Purely illustration,
 *  drawn in the metallic/plum field this screen already owns rather than borrowing `worldkit`'s sky palette. */
function featureGlyph(icon: IconName, r: number, color: string) {
  switch (icon) {
    case 'mail':
      return (
        <>
          <Rect x={-r * 0.42} y={-r * 0.3} width={r * 0.84} height={r * 0.6} rx={r * 0.08} fill="none" stroke={color} strokeWidth={r * 0.1} />
          <Path d={`M${-r * 0.4} ${-r * 0.26} L0 ${r * 0.06} L${r * 0.4} ${-r * 0.26}`} fill="none" stroke={color} strokeWidth={r * 0.1} strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
    case 'library':
      return (
        <>
          <Path d={`M${-r * 0.4} ${r * 0.28} H${r * 0.4}`} stroke={color} strokeWidth={r * 0.12} strokeLinecap="round" />
          <Path d={`M${-r * 0.34} ${r * 0.04} H${r * 0.3}`} stroke={color} strokeWidth={r * 0.12} strokeLinecap="round" />
          <Path d={`M${-r * 0.26} ${-r * 0.2} H${r * 0.18}`} stroke={color} strokeWidth={r * 0.12} strokeLinecap="round" />
        </>
      );
    case 'pin':
      return (
        <>
          <Circle cx={0} cy={0} r={r * 0.42} fill="none" stroke={color} strokeWidth={r * 0.08} />
          <Path d={`M0 ${-r * 0.42} L${r * 0.1} 0 L0 ${r * 0.1} L${-r * 0.1} 0 Z`} fill={color} />
        </>
      );
    default: // 'scripture' -- an open scroll
      return (
        <>
          <Path d={`M${-r * 0.4} ${-r * 0.3} Q${-r * 0.5} ${-r * 0.3} ${-r * 0.5} ${-r * 0.14} V${r * 0.14} Q${-r * 0.5} ${r * 0.3} ${-r * 0.4} ${r * 0.3}`} fill="none" stroke={color} strokeWidth={r * 0.09} strokeLinecap="round" />
          <Path d={`M${r * 0.4} ${-r * 0.3} Q${r * 0.5} ${-r * 0.3} ${r * 0.5} ${-r * 0.14} V${r * 0.14} Q${r * 0.5} ${r * 0.3} ${r * 0.4} ${r * 0.3}`} fill="none" stroke={color} strokeWidth={r * 0.09} strokeLinecap="round" />
          <Path d={`M${-r * 0.4} ${-r * 0.3} H${r * 0.4} M${-r * 0.4} ${r * 0.3} H${r * 0.4}`} stroke={color} strokeWidth={r * 0.07} strokeLinecap="round" />
        </>
      );
  }
}

/** One feature highlight that expands in place to a fuller description (brief §1B: "cards that expand
 *  into previews"), via the same LayoutAnimation spring used by the Time Capsule's own stack groups. */
export function FeaturePreviewCard({ icon, title, blurb, detail, expanded, onToggle }: { icon: IconName; title: string; blurb: string; detail: string; expanded: boolean; onToggle: () => void }) {
  const reduced = useReducedMotion();
  const pal = plusPalette();
  const toggle = () => {
    if (!reduced && Platform.OS !== 'web') LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
    haptic('tap');
    onToggle();
  };
  const markSize = 36;
  return (
    <Pressable onPress={toggle} accessibilityRole="button" accessibilityState={{ expanded }} accessibilityLabel={`${title}${expanded ? ', expanded' : ''}`} style={[h.feature, { borderColor: pal.line }]}>
      <View style={{ width: markSize, height: markSize, marginTop: 2 }}>
        <DestinationMark
          size={markSize}
          done={expanded}
          active={expanded}
          glowColor={pal.star}
          baseColor={pal.metal}
          ringColor={pal.metalBright}
          glyph={featureGlyph(icon, markSize / 2, '#FFFFFF')}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[h.featureTitle, { color: pal.text }]}>{title}</Text>
        <Text style={[h.featureBlurb, { color: pal.textDim }]}>{blurb}</Text>
        {expanded && <Text style={[h.featureDetail, { color: pal.textDim }]}>{detail}</Text>}
      </View>
      <View style={{ transform: [{ rotate: expanded ? '90deg' : '0deg' }] }}><Icon name="next" size={16} color={pal.textDim} /></View>
    </Pressable>
  );
}

/** One membership-option tile (brief §1C): spring-scaled selection feedback and a sliding checkmark, purely
 *  a visual choice among the approved future prices -- selecting one never starts a purchase (there is no
 *  purchase button on this screen at all; see PlusScreen). */
export function PricingOption({ label, price, period, badge, selected, onPress }: { label: string; price: string; period: string; badge?: string; selected: boolean; onPress: () => void }) {
  const pal = plusPalette();
  const [pressedIn, setPressedIn] = useState(false);
  const body = (
    <View style={[h.priceInner, !selected && { borderColor: pal.line, borderWidth: 1.5, backgroundColor: 'transparent' }]}>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
          <Text style={[h.priceLabel, { color: pal.text }]}>{label}</Text>
          {badge && <View style={[h.priceBadge, { backgroundColor: pal.metal }]}><Text style={h.priceBadgeT}>{badge}</Text></View>}
        </View>
        <Text style={[h.priceSub, { color: pal.textDim }]}>{period}</Text>
      </View>
      <Text style={[h.priceAmount, { color: pal.text }]}>{price}</Text>
      <View style={[h.priceCheck, { borderColor: selected ? pal.metalBright : pal.line, backgroundColor: selected ? pal.metalBright : 'transparent' }]}>
        {selected && <Icon name="check" size={13} color={pal.bgB} strokeWidth={2.5} />}
      </View>
    </View>
  );
  return (
    <PressableScale
      onPress={onPress}
      onPressIn={() => setPressedIn(true)}
      onPressOut={() => setPressedIn(false)}
      haptic="tap"
      scale={1}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${label}, ${price} ${period}`}
      style={h.price}
    >
      {/* The chosen tier gets the chunky, dimensional "chosen" feel (brief: a satisfying, premium CTA feel);
          the other two stay flat cards so the one real choice reads clearly -- this never starts a purchase,
          it only picks which inert price preview is shown as selected (see PlusScreen's own "not for sale"
          banner and footer). */}
      {selected ? (
        <StorybookButtonFace pressed={pressedIn} color={pal.bgA} colorDark={pal.metal}>
          {body}
        </StorybookButtonFace>
      ) : body}
    </PressableScale>
  );
}

export { plusPalette };

const h = lazyStyles(() => ({
  hero: { height: 140, borderRadius: radius.lg, overflow: 'hidden' as const, alignItems: 'center' as const, justifyContent: 'flex-end' as const },
  heroCaption: { fontSize: type.small, marginBottom: space.sm, fontWeight: '600' as const },
  card: { height: 190, borderRadius: radius.lg, padding: space.lg, overflow: 'hidden' as const, justifyContent: 'flex-end' as const },
  cardGlow: { position: 'absolute' as const, top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius.lg, borderWidth: 1.5 },
  cardTop: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: space.xs, position: 'absolute' as const, top: space.lg, left: space.lg },
  cardBadge: { width: 30, height: 30, borderRadius: radius.pill, borderWidth: 1.5, alignItems: 'center' as const, justifyContent: 'center' as const },
  cardEyebrow: { fontSize: type.caption, fontWeight: '700' as const, letterSpacing: 1.6 },
  cardTitle: { fontFamily: serif, fontSize: type.display, fontWeight: '600' as const },
  cardSub: { fontSize: type.small, marginTop: 2 },
  feature: { flexDirection: 'row' as const, alignItems: 'flex-start' as const, gap: space.sm, padding: space.md, borderRadius: radius.lg, borderWidth: 1, marginBottom: space.sm },
  featureIcon: { width: 36, height: 36, borderRadius: radius.pill, borderWidth: 1.5, alignItems: 'center' as const, justifyContent: 'center' as const, marginTop: 2 },
  featureTitle: { fontFamily: serif, fontSize: type.bodyLg, fontWeight: '700' as const },
  featureBlurb: { fontSize: type.small, marginTop: 2, lineHeight: 18 },
  featureDetail: { fontSize: type.small, marginTop: space.xs, lineHeight: 19 },
  price: { marginBottom: space.sm },
  priceInner: { flexDirection: 'row' as const, alignItems: 'center' as const, padding: space.md, borderRadius: radius.lg, gap: space.sm },
  priceLabel: { fontSize: type.bodyLg, fontWeight: '700' as const },
  priceSub: { fontSize: type.caption, marginTop: 1 },
  priceAmount: { fontFamily: serif, fontSize: type.title, fontWeight: '600' as const, marginRight: space.sm },
  priceBadge: { paddingHorizontal: space.sm, paddingVertical: 2, borderRadius: radius.pill },
  priceBadgeT: { color: '#1A1408', fontSize: 10, fontWeight: '800' as const, letterSpacing: 0.6 },
  priceCheck: { width: 24, height: 24, borderRadius: radius.pill, borderWidth: 1.5, alignItems: 'center' as const, justifyContent: 'center' as const },
}));
