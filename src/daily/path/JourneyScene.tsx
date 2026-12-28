import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Dove, type DovePose } from '../../pin/garden/Dove';
import { JOURNEY_STEPS, type JourneyStep } from '../journey';
import { pathPalette } from './palette';
import type { RitualPhase } from './types';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** A small set of hand-drawn glyphs, one per real journey step, used instead of the app's generic icon set
 *  so each waypoint on the path reads as its own illustrated place (a scroll, a lit screen, an open book, a
 *  candle flame, a quiet heart) rather than a UI icon sitting on a landscape. */
function WaypointGlyph({ step, color, size }: { step: JourneyStep; color: string; size: number }) {
  const s = size;
  switch (step) {
    case 'scripture':
      return <Path d={`M${-s * 0.4} ${-s * 0.3} h${s * 0.8} v${s * 0.6} h${-s * 0.8} Z M${-s * 0.28} ${-s * 0.12} h${s * 0.56} M${-s * 0.28} ${s * 0.04} h${s * 0.4}`} stroke={color} strokeWidth={s * 0.1} strokeLinecap="round" fill="none" />;
    case 'watch':
      return <Path d={`M${-s * 0.22} ${-s * 0.32} L${s * 0.34} 0 L${-s * 0.22} ${s * 0.32} Z`} fill={color} />;
    case 'teaching':
      return <Path d={`M0 ${-s * 0.34} C${s * 0.3} ${-s * 0.1} ${s * 0.22} ${s * 0.22} 0 ${s * 0.34} C${-s * 0.22} ${s * 0.22} ${-s * 0.3} ${-s * 0.1} 0 ${-s * 0.34} Z`} fill={color} />;
    case 'prayer':
      return <Path d={`M0 ${-s * 0.36} C${s * 0.22} ${-s * 0.1} ${s * 0.14} ${s * 0.16} 0 ${s * 0.3} C${-s * 0.14} ${s * 0.16} ${-s * 0.22} ${-s * 0.1} 0 ${-s * 0.36} Z`} fill={color} opacity={0.9} />;
    case 'reflect':
      return <Path d={`M0 ${s * 0.3} C${-s * 0.32} ${s * 0.02} ${-s * 0.26} ${-s * 0.3} 0 ${-s * 0.12} C${s * 0.26} ${-s * 0.3} ${s * 0.32} ${s * 0.02} 0 ${s * 0.3} Z`} fill={color} />;
  }
}

/**
 * The flagship Daily Faith illustrated world — a winding path through a storybook landscape, the recurring
 * dove companion walking it alongside the user, five waypoints standing in for the five real steps of
 * today's journey (`JOURNEY_STEPS`). `doneCount`/`steps` are the ONLY things that light a waypoint or move
 * the dove forward — this is a reskin of real state (see DailyFaithScreen.tsx), never a decorative overlay
 * with its own fake progress. `phase` is the real time of day, already computed from the device clock.
 *
 * Tapping a waypoint still just calls the screen's own `setStep` (via `onSelectStep`) — the step rail this
 * replaces was purely navigational, and stays purely navigational; nothing about what each step teaches or
 * how completion is recorded changes here.
 */
export function JourneyPath({
  phase, steps, activeStep, onSelectStep, allDone, reduced, width, height, labels,
}: { phase: RitualPhase; steps: Record<string, boolean>; activeStep: JourneyStep; onSelectStep: (s: JourneyStep) => void; allDone: boolean; reduced: boolean; width: number; height: number; labels: Record<JourneyStep, string> }) {
  const palette = pathPalette(phase);
  const w = Math.max(width, 1), h = Math.max(height, 1);
  const groundY = h * 0.72;
  const activeIdx = JOURNEY_STEPS.indexOf(activeStep);
  const doneCount = JOURNEY_STEPS.filter((s) => steps[s]).length;

  const points = JOURNEY_STEPS.map((_, i) => ({
    x: w * 0.1 + i * ((w * 0.8) / (JOURNEY_STEPS.length - 1)),
    y: groundY + (i % 2 === 0 ? 0 : -16),
  }));
  const pathD = points.reduce((d, pt, i) => (i === 0 ? `M${pt.x} ${pt.y}` : `${d} Q${(points[i - 1].x + pt.x) / 2} ${pt.y + (i % 2 === 0 ? 14 : -14)} ${pt.x} ${pt.y}`), '');

  const doveX = useRef(new Animated.Value(points[activeIdx].x)).current;
  const doveY = useRef(new Animated.Value(points[activeIdx].y - 22)).current;
  useEffect(() => {
    const target = points[activeIdx];
    if (reduced) { doveX.setValue(target.x); doveY.setValue(target.y - 22); return; }
    Animated.parallel([
      Animated.timing(doveX, { toValue: target.x, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.timing(doveY, { toValue: target.y - 22, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIdx, reduced]);

  let pose: DovePose = 'idle';
  if (allDone) pose = 'celebrate';
  else if (steps[activeStep]) pose = 'carry';
  else if (doneCount > 0) pose = 'flutter';

  return (
    <View style={{ width: w, height: h }}>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <Defs>
          <LinearGradient id="pathSky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={palette.skyTop} />
            <Stop offset="1" stopColor={palette.skyBottom} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={w} height={h} rx={18} fill="url(#pathSky)" />
        <Circle cx={w * 0.84} cy={h * 0.2} r={16} fill={palette.sunMoon} opacity={0.95} />
        <Circle cx={w * 0.84} cy={h * 0.2} r={28} fill={palette.sunMoonGlow} />
        {(phase === 'evening' || phase === 'night') && Array.from({ length: 10 }, (_, i) => (
          <Circle key={i} cx={(i * 53 + 14) % w} cy={(i * 23 + 8) % (h * 0.35)} r={1.2} fill={palette.star} opacity={0.85} />
        ))}
        <Path d={`M0 ${h * 0.56} Q${w * 0.22} ${h * 0.42} ${w * 0.5} ${h * 0.5} T${w} ${h * 0.46} V${h} H0 Z`} fill={palette.hillFar} opacity={0.9} />
        <Path d={`M0 ${h * 0.68} Q${w * 0.3} ${h * 0.56} ${w * 0.62} ${h * 0.64} T${w} ${h * 0.6} V${h} H0 Z`} fill={palette.hillNear} />
        {[0.08, 0.94].map((fx, i) => (
          <Path key={i} d={`M${w * fx} ${groundY + 6} v-28 M${w * fx} ${groundY - 20} l-7 -10 M${w * fx} ${groundY - 22} l7 -9`} stroke={palette.tree} strokeWidth={3} strokeLinecap="round" />
        ))}
        <Path d={pathD} stroke={palette.pathEdge} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.55} />
        <Path d={pathD} stroke={palette.path} strokeWidth={5} fill="none" strokeLinecap="round" />

        {points.map((pt, i) => {
          const s = JOURNEY_STEPS[i];
          const done = !!steps[s];
          const on = s === activeStep;
          const glow = done ? 1 : 0;
          return (
            <React.Fragment key={s}>
              {s === 'prayer' && <AnimatedCircle cx={pt.x} cy={pt.y - 20} r={done ? 9 : 6} fill={palette.lanternGlow} opacity={glow ? 0.9 : 0.25} />}
              <Circle cx={pt.x} cy={pt.y} r={on ? 17 : 14} fill={done ? palette.waypointDone : palette.waypointPending} opacity={done || on ? 1 : 0.75} />
              {on && <Circle cx={pt.x} cy={pt.y} r={22} fill="none" stroke={palette.waypointRing} strokeWidth={3} />}
            </React.Fragment>
          );
        })}
      </Svg>
      <View style={StyleSheet.absoluteFill} accessibilityRole="tablist">
        {points.map((pt, i) => {
          const s = JOURNEY_STEPS[i];
          const done = !!steps[s];
          const on = s === activeStep;
          return (
            <Pressable
              key={s}
              onPress={() => onSelectStep(s)}
              accessibilityRole="tab"
              accessibilityLabel={done ? `${labels[s]}, done` : labels[s]}
              accessibilityState={{ selected: on }}
              hitSlop={10}
              style={[st.waypointHit, { left: pt.x - 22, top: pt.y - 22 }]}
            >
              <View pointerEvents="none" style={st.glyphWrap}>
                <Svg width={28} height={28} viewBox="-14 -14 28 28">
                  <WaypointGlyph step={s} color={done ? palette.sunMoon : palette.pathEdge} size={20} />
                </Svg>
              </View>
            </Pressable>
          );
        })}
      </View>
      <Dove palette={palette} pose={pose} x={doveX} y={doveY} reduced={reduced} />
    </View>
  );
}

const st = StyleSheet.create({
  waypointHit: { position: 'absolute', width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  glyphWrap: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
});
