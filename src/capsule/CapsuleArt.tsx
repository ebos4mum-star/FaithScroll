import React, { useEffect, useMemo, useRef } from 'react';
import { AppState, Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme';
import { useReducedMotion } from '../ui/motion';

/**
 * Four distinctive envelope accent colors reused from the app's existing highlight-hue vocabulary
 * (`src/scripture/readerState.ts` HUES / BibleScreen's HUE_DOT) rather than inventing a second color
 * system -- a capsule's hue is picked deterministically from its id, so the same capsule always renders
 * the same color.
 */
const CAPSULE_HUES = ['gold', 'olive', 'rose', 'sky'] as const;
export type CapsuleHue = (typeof CAPSULE_HUES)[number];
const HUE_COLOR: Record<CapsuleHue, string> = { gold: '#C7A65E', olive: '#7C8F4E', rose: '#C97878', sky: '#6496C8' };
export function hueForCapsule(uid: string): CapsuleHue {
  let h = 0;
  for (let i = 0; i < uid.length; i++) h = (h * 31 + uid.charCodeAt(i)) >>> 0;
  return CAPSULE_HUES[h % CAPSULE_HUES.length];
}
export function capsuleAccent(uid: string): string { return HUE_COLOR[hueForCapsule(uid)]; }

/** True while the app is in the foreground -- ambient loops (the starfield, the floating envelope) stop
 *  spending battery in the background, per the brief's "pause ambient animations... when the app enters
 *  the background" requirement. */
function useAppIsActive(): boolean {
  const ref = useRef(AppState.currentState === 'active');
  const [, bump] = React.useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { ref.current = s === 'active'; bump(); });
    return () => sub.remove();
  }, []);
  return ref.current;
}

/** A handful of slowly-twinkling stars -- purely decorative, symbolic of the passage of time (brief 2E).
 *  Paused under Reduce Motion, when the screen isn't visible, and while the app is backgrounded. */
export function Starfield({ active = true, count = 14, style }: { active?: boolean; count?: number; style?: React.ComponentProps<typeof View>['style'] }) {
  const reduced = useReducedMotion();
  const appActive = useAppIsActive();
  const running = active && appActive && !reduced;
  const stars = useMemo(() => Array.from({ length: count }, (_, i) => ({
    x: (i * 37 + 11) % 100, y: (i * 53 + 7) % 100, size: 1.4 + ((i * 17) % 3), delay: (i * 211) % 2600, dur: 2200 + ((i * 131) % 1800),
  })), [count]);
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }, style]} pointerEvents="none">
      {stars.map((st, i) => <Twinkle key={i} star={st} running={running} />)}
    </View>
  );
}
function Twinkle({ star, running }: { star: { x: number; y: number; size: number; delay: number; dur: number }; running: boolean }) {
  const v = useRef(new Animated.Value(0.25)).current;
  useEffect(() => {
    if (!running) { v.stopAnimation(); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 0.95, duration: star.dur, delay: star.delay, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0.25, duration: star.dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [running, v, star.delay, star.dur]);
  return (
    <Animated.View style={{
      position: 'absolute', left: `${star.x}%`, top: `${star.y}%`, width: star.size * 2, height: star.size * 2,
      borderRadius: star.size, backgroundColor: colors.gold, opacity: running ? v : 0.4,
    }} />
  );
}

/** A layered, three-dimensional envelope built from a handful of SVG shapes (back panel, triangular flap,
 *  optional wax seal) rather than a flat icon -- the shared visual identity for the Time Capsule landing,
 *  collection rows and both the sealing/opening sequences. `drawFlap=false` omits the body's own static
 *  flap/seal (used by the sealing/opening sequences, which layer their own independently-animated flap and
 *  seal on top via `FlapArt`/`SealDot` below, so the two are never drawn twice). */
export function EnvelopeFace({ accent, size = 120, showSeal = true, drawFlap = true }: { accent: string; size?: number; showSeal?: boolean; drawFlap?: boolean }) {
  const w = size, h = size * 0.68;
  return (
    <Svg width={w} height={h} viewBox="0 0 120 82">
      <Defs>
        <LinearGradient id="envBody" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={colors.surfaceHi} stopOpacity={1} />
          <Stop offset="1" stopColor={colors.surface} stopOpacity={1} />
        </LinearGradient>
        <LinearGradient id="envFlap" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={accent} stopOpacity={0.9} />
          <Stop offset="1" stopColor={accent} stopOpacity={0.65} />
        </LinearGradient>
      </Defs>
      <Rect x={2} y={10} width={116} height={70} rx={6} fill="url(#envBody)" stroke={colors.line} strokeWidth={1} />
      <Path d="M4 12 L60 52 L116 12" stroke={colors.line} strokeWidth={1} fill="none" opacity={0.5} />
      {drawFlap && <Polygon points="2,10 60,46 118,10 118,16 60,54 2,16" fill="url(#envFlap)" />}
      {showSeal && <Circle cx={60} cy={46} r={11} fill={accent} stroke={colors.surface} strokeWidth={2} />}
      {showSeal && <Path d="M55 46 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0" fill="none" stroke={colors.surface} strokeWidth={1} opacity={0.7} />}
    </Svg>
  );
}

/** The envelope's flap, drawn on its own so the sealing/opening sequences can animate it independently of
 *  the body (`EnvelopeFace` with `drawFlap={false}`) via a `rotateX`+`perspective` transform on the caller's
 *  wrapping `Animated.View`, simulating a hinge at the flap's top edge without React Native's lack of a real
 *  CSS-style transform-origin. */
export function FlapArt({ accent, size = 140 }: { accent: string; size?: number }) {
  const w = size, scale = size / 120;
  return (
    <Svg width={w} height={46 * scale} viewBox="0 0 120 46">
      <Defs>
        <LinearGradient id="flapOnly" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={accent} stopOpacity={0.95} />
          <Stop offset="1" stopColor={accent} stopOpacity={0.7} />
        </LinearGradient>
      </Defs>
      <Polygon points="2,2 60,40 118,2 118,8 60,48 2,8" fill="url(#flapOnly)" stroke={colors.line} strokeWidth={1} />
    </Svg>
  );
}

/** A soft radial glow burst, used for the seal's illumination (brief 2F) and the time-travel flash (2C
 *  stage 7). Driven by an Animated opacity value the caller already owns. */
export function GlowBurst({ opacity, size = 180, color = colors.gold }: { opacity: Animated.Value | Animated.AnimatedInterpolation<number>; size?: number; color?: string }) {
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', width: size, height: size, borderRadius: size / 2, opacity, left: -size / 2 + 60, top: -size / 2 + 41 }}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={0.55} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#glow)" />
      </Svg>
    </Animated.View>
  );
}
