import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import type { GardenPalette } from './palette';
import { useAppIsActive } from '../../worldkit/scenery';

/**
 * The dove's "personality" is a small flipbook of hand-built SVG poses, crossfaded and transformed by the
 * parent (position/scale/rotation), rather than a bone-rig or morph animation — this is a deliberate,
 * documented trade-off: react-native-reanimated/Skia aren't installed, and the brief asks to reuse the
 * app's existing animation infrastructure (src/ui/motion.tsx's plain `Animated` + `useReducedMotion`), not
 * add a new animation engine. Every pose below still reacts to real state (digit count, auth result,
 * arrival at a real destination) — nothing here is idle decoration unconnected to what's actually happening.
 *
 * Poses beyond the original seven (idle/curious/flutter/carry/celebrate/sleep/tilt) give the dove an
 * actual repertoire of REACTIONS, each used by a caller in response to something real: `greet` (arriving
 * somewhere new), `think` (a reflective/prayer moment), `cheer` (louder celebration than `celebrate` —
 * a whole chapter/journey finished, not just one step), `nuzzle` (a quiet, settled moment), `point` (drawing
 * attention toward a specific destination).
 */
export type DovePose = 'idle' | 'curious' | 'flutter' | 'carry' | 'celebrate' | 'sleep' | 'tilt' | 'greet' | 'think' | 'cheer' | 'nuzzle' | 'point';

/** The dove is FaithScroll's one recurring companion character ("You never walk alone"), meant to reappear
 *  across unrelated chapters/worlds (the PIN storybook, Daily Faith's journey path, and onward) — each with
 *  its own illustrated environment and its own palette shape. Typing this as a `Pick` of just the four colors
 *  the dove's own body actually uses (not the full `GardenPalette`, which also carries PIN-world-specific
 *  colors like `gateDoor`/`flower` that make no sense in another chapter's world) is what makes that reuse
 *  honest: any other chapter's palette object can pass itself here directly, with no PIN-shaped filler. */
export type DovePalette = Pick<GardenPalette, 'dove' | 'doveWing' | 'doveBeak' | 'key'>;

interface PoseShape {
  headTilt: number; bodyLean: number; wingLift: number; tailSpread: number;
  browLift: number; eyesSoft: boolean; beakOpen: boolean; squashY: number;
}
const POSE: Record<DovePose, PoseShape> = {
  idle: { headTilt: 0, bodyLean: 0, wingLift: 0, tailSpread: 0, browLift: 0, eyesSoft: false, beakOpen: false, squashY: 1 },
  curious: { headTilt: -5, bodyLean: -2, wingLift: 0, tailSpread: 0, browLift: 2, eyesSoft: false, beakOpen: false, squashY: 1 },
  flutter: { headTilt: 0, bodyLean: 0, wingLift: 0.6, tailSpread: 0.3, browLift: 0, eyesSoft: false, beakOpen: false, squashY: 1 },
  carry: { headTilt: 1, bodyLean: 1, wingLift: 0.2, tailSpread: 0, browLift: 0, eyesSoft: false, beakOpen: false, squashY: 1 },
  celebrate: { headTilt: -2, bodyLean: 0, wingLift: 0.8, tailSpread: 0.6, browLift: 1, eyesSoft: false, beakOpen: true, squashY: 0.97 },
  sleep: { headTilt: 6, bodyLean: 2, wingLift: 0, tailSpread: 0, browLift: 0, eyesSoft: true, beakOpen: false, squashY: 1.04 },
  tilt: { headTilt: 5, bodyLean: 1, wingLift: 0, tailSpread: 0, browLift: 0, eyesSoft: false, beakOpen: false, squashY: 1 },
  greet: { headTilt: -4, bodyLean: -1, wingLift: 0.9, tailSpread: 0.2, browLift: 1, eyesSoft: false, beakOpen: false, squashY: 0.99 },
  think: { headTilt: -8, bodyLean: -2, wingLift: 0, tailSpread: 0, browLift: -1, eyesSoft: true, beakOpen: false, squashY: 1 },
  cheer: { headTilt: -3, bodyLean: 0, wingLift: 1, tailSpread: 0.8, browLift: 1, eyesSoft: false, beakOpen: true, squashY: 0.94 },
  nuzzle: { headTilt: 10, bodyLean: 3, wingLift: 0, tailSpread: 0, browLift: 0, eyesSoft: true, beakOpen: false, squashY: 1.03 },
  point: { headTilt: -6, bodyLean: -3, wingLift: 0.4, tailSpread: 0, browLift: 1, eyesSoft: false, beakOpen: false, squashY: 1 },
};

/**
 * Organic body silhouette (not an ellipse): a teardrop built from four cubic-bezier curves, softer and more
 * alive than the geometric primitives this app's first storybook pass leaned on. Wing and tail are each a
 * small fan of 2-3 overlapping feather shapes (not a single flat triangle) so the character reads as
 * feathered even at this small size. A short crest and a brow path are what carry most of the personality
 * between poses — the body shape itself barely changes.
 */
function Body({
  p, wingFlap, eyesClosed, headTilt, bodyLean, wingLift, tailSpread, browLift, eyesSoft, beakOpen, squashY, holdingKey, sparkle, uid,
}: {
  p: DovePalette; wingFlap: boolean; eyesClosed: boolean; headTilt: number; bodyLean: number; wingLift: number; tailSpread: number;
  browLift: number; eyesSoft: boolean; beakOpen: boolean; squashY: number; holdingKey: boolean; sparkle: boolean; uid: string;
}) {
  const flap = wingFlap ? 1 : 0;
  const wingY = 30 - wingLift * 6 - flap * 4;
  const hx = 20, hy = 20 + headTilt;
  const eyeDy = eyesSoft ? 0.8 : 0;
  const browY = hy - 5 - browLift;
  return (
    <Svg width={68} height={60} viewBox="0 0 68 60">
      <Defs>
        <LinearGradient id={`body-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={p.dove} stopOpacity={1} />
          <Stop offset="1" stopColor={p.doveWing} stopOpacity={0.55} />
        </LinearGradient>
        <RadialGradient id={`glow-${uid}`} cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={p.key} stopOpacity={0.9} />
          <Stop offset="1" stopColor={p.key} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {sparkle && [0, 1, 2, 3].map((i) => (
        <Path key={i} d={`M${6 + i * 16} ${4 + (i % 2) * 8} l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6 Z`} fill={p.key} opacity={0.85} />
      ))}
      <Ellipse cx={36} cy={44 + (1 - squashY) * 20} rx={17} ry={4.5} fill="#000" opacity={0.08} />
      <Path transform={`translate(0 ${(1 - squashY) * 6}) scale(1 ${squashY}) rotate(${bodyLean} 36 34)`} d="M20 34 C20 22 28 14 38 15 C50 16 56 26 54 36 C52 48 40 50 30 47 C23 45 20 40 20 34 Z" fill={`url(#body-${uid})`} />
      <Path
        d={`M26 ${wingY} C14 ${wingY - 14 - flap * 6} 8 ${wingY - 2} 10 ${wingY + 12 + flap * 2} C16 ${wingY + 15} 23 ${wingY + 10} 27 ${wingY + 4} Z`}
        fill={p.doveWing} opacity={0.95}
      />
      <Path
        d={`M27 ${wingY + 4} C19 ${wingY + 10 - flap * 3} 15 ${wingY + 16} 16 ${wingY + 24 + flap * 2} C21 ${wingY + 24} 26 ${wingY + 18} 29 ${wingY + 10} Z`}
        fill={p.dove} opacity={0.8}
      />
      {[0, 1, 2].map((i) => (
        <Path key={i} d={`M${48 + i * 3} ${40 + i * 2} q${8 + tailSpread * 6 + i * 2} ${2 + i * 3 - tailSpread * 4} ${7 + tailSpread * 8} ${10 + i * 4}`} stroke={p.doveWing} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.85} />
      ))}
      <Ellipse cx={hx} cy={hy} rx={10.5} ry={9.5} fill={p.dove} />
      <Path d={`M${hx - 4} ${hy - 10} q2 -5 5 -3 q-1 4 -3 5 Z`} fill={p.doveWing} opacity={0.9} />
      <Path d={`M${hx - 11} ${hy} L${hx - 18} ${hy - 2 + (beakOpen ? -2 : 0)} L${hx - 10} ${hy - 4} Z`} fill={p.doveBeak} />
      {beakOpen && <Path d={`M${hx - 11} ${hy} L${hx - 18} ${hy + 3} L${hx - 10} ${hy + 2} Z`} fill={p.doveBeak} opacity={0.85} />}
      <Path d={`M${hx - 7} ${browY} q3 -2.4 6 0`} stroke="#2A2A2A" strokeWidth={1.1} strokeLinecap="round" fill="none" opacity={0.55} />
      {!eyesClosed && !eyesSoft ? (
        <>
          <Circle cx={hx - 2} cy={hy - 1} r={2} fill="#2A2A2A" />
          <Circle cx={hx - 2.6} cy={hy - 1.6} r={0.6} fill="#FFFFFF" />
        </>
      ) : eyesSoft && !eyesClosed ? (
        <Path d={`M${hx - 4.4} ${hy - 1 + eyeDy} Q${hx - 2} ${hy + 0.6 + eyeDy} ${hx + 0.4} ${hy - 1 + eyeDy}`} stroke="#2A2A2A" strokeWidth={1.3} strokeLinecap="round" fill="none" />
      ) : (
        <Path d={`M${hx - 4.4} ${hy - 1} Q${hx - 2} ${hy + 1.4} ${hx + 0.4} ${hy - 1}`} stroke="#2A2A2A" strokeWidth={1.3} strokeLinecap="round" fill="none" />
      )}
      {holdingKey && <>
        <Path d="M4 36 L-1 36" stroke={p.key} strokeWidth={2} />
        <Circle cx="-4" cy="36" r="4.2" fill="none" stroke={p.key} strokeWidth={2} />
        <Path d="M2 36 L10 36" stroke={p.key} strokeWidth={2} />
      </>}
    </Svg>
  );
}

type AnimNum = number | Animated.Value | ReturnType<typeof Animated.add> | ReturnType<typeof Animated.multiply>;
let uidSeq = 0;

export function Dove({
  palette, pose, x, y, scale = 1, reduced = false,
}: { palette: DovePalette; pose: DovePose; x: AnimNum; y: AnimNum; scale?: AnimNum; reduced?: boolean }) {
  const blink = useRef(new Animated.Value(0)).current;
  const flutter = useRef(new Animated.Value(0)).current;
  const breathe = useRef(new Animated.Value(0)).current;
  const uid = useRef(String(uidSeq++)).current;
  const [eyesClosed, setEyesClosed] = React.useState(false);
  const [wingFlap, setWingFlap] = React.useState(false);
  // The dove is reused across nearly every storybook world (PIN garden, Time Capsule, For Your Heart, the
  // reading room, prayer, the sanctum, onboarding...), so unlike a one-off ambient loop, letting its blink/
  // flutter/breathe cycles keep recursing (these use their own `.start(callback)` chains, not `Animated.loop`,
  // so stopping them needs the same `alive` guard, gated on real app visibility too) is the single biggest
  // backgrounded-CPU leak in the whole worldkit: it is "always running" by construction.
  const appActive = useAppIsActive();

  useEffect(() => {
    if (reduced || !appActive) return;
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
  }, [blink, reduced, appActive]);

  useEffect(() => {
    const active = pose === 'flutter' || pose === 'celebrate' || pose === 'greet' || pose === 'cheer';
    if (reduced || !appActive || !active) { setWingFlap(false); return; }
    let alive = true;
    const speed = pose === 'cheer' ? 100 : 140;
    const loop = () => {
      if (!alive) return;
      Animated.sequence([
        Animated.timing(flutter, { toValue: 1, duration: speed, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
        Animated.timing(flutter, { toValue: 0, duration: speed, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
      ]).start(() => loop());
    };
    const sub = flutter.addListener(({ value }) => setWingFlap(value > 0.5));
    loop();
    return () => { alive = false; flutter.removeListener(sub); };
  }, [flutter, pose, reduced, appActive]);

  useEffect(() => {
    if (reduced || !appActive) return;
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
  }, [breathe, reduced, appActive]);

  const breatheScale = reduced ? 1 : breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.03] });
  const shape = POSE[pose];

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', transform: [{ translateX: x }, { translateY: y }, { scale: Animated.multiply(scale, breatheScale) }] }}
    >
      <Body
        p={palette} uid={uid}
        wingFlap={pose === 'sleep' ? false : wingFlap}
        eyesClosed={pose === 'sleep' || eyesClosed}
        headTilt={shape.headTilt} bodyLean={shape.bodyLean} wingLift={shape.wingLift} tailSpread={shape.tailSpread}
        browLift={shape.browLift} eyesSoft={shape.eyesSoft} beakOpen={shape.beakOpen} squashY={shape.squashY}
        holdingKey={pose === 'carry'} sparkle={pose === 'celebrate' || pose === 'cheer'}
      />
    </Animated.View>
  );
}
