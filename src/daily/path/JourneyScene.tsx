import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Ellipse, Path } from 'react-native-svg';
import { Dove, type DovePose } from '../../pin/garden/Dove';
import { Hills, Mist, Sky, WindingPath, DestinationMark, ChapterCurtain, CelebrationBurst, type WorldPalette } from '../../worldkit/scenery';
import { JOURNEY_STEPS, type JourneyStep } from '../journey';
import { pathPalette } from './palette';
import type { RitualPhase } from './types';

/** A small set of hand-drawn glyphs, one per real journey step, used instead of the app's generic icon set
 *  so each waypoint on the path reads as its own illustrated place (a scroll, a lit screen, an open book, a
 *  candle flame, a quiet heart) rather than a UI icon sitting on a landscape. */
/** Each destination's own signature color, consistent across every time-of-day palette — like a skill-path
 *  color key — so "the scripture place" and "the prayer place" stay recognizable regardless of the hour. */
export const STEP_TINT: Record<JourneyStep, string> = {
  scripture: '#C7A65E', watch: '#5E8F9E', teaching: '#8E6FA0', prayer: '#B5705A', reflect: '#5E8F64',
};

export function WaypointGlyph({ step, color, size }: { step: JourneyStep; color: string; size: number }) {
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

function toWorldPalette(p: ReturnType<typeof pathPalette>): WorldPalette {
  return {
    skyTop: p.skyTop, skyMid: p.skyBottom, skyBottom: p.skyBottom, sun: p.sunMoon, sunGlow: p.sunMoonGlow, star: p.star,
    hillFar: p.hillFar, hillMid: p.hillFar, hillNear: p.hillNear,
    ground: p.path, groundShadow: p.hillNear,
    path: p.path, pathEdge: p.pathEdge,
    accent: p.waypointDone, accentGlow: p.lanternGlow,
    mist: p.star,
  };
}

/** Dates whose chapter-opening reveal has already played this app session — a one-shot "the day's journey
 *  begins" moment, guarded exactly like `sealedDates` guards the completion seal in DailyFaithScreen.tsx:
 *  module-scope, resets on relaunch, never replays on re-render. */
const curtainPlayedDates = new Set<string>();

/**
 * The flagship Daily Faith illustrated world — now the dominant interface for "today's journey", not a
 * decorative strip above a conventional list: five real steps (`JOURNEY_STEPS`) are five distinct illustrated
 * destinations along a winding path, each its own small place (a scroll altar, a lit window, an open book, a
 * candle, a quiet pool) built from the shared `worldkit` illustration primitives every flagship world now
 * draws from. `doneCount`/`steps` are the ONLY things that light a destination or move the dove forward —
 * this is a reskin of real state (see DailyFaithScreen.tsx), never a decorative overlay with its own fake
 * progress. `phase` is the real time of day, already computed from the device clock.
 *
 * Tapping a destination still just calls the screen's own `setStep` (via `onSelectStep`) — the step rail
 * this replaces was purely navigational, and stays purely navigational; nothing about what each step teaches
 * or how completion is recorded changes here.
 */
export function JourneyPath({
  date, phase, steps, activeStep, onSelectStep, allDone, reduced, width, height, labels,
}: { date: string; phase: RitualPhase; steps: Record<string, boolean>; activeStep: JourneyStep; onSelectStep: (s: JourneyStep) => void; allDone: boolean; reduced: boolean; width: number; height: number; labels: Record<JourneyStep, string> }) {
  const raw = pathPalette(phase);
  const palette = toWorldPalette(raw);
  const w = Math.max(width, 1), h = Math.max(height, 1);
  const groundY = h * 0.66;
  const activeIdx = JOURNEY_STEPS.indexOf(activeStep);
  const doneCount = JOURNEY_STEPS.filter((s) => steps[s]).length;

  const points = useMemo(() => JOURNEY_STEPS.map((_, i) => ({
    x: w * 0.1 + i * ((w * 0.8) / (JOURNEY_STEPS.length - 1)),
    y: groundY + Math.sin(i * 1.9) * (h * 0.09),
  })), [w, groundY, h]);
  const pathD = points.reduce((d, pt, i) => (i === 0 ? `M${pt.x} ${pt.y}` : `${d} Q${(points[i - 1].x + pt.x) / 2} ${pt.y + (i % 2 === 0 ? 16 : -16)} ${pt.x} ${pt.y}`), '');

  const doveX = useRef(new Animated.Value(points[activeIdx].x)).current;
  const doveY = useRef(new Animated.Value(points[activeIdx].y - 26)).current;
  useEffect(() => {
    const target = points[activeIdx];
    if (reduced) { doveX.setValue(target.x); doveY.setValue(target.y - 26); return; }
    Animated.parallel([
      Animated.timing(doveX, { toValue: target.x, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.timing(doveY, { toValue: target.y - 26, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIdx, reduced]);

  let pose: DovePose = 'idle';
  if (allDone) pose = 'cheer';
  else if (steps[activeStep]) pose = 'carry';
  else if (activeStep === 'prayer' || activeStep === 'reflect') pose = 'think';
  else if (doneCount === 0) pose = 'greet';
  else pose = 'flutter';

  const shouldPlayCurtain = !reduced && doneCount === 0 && !allDone && !curtainPlayedDates.has(date);
  useEffect(() => { if (shouldPlayCurtain) curtainPlayedDates.add(date); }, [shouldPlayCurtain, date]);

  return (
    <View style={{ width: w, height: h }}>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <Sky w={w} h={h} palette={palette} phase={phase} reduced={reduced} />
        <Hills w={w} h={h} palette={palette} />
        <WindingPath d={pathD} palette={palette} />
      </Svg>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={StyleSheet.absoluteFill}>
        <Mist w={w} baseY={groundY + h * 0.12} palette={palette} reduced={reduced} />
      </Svg>

      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={StyleSheet.absoluteFill} pointerEvents="none">
        {points.map((pt, i) => (
          <Ellipse key={i} cx={pt.x} cy={pt.y + 16} rx={22} ry={7} fill={palette.groundShadow} opacity={0.18} />
        ))}
      </Svg>

      <View style={StyleSheet.absoluteFill} accessibilityRole="tablist">
        {points.map((pt, i) => {
          const s = JOURNEY_STEPS[i];
          const done = !!steps[s];
          const on = s === activeStep;
          const size = on ? 52 : 44;
          return (
            <Pressable
              key={s}
              onPress={() => onSelectStep(s)}
              accessibilityRole="tab"
              accessibilityLabel={done ? `${labels[s]}, done` : labels[s]}
              accessibilityState={{ selected: on }}
              hitSlop={10}
              style={[st.waypointHit, { left: pt.x - size / 2, top: pt.y - size / 2, width: size, height: size }]}
            >
              <DestinationMark
                size={size} done={done} active={on}
                glowColor={palette.accentGlow} baseColor={done ? STEP_TINT[s] : palette.pathEdge} ringColor={STEP_TINT[s]}
                glyph={<WaypointGlyph step={s} color={done ? '#FFFFFF' : raw.hillNear} size={size * 0.34} />}
              />
            </Pressable>
          );
        })}
      </View>

      <Dove palette={raw} pose={pose} x={doveX} y={doveY} reduced={reduced} />
      <View pointerEvents="none" style={{ position: 'absolute', left: points[activeIdx].x, top: points[activeIdx].y - 26 }}>
        <CelebrationBurst play={!reduced && allDone && doneCount === JOURNEY_STEPS.length} color={palette.accent} size={160} />
      </View>
      <ChapterCurtain play={shouldPlayCurtain} color={raw.skyTop} />
    </View>
  );
}

const st = StyleSheet.create({
  waypointHit: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
});
