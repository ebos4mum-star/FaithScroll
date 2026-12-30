import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Dove, type DovePose } from '../pin/garden/Dove';
import { CHAPTER_PALETTES } from './chapterPalette';
import { haptic } from '../ui/motion';
import { radius } from '../theme';

/**
 * One full-screen illustrated chapter of the onboarding story (brief §1: "full-screen illustrated
 * environments", "layered scenery with depth and movement", "meaningful character interactions",
 * "interactive objects and discoveries"). Replaces the previous version's photograph: the parallax/Ken
 * Burns *technique* this had (scroll-driven layer motion) is kept, but every layer is now illustrated, not
 * photographic, and the recurring dove companion (`src/pin/garden/Dove.tsx`, reused, not redrawn) appears in
 * each chapter doing something that belongs to that chapter — flying in at dawn, walking the road at midday,
 * perched by the opened Word at golden hour, and landing beside you at the Gethsemane gate at night, which is
 * the one moment the slogan appears over. The one small tappable "discovery" (a firefly/star/leaf per
 * chapter) is a pure, optional delight: tapping it does nothing to Skip/Back/Continue/completion, it only
 * plays a brief sparkle and a light haptic.
 */
export function ChapterScene({
  index, width, height, scrollX, active, reduced,
}: { index: number; width: number; height: number; scrollX: Animated.Value; active: boolean; reduced: boolean }) {
  const p = CHAPTER_PALETTES[index];
  const w = Math.max(width, 1), h = Math.max(height, 1);
  const inputRange = [(index - 1) * w, index * w, (index + 1) * w];
  const farX = scrollX.interpolate({ inputRange, outputRange: [w * 0.06, 0, -w * 0.06], extrapolate: 'clamp' });
  const nearX = scrollX.interpolate({ inputRange, outputRange: [w * 0.14, 0, -w * 0.14], extrapolate: 'clamp' });

  // A slow, continuous drift on whichever chapter is actually active -- independent of the user's own swipe,
  // the "layered scenery with... movement" the brief asks for beyond pure scroll-parallax. Paused under
  // Reduce Motion and when this chapter is not the visible one.
  const drift = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!active || reduced) { drift.stopAnimation(); return; }
    drift.setValue(0);
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(drift, { toValue: 1, duration: 7000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(drift, { toValue: 0, duration: 7000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [active, reduced, drift]);
  const driftY = drift.interpolate({ inputRange: [0, 1], outputRange: [0, -4] });

  const groundY = h * 0.78;
  const [petting, setPetting] = useState(false);
  const dovePose: DovePose = petting ? 'curious' : index === 0 ? 'flutter' : index === 3 && active ? 'celebrate' : 'idle';
  const doveSpot = DOVE_SPOT[index];
  const petDove = () => {
    if (reduced) return;
    haptic('tap');
    setPetting(true);
    setTimeout(() => setPetting(false), 900);
  };

  return (
    <View style={{ width: w, height: h, backgroundColor: p.ground, overflow: 'hidden' }}>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <Defs>
          <LinearGradient id={`chSky${index}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={p.skyTop} />
            <Stop offset="0.55" stopColor={p.skyMid} />
            <Stop offset="1" stopColor={p.skyBottom} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={w} height={h} fill={`url(#chSky${index})`} />
        <Circle cx={index === 1 ? w * 0.22 : w * 0.78} cy={h * (index === 3 ? 0.16 : 0.2)} r={index === 3 ? 20 : 30} fill={p.sunMoon} opacity={0.95} />
        <Circle cx={index === 1 ? w * 0.22 : w * 0.78} cy={h * (index === 3 ? 0.16 : 0.2)} r={index === 3 ? 36 : 52} fill={p.sunMoonGlow} />
        {index === 3 && Array.from({ length: 16 }, (_, i) => (
          <Circle key={i} cx={(i * 53 + 14) % w} cy={(i * 29 + 10) % (h * 0.4)} r={1.3} fill={p.star} opacity={0.85} />
        ))}
      </Svg>

      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: reduced ? 0 : farX }] }]}>
        <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
          {index === 1 ? (
            <Path d={`M0 ${groundY - 10} Q${w * 0.5} ${groundY - 70} ${w} ${groundY - 20} V${h} H0 Z`} fill={p.hillFar} opacity={0.85} />
          ) : (
            <Path d={`M0 ${h * 0.56} Q${w * 0.3} ${h * 0.42} ${w * 0.6} ${h * 0.5} T${w} ${h * 0.46} V${h} H0 Z`} fill={p.hillFar} opacity={0.85} />
          )}
          {index === 1 && (
            // a small distant walled-city silhouette, toward which the road leads
            <Path d={`M${w * 0.58} ${groundY - 34} h8 v-16 h6 v16 h10 v-24 h6 v24 h8 v-12 h6 v12 h6 v34 h-50 Z`} fill={p.hillFar} opacity={0.95} />
          )}
          {index === 3 && (
            // the Gethsemane gate: a simple stone arch silhouette with two olive-dark trees
            <>
              <Path d={`M${w * 0.5 - 40} ${groundY + 30} Q${w * 0.5} ${h * 0.46} ${w * 0.5 + 40} ${groundY + 30}`} stroke={p.hillNear} strokeWidth={10} fill="none" />
              <Path d={`M${w * 0.18} ${groundY + 10} v-30 M${w * 0.18} ${groundY - 22} l-9 -12 M${w * 0.18} ${groundY - 24} l9 -11`} stroke={p.hillNear} strokeWidth={4} strokeLinecap="round" />
              <Path d={`M${w * 0.84} ${groundY + 10} v-34 M${w * 0.84} ${groundY - 26} l-9 -12 M${w * 0.84} ${groundY - 28} l9 -11`} stroke={p.hillNear} strokeWidth={4} strokeLinecap="round" />
            </>
          )}
        </Svg>
      </Animated.View>

      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: reduced ? 0 : nearX }, { translateY: reduced ? 0 : driftY }] }]}>
        <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
          <Path d={`M0 ${groundY} Q${w * 0.3} ${groundY - 16} ${w * 0.62} ${groundY - 4} T${w} ${groundY - 10} V${h} H0 Z`} fill={p.hillNear} />
          {index === 1 && (
            // the winding road itself, leading toward the distant city
            <Path d={`M${w * 0.1} ${h} Q${w * 0.3} ${groundY + 10} ${w * 0.5} ${groundY - 6} T${w * 0.74} ${groundY - 30}`} stroke={p.accent} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.6} />
          )}
          {index === 2 && (
            // the opened Word: a simple glowing scroll/book shape, floating center, with soft light rays
            <>
              {[0, 1, 2, 3, 4].map((i) => (
                <Path key={i} d={`M${w * 0.5} ${h * 0.42} L${w * 0.5 + Math.cos((i * 36 - 90) * Math.PI / 180) * 70} ${h * 0.42 + Math.sin((i * 36 - 90) * Math.PI / 180) * 70}`} stroke={p.accentGlow} strokeWidth={3} strokeLinecap="round" />
              ))}
              <Path d={`M${w * 0.5 - 34} ${h * 0.4} q34 -14 68 0 l0 40 q-34 -12 -68 0 Z`} fill={p.accent} opacity={0.92} />
              <Path d={`M${w * 0.5 - 24} ${h * 0.44} h48 M${w * 0.5 - 24} ${h * 0.48} h36`} stroke={p.ground} strokeWidth={2} strokeLinecap="round" opacity={0.5} />
            </>
          )}
        </Svg>
      </Animated.View>

      <Dove palette={petting ? { ...p, dove: p.accent } : p} pose={dovePose} x={doveSpot.x(w)} y={doveSpot.y(h)} scale={doveSpot.scale} reduced={reduced} />

      <Pressable onPress={petDove} accessibilityRole="button" accessibilityLabel="The dove" hitSlop={16} style={{ position: 'absolute', left: doveSpot.x(w) - 24, top: doveSpot.y(h) - 24, width: 48, height: 48 }} />

      <DiscoveryMote index={index} w={w} h={h} reduced={reduced} />
    </View>
  );
}

const DOVE_SPOT: { x: (w: number) => number; y: (h: number) => number; scale: number }[] = [
  { x: (w) => w * 0.68, y: (h) => h * 0.3, scale: 0.9 },
  { x: (w) => w * 0.42, y: (h) => h * 0.56, scale: 0.85 },
  { x: (w) => w * 0.5 + 44, y: (h) => h * 0.42 - 6, scale: 0.8 },
  { x: (w) => w * 0.5, y: (h) => h * 0.58, scale: 1 },
];

/** One small tappable "interactive object and discovery" per chapter (brief §1) -- entirely optional, never
 *  required to progress. Tapping it plays a one-shot sparkle and a light haptic; it carries no state that
 *  survives past this screen, and nothing about Skip/Back/Continue/completion depends on it. */
function DiscoveryMote({ index, w, h, reduced }: { index: number; w: number; h: number; reduced: boolean }) {
  const spot = { x: w * (index % 2 === 0 ? 0.2 : 0.78), y: h * 0.66 };
  const pulse = useRef(new Animated.Value(0)).current;
  const [found, setFound] = useState(false);
  const onTap = () => {
    haptic('tap');
    setFound(true);
    if (reduced) return;
    pulse.setValue(0);
    Animated.timing(pulse, { toValue: 1, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  };
  return (
    <Pressable onPress={onTap} accessibilityRole="button" accessibilityLabel="A small discovery" hitSlop={14} style={{ position: 'absolute', left: spot.x - 18, top: spot.y - 18, width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', width: 36, height: 36, borderRadius: radius.pill, backgroundColor: CHAPTER_PALETTES[index].accentGlow, opacity: pulse.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 0.8, 0] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 2.2] }) }] }} />
      <View style={{ width: 7, height: 7, borderRadius: radius.pill, backgroundColor: found ? CHAPTER_PALETTES[index].accent : CHAPTER_PALETTES[index].star, opacity: 0.9 }} />
    </Pressable>
  );
}
