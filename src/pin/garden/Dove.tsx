import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, { Ellipse, Path, Circle } from 'react-native-svg';
import type { GardenPalette } from './palette';

/**
 * The dove's "personality" is a small flipbook of hand-built SVG poses, crossfaded and transformed by the
 * parent (position/scale/rotation), rather than a bone-rig or morph animation — this is a deliberate,
 * documented trade-off: react-native-reanimated/Skia aren't installed, and the brief asks to reuse the
 * app's existing animation infrastructure (src/ui/motion.tsx's plain `Animated` + `useReducedMotion`), not
 * add a new animation engine. Every pose below still reacts to real state (digit count, auth result).
 */
export type DovePose = 'idle' | 'curious' | 'flutter' | 'carry' | 'celebrate' | 'sleep' | 'tilt';

/** The dove is FaithScroll's one recurring companion character ("You never walk alone"), meant to reappear
 *  across unrelated chapters/worlds (the PIN storybook, Daily Faith's journey path, and onward) — each with
 *  its own illustrated environment and its own palette shape. Typing this as a `Pick` of just the four colors
 *  the dove's own body actually uses (not the full `GardenPalette`, which also carries PIN-world-specific
 *  colors like `gateDoor`/`flower` that make no sense in another chapter's world) is what makes that reuse
 *  honest: any other chapter's palette object can pass itself here directly, with no PIN-shaped filler. */
export type DovePalette = Pick<GardenPalette, 'dove' | 'doveWing' | 'doveBeak' | 'key'>;

function Body({ p, wingUp, eyesClosed, headTilt, holdingKey, sparkle }: { p: DovePalette; wingUp: boolean; eyesClosed: boolean; headTilt: number; holdingKey: boolean; sparkle: boolean }) {
  return (
    <Svg width={64} height={56} viewBox="0 0 64 56">
      {sparkle && [0, 1, 2].map((i) => (
        <Circle key={i} cx={10 + i * 22} cy={6 + (i % 2) * 6} r={2} fill={p.key} opacity={0.9} />
      ))}
      <Ellipse cx="34" cy="34" rx="16" ry="12" fill={p.dove} />
      <Path d={wingUp ? 'M22 30 Q10 18 14 34 Q22 36 26 32 Z' : 'M22 34 Q8 36 12 44 Q22 42 26 36 Z'} fill={p.doveWing} />
      <Ellipse cx="34" cy="34" rx="16" ry="12" fill={p.dove} opacity={0.001} />
      <Ellipse cx="18" cy={22 + headTilt} rx="9" ry="8" fill={p.dove} />
      <Path d={`M9 ${22 + headTilt} L2 ${20 + headTilt} L9 ${18 + headTilt} Z`} fill={p.doveBeak} />
      {!eyesClosed ? <Circle cx="19" cy={20 + headTilt} r="1.6" fill="#2A2A2A" /> : <Path d={`M16 ${20 + headTilt} Q19 ${22 + headTilt} 22 ${20 + headTilt}`} stroke="#2A2A2A" strokeWidth={1.2} fill="none" />}
      {holdingKey && <>
        <Path d="M2 34 L-2 34" stroke={p.key} strokeWidth={2} />
        <Circle cx="-4" cy="34" r="4" fill="none" stroke={p.key} strokeWidth={2} />
        <Path d="M0 34 L8 34" stroke={p.key} strokeWidth={2} />
      </>}
    </Svg>
  );
}

type AnimNum = number | Animated.Value | ReturnType<typeof Animated.add> | ReturnType<typeof Animated.multiply>;

export function Dove({
  palette, pose, x, y, scale = 1, reduced = false,
}: { palette: DovePalette; pose: DovePose; x: AnimNum; y: AnimNum; scale?: AnimNum; reduced?: boolean }) {
  const blink = useRef(new Animated.Value(0)).current;
  const flutter = useRef(new Animated.Value(0)).current;
  const breathe = useRef(new Animated.Value(0)).current;
  const [eyesClosed, setEyesClosed] = React.useState(false);
  const [wingUp, setWingUp] = React.useState(false);

  useEffect(() => {
    if (reduced) return;
    let alive = true;
    const blinkLoop = () => {
      if (!alive) return;
      Animated.sequence([
        Animated.delay(1800 + Math.random() * 2200),
        Animated.timing(blink, { toValue: 1, duration: 70, useNativeDriver: false }),
        Animated.timing(blink, { toValue: 0, duration: 90, useNativeDriver: false }),
      ]).start(() => blinkLoop());
    };
    const sub = blink.addListener(({ value }) => setEyesClosed(value > 0.5));
    blinkLoop();
    return () => { alive = false; blink.removeListener(sub); };
  }, [blink, reduced]);

  useEffect(() => {
    const active = pose === 'flutter' || pose === 'celebrate';
    if (reduced || !active) { setWingUp(false); return; }
    let alive = true;
    const loop = () => {
      if (!alive) return;
      Animated.sequence([
        Animated.timing(flutter, { toValue: 1, duration: 140, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
        Animated.timing(flutter, { toValue: 0, duration: 140, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
      ]).start(() => loop());
    };
    const sub = flutter.addListener(({ value }) => setWingUp(value > 0.5));
    loop();
    return () => { alive = false; flutter.removeListener(sub); };
  }, [flutter, pose, reduced]);

  useEffect(() => {
    if (reduced) return;
    // useNativeDriver: false here (not true) is required, not just a style choice: this value's scale shares
    // one Animated.View's `transform` array with `translateX`/`translateY` below, which are derived from the
    // scene's `progress` value — and that value must stay JS-driven because it ALSO feeds interpolated SVG
    // props elsewhere (Scene.tsx), which the native driver cannot animate at all. Mixing a native-driven and
    // a JS-driven value in one View's transform throws "Attempting to run JS driven animation on animated
    // node that has been moved to 'native'" at runtime (caught in simulator testing) — every value feeding
    // this transform must agree on the same driver.
    const a = Animated.loop(Animated.sequence([
      Animated.timing(breathe, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
      Animated.timing(breathe, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
    ]));
    a.start();
    return () => a.stop();
  }, [breathe, reduced]);

  const breatheScale = reduced ? 1 : breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.03] });
  const headTilt = pose === 'tilt' ? 4 : pose === 'curious' ? -3 : 0;

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', transform: [{ translateX: x }, { translateY: y }, { scale: Animated.multiply(scale, breatheScale) }] }}
    >
      <Body p={palette} wingUp={pose === 'sleep' ? false : wingUp} eyesClosed={pose === 'sleep' || eyesClosed} headTilt={headTilt} holdingKey={pose === 'carry'} sparkle={pose === 'celebrate'} />
    </Animated.View>
  );
}
