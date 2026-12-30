import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg from 'react-native-svg';
import { Dove, type DovePose } from '../../pin/garden/Dove';
import type { Scheme } from '../../theme';
import { colors, radius, space, type } from '../../theme';
import { worldPalette } from '../../worldkit/palette';
import { ChapterCurtain, DestinationMark, Hills, Mist, Sky, WindingPath } from '../../worldkit/scenery';
import { environmentFamilyFor, environmentPaletteFor, environmentWorldTint, phaseFor } from './environments';
import { FamilyGlyph } from './Silhouettes';

const VB_W = 400, VB_H = 300;

export interface AdventureStop {
  key: string; index: number; name: string; done: boolean; available: boolean; a11yLabel: string;
}

/** Journeys whose adventure scene has already played its one-shot "chapter opens" curtain this app session --
 *  guarded module-scope exactly like Daily Faith's own `curtainPlayedDates` (src/daily/path/JourneyScene.tsx),
 *  so reopening an already-begun journey never replays the reveal. */
const curtainPlayedJourneys = new Set<string>();

/**
 * The journey's own illustrated, interactive world -- now built from the same shared `worldkit` primitives
 * every flagship experience's hero scene composes from (Sky/Hills/Mist/WindingPath/DestinationMark), tinted
 * through this journey's assigned `EnvironmentFamily` (`environmentWorldTint`) so a desert journey's sand and
 * an olive-hills journey's path read as genuinely different places sharing one atlas's light, not a reskinned
 * copy of each other. A real journey can have anywhere from a handful of stops up to 365+ ("From Genesis to
 * Revelation"), so this hero scene is deliberately a small illustrated *window* of real stops around wherever
 * the user actually is (never all of them at full illustrated size) -- the complete, authoritative,
 * fully-scrollable list of every real stop still lives below it in `JourneyDetail` (`StopMarkerRow`),
 * unchanged. The dove always stands at the real current stop (first available, not-yet-done one, or the last
 * completed stop once the journey is finished) and reacts to real progress only: `greet` at a stop not yet
 * explored, `carry` once that stop is marked explored, `cheer` once the whole journey is finished.
 */
export function AdventureScene({ journeyId, scheme, reduced, stops, finished, onSelect, height = 300 }: {
  journeyId: string; scheme: Scheme; reduced: boolean; stops: AdventureStop[]; finished: boolean; onSelect: (index: number) => void; height?: number;
}) {
  const family = environmentFamilyFor(journeyId);
  const envP = environmentPaletteFor(family, scheme);
  const phase = phaseFor(scheme);
  const palette = useMemo(() => worldPalette(phase, environmentWorldTint(family, scheme)), [phase, family, scheme]);
  const groundY = VB_H * 0.64;

  const centerIdx = useMemo(() => {
    const cur = stops.findIndex((s) => s.available && !s.done);
    if (cur >= 0) return cur;
    for (let i = stops.length - 1; i >= 0; i--) if (stops[i].done) return i;
    return 0;
  }, [stops]);
  const windowSize = Math.min(stops.length, 6) || 1;
  const start = Math.max(0, Math.min(centerIdx - 1, stops.length - windowSize));
  const visible = stops.slice(start, start + windowSize);

  const points = visible.map((_, i) => ({
    fx: 0.1 + i * (0.8 / Math.max(1, windowSize - 1)),
    fy: (groundY + (i % 2 === 0 ? 0 : -34)) / VB_H,
  }));
  const pathD = points.reduce((d, pt, i) => {
    const x = pt.fx * VB_W, y = pt.fy * VB_H;
    return i === 0 ? `M${x} ${y}` : `${d} Q${((points[i - 1].fx + pt.fx) / 2) * VB_W} ${y + (i % 2 === 0 ? 20 : -20)} ${x} ${y}`;
  }, '');

  const centerWindowIdx = Math.max(0, visible.findIndex((s) => s.index === stops[centerIdx]?.index));
  const dovePoint = points[centerWindowIdx] ?? points[0] ?? { fx: 0.1, fy: 0 };
  const doveX = useRef(new Animated.Value(dovePoint.fx * VB_W)).current;
  const doveY = useRef(new Animated.Value(dovePoint.fy * VB_H - 30)).current;
  useEffect(() => {
    const tx = dovePoint.fx * VB_W, ty = dovePoint.fy * VB_H - 30;
    if (reduced) { doveX.setValue(tx); doveY.setValue(ty); return; }
    Animated.parallel([
      Animated.timing(doveX, { toValue: tx, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.timing(doveY, { toValue: ty, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dovePoint.fx, dovePoint.fy, reduced]);

  const centerStop = stops[centerIdx];
  let pose: DovePose = 'greet';
  if (finished) pose = 'cheer';
  else if (centerStop?.done) pose = 'carry';

  // A real journey's own "chapter opens" moment -- plays once per journey per app session, on first ever view
  // of its adventure scene, never on a finished journey being revisited (nothing left to "open" there).
  const shouldPlayCurtain = !reduced && !finished && !curtainPlayedJourneys.has(journeyId);
  useEffect(() => { if (shouldPlayCurtain) curtainPlayedJourneys.add(journeyId); }, [shouldPlayCurtain, journeyId]);

  return (
    <View style={[st.wrap, { height }]} accessibilityLabel={`Adventure path, stop ${Math.min(centerIdx + 1, stops.length)} of ${stops.length}`}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none">
        <Sky w={VB_W} h={VB_H} palette={palette} phase={phase} reduced={reduced} />
        <Hills w={VB_W} h={VB_H} palette={palette} />
        <WindingPath d={pathD} palette={palette} />
      </Svg>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none" style={StyleSheet.absoluteFill} pointerEvents="none">
        <Mist w={VB_W} baseY={groundY + VB_H * 0.15} palette={palette} reduced={reduced} />
      </Svg>
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {points.map((pt, i) => {
          const stop = visible[i];
          const isCenter = i === centerWindowIdx;
          const size = isCenter ? 58 : 44;
          return (
            <Pressable
              key={stop.key}
              disabled={!stop.available}
              onPress={() => onSelect(stop.index)}
              accessibilityRole="button"
              accessibilityLabel={stop.a11yLabel}
              hitSlop={10}
              style={[st.hit, { left: `${pt.fx * 100}%`, top: `${pt.fy * 100}%`, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }]}
            >
              <DestinationMark
                size={size} done={stop.done} active={isCenter}
                glowColor={palette.accentGlow} baseColor={stop.done ? palette.accent : palette.pathEdge} ringColor={palette.accent}
                glyph={<FamilyGlyph family={family} color={stop.done ? '#FFFFFF' : envP.silhouetteDark} size={size * 0.34} />}
              />
            </Pressable>
          );
        })}
      </View>
      <Dove palette={envP} pose={pose} x={doveX} y={doveY} scale={0.92} reduced={reduced} />
      <ChapterCurtain play={shouldPlayCurtain} color={palette.skyTop} />
      <Text style={st.counter}>Stop {Math.min(centerIdx + 1, stops.length)} of {stops.length}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surfaceHi },
  hit: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  counter: { position: 'absolute', right: space.sm, bottom: space.sm, color: colors.textFaint, fontSize: type.caption, fontWeight: '700' },
});
