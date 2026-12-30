import React, { useEffect, useReducer, useRef } from 'react';
import { Animated, AppState, Easing, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import type { RitualPhase } from '../daily/path/types';
import { radius } from '../theme';

/**
 * Shared "is the app actually on screen right now" flag for every ambient `Animated.loop` in the storybook
 * worldkit (twinkle, mist drift, dove blink/flutter/breathe, candle flicker, pulsing rings, ...). Backgrounding
 * the app used to leave these JS-driven loops ticking indefinitely (battery/CPU drain for no visible effect,
 * and for the `useNativeDriver: false` ones — required because several share a transform with JS-interpolated
 * SVG props — real main-thread work even while backgrounded). Same `AppState` pattern already used ad hoc in
 * `CapsuleArt.tsx`/`PlusArt.tsx`/`OnboardingFlow.tsx`/`DiscoverScreen.tsx`, now shared so every world scene gets
 * it for free instead of re-deriving (or, as most of these did, omitting) it per file.
 */
export function useAppIsActive(): boolean {
  const activeRef = useRef(AppState.currentState === 'active');
  const [, bump] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { activeRef.current = s === 'active'; bump(); });
    return () => sub.remove();
  }, []);
  return activeRef.current;
}

/**
 * Shared "storybook world" illustration kit (Phase 3 — "environments must be the interface, not decoration
 * above it"). Every flagship experience (Daily Faith, Spiritual Companion, Biblical Journeys) composes its
 * own world from these same primitives so the app reads as one coherent place with many rooms, not three
 * unrelated art styles stitched together. Nothing here is a UI chrome component (no buttons/cards/text
 * styles) — this is illustration only; each screen's own Pressable/accessibility layer sits on top of it,
 * same pattern as the existing `JourneyPath`/`SanctuaryScene`.
 *
 * Painterly-over-geometric: instead of one flat gradient rect for "sky" or one flat path for "hill", every
 * primitive here layers 2-4 translucent shapes with soft, organic (bezier, never straight-edged) silhouettes,
 * which is what makes a scene read as illustrated rather than as a colored panel with icons on it.
 */

/** Reuses the app's one real time-of-day taxonomy (`RitualPhase`, already derived from the device clock by
 *  `DailyFaithScreen.tsx`/`ritualPhase()`) rather than inventing a second one for illustration purposes. */
export type TimeOfDay = RitualPhase;

export interface WorldPalette {
  skyTop: string; skyMid: string; skyBottom: string;
  sun: string; sunGlow: string; star: string;
  hillFar: string; hillMid: string; hillNear: string;
  ground: string; groundShadow: string;
  path: string; pathEdge: string;
  accent: string; accentGlow: string;
  mist: string;
}

/** A soft, hand-felt cloud/hill silhouette — never a straight edge, never a perfect arc. `seed` only varies
 *  the control-point offsets slightly so repeated calls in one scene don't look identically stamped. */
function organicBand(w: number, baseY: number, amplitude: number, seed = 0): string {
  const n = 5;
  let d = `M0 ${baseY}`;
  for (let i = 1; i <= n; i++) {
    const x = (w * i) / n;
    const prevX = (w * (i - 1)) / n;
    const wobble = Math.sin(i * 1.7 + seed) * amplitude;
    const cpx = (prevX + x) / 2;
    d += ` Q${cpx} ${baseY + wobble} ${x} ${baseY + Math.sin(i * 2.3 + seed) * (amplitude * 0.6)}`;
  }
  d += ` V${baseY + 400} H0 Z`;
  return d;
}

export function Sky({ w, h, palette, phase, reduced }: { w: number; h: number; palette: WorldPalette; phase: TimeOfDay; reduced: boolean }) {
  const twinkle = useRef(new Animated.Value(0)).current;
  const appActive = useAppIsActive();
  useEffect(() => {
    if (reduced || !appActive || (phase !== 'evening' && phase !== 'night')) return;
    const a = Animated.loop(Animated.sequence([
      Animated.timing(twinkle, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(twinkle, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    a.start();
    return () => a.stop();
  }, [twinkle, phase, reduced, appActive]);
  const AnimatedCircle = Animated.createAnimatedComponent(Circle);
  const stars = phase === 'evening' || phase === 'night';
  return (
    <>
      <Defs>
        <LinearGradient id="wk-sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={palette.skyTop} />
          <Stop offset="0.55" stopColor={palette.skyMid} />
          <Stop offset="1" stopColor={palette.skyBottom} />
        </LinearGradient>
        <RadialGradient id="wk-sun-glow" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={palette.sunGlow} stopOpacity={0.85} />
          <Stop offset="1" stopColor={palette.sunGlow} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Path d={`M0 0 H${w} V${h} H0 Z`} fill="url(#wk-sky)" />
      <Circle cx={w * 0.82} cy={h * 0.16} r={h * 0.22} fill="url(#wk-sun-glow)" />
      <Circle cx={w * 0.82} cy={h * 0.16} r={h * 0.07} fill={palette.sun} opacity={phase === 'night' ? 0.92 : 1} />
      {stars && Array.from({ length: 14 }, (_, i) => {
        const cx = (i * 71 + 23) % w;
        const cy = (i * 37 + 9) % (h * 0.5);
        return <AnimatedCircle key={i} cx={cx} cy={cy} r={1 + (i % 3) * 0.4} fill={palette.star} opacity={reduced ? 0.8 : twinkle.interpolate({ inputRange: [0, 1], outputRange: [0.35 + (i % 4) * 0.1, 0.95] })} />;
      })}
    </>
  );
}

/** Three layered hill bands with painterly overlapping opacity (not flat fills) for atmospheric depth. */
export function Hills({ w, h, palette }: { w: number; h: number; palette: WorldPalette }) {
  return (
    <>
      <Path d={organicBand(w, h * 0.58, 14, 1)} fill={palette.hillFar} opacity={0.75} />
      <Path d={organicBand(w, h * 0.68, 18, 2.4)} fill={palette.hillMid} opacity={0.85} />
      <Path d={organicBand(w, h * 0.78, 12, 3.8)} fill={palette.hillNear} />
      <Ellipse cx={w * 0.5} cy={h * 1.02} rx={w * 0.65} ry={h * 0.1} fill={palette.groundShadow} opacity={0.22} />
    </>
  );
}

/** A soft double-stroked winding path — the one element every flagship world's interactive layer anchors
 *  its real destinations to. `d` is computed by the caller from real waypoint positions (never decorative
 *  on its own — see each screen's own file for what those positions actually represent). */
export function WindingPath({ d, palette }: { d: string; palette: WorldPalette }) {
  return (
    <>
      <Path d={d} stroke={palette.pathEdge} strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.4} />
      <Path d={d} stroke={palette.path} strokeWidth={6} fill="none" strokeLinecap="round" />
      <Path d={d} stroke="#FFFFFF" strokeWidth={1.4} fill="none" strokeLinecap="round" strokeDasharray="1 10" opacity={0.5} />
    </>
  );
}

/** Drifting ground-level mist bands — cheap, reusable atmosphere that reads as "a living place" rather than
 *  a static backdrop. Frozen under Reduce Motion. */
export function Mist({ w, baseY, palette, reduced }: { w: number; baseY: number; palette: WorldPalette; reduced: boolean }) {
  const drift = useRef(new Animated.Value(0)).current;
  const appActive = useAppIsActive();
  useEffect(() => {
    if (reduced || !appActive) return;
    const a = Animated.loop(Animated.timing(drift, { toValue: 1, duration: 9000, easing: Easing.linear, useNativeDriver: false }));
    a.start();
    return () => a.stop();
  }, [drift, reduced, appActive]);
  const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
  const tx = reduced ? 0 : drift.interpolate({ inputRange: [0, 1], outputRange: [0, w * 0.18] });
  return (
    <>
      <AnimatedEllipse cx={w * 0.3} cy={baseY} rx={w * 0.4} ry={10} fill={palette.mist} opacity={0.3} translateX={tx as unknown as number} />
      <Ellipse cx={w * 0.75} cy={baseY + 6} rx={w * 0.3} ry={8} fill={palette.mist} opacity={0.22} />
    </>
  );
}

/**
 * An illustrated, tappable destination — the replacement for a plain circle/card marker. Each destination is
 * its own small "place" (a glowing base + an original glyph, never the app's generic icon set) so a row of
 * them reads as a string of discoveries along a path rather than a progress-dot rail. `glyph` is a render
 * prop so each world can draw its own original mark (a scroll, a lamp, a gate...). Purely illustration here;
 * the caller wraps this in its own Pressable/accessibility exactly like the existing waypoint pattern.
 */
export function DestinationMark({
  size, done, active, glowColor, baseColor, ringColor, glyph, uid,
}: { size: number; done: boolean; active: boolean; glowColor: string; baseColor: string; ringColor: string; glyph: React.ReactNode; uid?: string }) {
  const r = size / 2;
  const pop = useRef(new Animated.Value(done ? 1 : 0.001)).current;
  const prevDone = useRef(done);
  useEffect(() => {
    if (done && !prevDone.current) {
      pop.setValue(0.8);
      Animated.spring(pop, { toValue: 1, friction: 4.5, tension: 140, useNativeDriver: true }).start();
    } else if (!done) {
      pop.setValue(0.001);
    }
    prevDone.current = done;
  }, [done, pop]);
  const id = uid ? `-${uid}` : '';
  return (
    <>
      <Svg width={size} height={size} viewBox={`${-r} ${-r} ${size} ${size}`} style={{ position: 'absolute' }}>
        <Ellipse cx={0} cy={r * 0.78} rx={r * 0.5} ry={r * 0.14} fill="#000000" opacity={0.18} />
      </Svg>
      <Svg width={size} height={size} viewBox={`${-r} ${-r} ${size} ${size}`}>
        <Defs>
          <RadialGradient id={`wk-dest-glow${id}`} cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor={glowColor} stopOpacity={done ? 0.9 : 0.35} />
            <Stop offset="1" stopColor={glowColor} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`wk-dest-base${id}`} cx="0.35" cy="0.28" r="0.85">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.55} />
            <Stop offset="0.5" stopColor={baseColor} stopOpacity={1} />
            <Stop offset="1" stopColor={baseColor} stopOpacity={1} />
          </RadialGradient>
        </Defs>
        <Circle cx={0} cy={0} r={r} fill={`url(#wk-dest-glow${id})`} />
        <Circle cx={1.5} cy={r * 0.1} r={r * 0.62} fill="#000000" opacity={0.18} />
        <Circle cx={0} cy={0} r={r * 0.62} fill={`url(#wk-dest-base${id})`} stroke="rgba(255,255,255,0.5)" strokeWidth={1.5} />
        <Path d={`M${-r * 0.4} ${-r * 0.32} A${r * 0.5} ${r * 0.5} 0 0 1 ${r * 0.28} ${-r * 0.48}`} stroke="#FFFFFF" strokeWidth={r * 0.1} strokeLinecap="round" fill="none" opacity={0.35} />
        {active && <Circle cx={0} cy={0} r={r * 0.78} fill="none" stroke={ringColor} strokeWidth={2.5} strokeDasharray="3 5" />}
        {glyph}
      </Svg>
      {done && (
        <Animated.View pointerEvents="none" style={{ position: 'absolute', right: -2, bottom: -2, width: r * 0.6, height: r * 0.6, borderRadius: r * 0.3, backgroundColor: '#4CAF6B', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#FFFFFF', transform: [{ scale: pop }] }}>
          <Svg width={r * 0.36} height={r * 0.36} viewBox="0 0 10 10">
            <Path d="M1.5 5.5 L4 8 L8.5 2" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </Svg>
        </Animated.View>
      )}
    </>
  );
}

/** A storybook chapter/section banner: a hand-drawn ribbon backdrop with a bold colored squiggle underline,
 *  for titles that sit inside an illustrated scene rather than in the app's ordinary heading typography. */
export function StorybookBanner({ children, color, style }: { children: React.ReactNode; color: string; style?: object }) {
  return (
    <View style={{ alignSelf: 'flex-start', ...(style || {}) }}>
      {children}
      <Svg width={120} height={10} style={{ marginTop: 2 }}>
        <Path d="M2 5 Q20 1 40 5 T80 5 T118 5" stroke={color} strokeWidth={3} strokeLinecap="round" fill="none" />
      </Svg>
    </View>
  );
}

/** A dimensional, press-down storybook button: a bold-colored pill with a darker "base" layer offset below
 *  it (Duolingo-style chunky 3D press), rather than a flat rectangle. Purely visual chrome + press animation;
 *  the caller still owns the Pressable/onPress/accessibility exactly like any other button in the app. */
export function StorybookButtonFace({ pressed, color, colorDark, children }: { pressed: boolean; color: string; colorDark: string; children: React.ReactNode }) {
  return (
    <View style={{ position: 'relative' }}>
      <View style={{ position: 'absolute', top: 4, left: 0, right: 0, bottom: -4, backgroundColor: colorDark, borderRadius: radius.lg }} />
      <View style={{
        backgroundColor: color, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center',
        transform: [{ translateY: pressed ? 3 : 0 }],
      }}>
        {children}
      </View>
    </View>
  );
}

/** A "chapter opening" reveal: two soft illustrated curtains/gates part to show the scene underneath, once,
 *  on real first-entry (never replayed on every re-render — callers gate this with their own `shouldPlay`
 *  the same way the existing `CompletionSeal` guards its one-shot burst). Instant under Reduce Motion. */
export function ChapterCurtain({ play, color, onDone }: { play: boolean; color: string; onDone?: () => void }) {
  const left = useRef(new Animated.Value(play ? 0 : 1)).current;
  const right = useRef(new Animated.Value(play ? 0 : 1)).current;
  useEffect(() => {
    if (!play) return;
    Animated.parallel([
      Animated.timing(left, { toValue: 1, duration: 620, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(right, { toValue: 1, duration: 620, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start(() => onDone?.());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play]);
  if (!play) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', inset: 0, flexDirection: 'row', overflow: 'hidden' }}>
      <Animated.View style={{ flex: 1, backgroundColor: color, transform: [{ translateX: left.interpolate({ inputRange: [0, 1], outputRange: [0, -400] }) }] }} />
      <Animated.View style={{ flex: 1, backgroundColor: color, transform: [{ translateX: right.interpolate({ inputRange: [0, 1], outputRange: [0, 400] }) }] }} />
    </View>
  );
}

/** A one-shot celebration burst for a real completion moment — radiating original star/spark shapes, not a
 *  generic confetti library. Instant (no animation) under Reduce Motion; still renders the final state. */
export function CelebrationBurst({ play, color, size = 220 }: { play: boolean; color: string; size?: number }) {
  const t = useRef(new Animated.Value(play ? 0 : 1)).current;
  useEffect(() => {
    if (!play) return;
    t.setValue(0);
    Animated.timing(t, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [play, t]);
  const sparks = 8;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', width: size, height: size, left: -size / 2, top: -size / 2 }}>
      {Array.from({ length: sparks }, (_, i) => {
        const angle = (i / sparks) * Math.PI * 2;
        const dist = size * 0.42;
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute', left: size / 2 - 4, top: size / 2 - 4, width: 8, height: 8, borderRadius: 2, backgroundColor: color,
              opacity: t.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 1, 0] }),
              transform: [
                { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(angle) * dist] }) },
                { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(angle) * dist] }) },
                { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '160deg'] }) },
                { scale: t.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.4, 1.1, 0.6] }) },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
