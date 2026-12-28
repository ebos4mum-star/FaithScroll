import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Dove, type DovePose } from '../../pin/garden/Dove';
import type { Scheme } from '../../theme';
import { colors, radius, space, type } from '../../theme';
import { environmentFamilyFor, environmentPaletteFor } from './environments';
import { FamilySilhouettes } from './Silhouettes';

const VB_W = 400, VB_H = 220;

export interface AdventureStop {
  key: string; index: number; name: string; done: boolean; available: boolean; a11yLabel: string;
}

/**
 * The journey's own illustrated, interactive adventure path (docs: "interactive adventure paths, dove
 * movement between stops"), in the journey's assigned environment family. A real journey can have anywhere
 * from a handful of stops up to 365+ ("From Genesis to Revelation"), so this hero scene is deliberately a
 * small illustrated *window* of real stops around wherever the user actually is (never all of them at full
 * illustrated size) -- the complete, authoritative, fully-scrollable list of every real stop still lives
 * below it in `JourneyDetail` (`StopMarkerRow`), unchanged. The dove always stands at the real current stop
 * (first available, not-yet-done one), or the last completed stop once the journey is finished.
 */
export function AdventureScene({ journeyId, scheme, reduced, stops, finished, onSelect, height = 200 }: {
  journeyId: string; scheme: Scheme; reduced: boolean; stops: AdventureStop[]; finished: boolean; onSelect: (index: number) => void; height?: number;
}) {
  const family = environmentFamilyFor(journeyId);
  const p = environmentPaletteFor(family, scheme);
  const groundY = VB_H * 0.7;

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
    fy: (groundY + (i % 2 === 0 ? 0 : -24)) / VB_H,
  }));
  const pathD = points.reduce((d, pt, i) => {
    const x = pt.fx * VB_W, y = pt.fy * VB_H;
    return i === 0 ? `M${x} ${y}` : `${d} Q${((points[i - 1].fx + pt.fx) / 2) * VB_W} ${y + (i % 2 === 0 ? 16 : -16)} ${x} ${y}`;
  }, '');

  const centerWindowIdx = Math.max(0, visible.findIndex((s) => s.index === stops[centerIdx]?.index));
  const dovePoint = points[centerWindowIdx] ?? points[0] ?? { fx: 0.1, fy: 0 };
  const doveX = useRef(new Animated.Value(dovePoint.fx * VB_W)).current;
  const doveY = useRef(new Animated.Value(dovePoint.fy * VB_H - 22)).current;
  useEffect(() => {
    const tx = dovePoint.fx * VB_W, ty = dovePoint.fy * VB_H - 22;
    if (reduced) { doveX.setValue(tx); doveY.setValue(ty); return; }
    Animated.parallel([
      Animated.timing(doveX, { toValue: tx, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.timing(doveY, { toValue: ty, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dovePoint.fx, dovePoint.fy, reduced]);

  const doneCount = stops.filter((s) => s.done).length;
  let pose: DovePose = 'idle';
  if (finished) pose = 'celebrate';
  else if (doneCount > 0) pose = 'flutter';

  const gradId = `advSky-${journeyId}-${scheme}`;
  return (
    <View style={[st.wrap, { height }]} accessibilityLabel={`Adventure path, stop ${Math.min(centerIdx + 1, stops.length)} of ${stops.length}`}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={p.skyTop} />
            <Stop offset="1" stopColor={p.skyBottom} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={VB_W} height={VB_H} fill={`url(#${gradId})`} />
        <Circle cx={VB_W * 0.86} cy={VB_H * 0.18} r={14} fill={p.sunMoon} opacity={0.95} />
        <Circle cx={VB_W * 0.86} cy={VB_H * 0.18} r={26} fill={p.sunMoonGlow} />
        {scheme === 'dark' && Array.from({ length: 10 }, (_, i) => (
          <Circle key={i} cx={(i * 41 + 10) % VB_W} cy={(i * 17 + 4) % (VB_H * 0.32)} r={1.2} fill={p.star} opacity={0.85} />
        ))}
        <Path d={`M0 ${VB_H * 0.58} Q${VB_W * 0.25} ${VB_H * 0.46} ${VB_W * 0.55} ${VB_H * 0.52} T${VB_W} ${VB_H * 0.48} V${VB_H} H0 Z`} fill={p.groundFar} opacity={0.9} />
        <Path d={`M0 ${VB_H * 0.7} Q${VB_W * 0.3} ${VB_H * 0.58} ${VB_W * 0.6} ${VB_H * 0.64} T${VB_W} ${VB_H * 0.6} V${VB_H} H0 Z`} fill={p.groundNear} />
        <FamilySilhouettes family={family} p={p} w={VB_W} h={VB_H} groundY={groundY} />
        <Path d={pathD} stroke={p.pathEdge} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.55} />
        <Path d={pathD} stroke={p.path} strokeWidth={5} fill="none" strokeLinecap="round" />
        {points.map((pt, i) => {
          const stop = visible[i];
          const isCenter = i === centerWindowIdx;
          return (
            <React.Fragment key={stop.key}>
              <Circle cx={pt.fx * VB_W} cy={pt.fy * VB_H} r={isCenter ? 10 : 7} fill={stop.done ? p.waypointDone : p.waypointPending} opacity={stop.available ? 1 : 0.45} />
              {isCenter && <Circle cx={pt.fx * VB_W} cy={pt.fy * VB_H} r={14} fill="none" stroke={p.waypointRing} strokeWidth={3} />}
            </React.Fragment>
          );
        })}
      </Svg>
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {points.map((pt, i) => {
          const stop = visible[i];
          return (
            <Pressable
              key={stop.key}
              disabled={!stop.available}
              onPress={() => onSelect(stop.index)}
              accessibilityRole="button"
              accessibilityLabel={stop.a11yLabel}
              hitSlop={10}
              style={[st.hit, { left: `${pt.fx * 100}%`, top: `${pt.fy * 100}%` }]}
            />
          );
        })}
      </View>
      <Dove palette={p} pose={pose} x={doveX} y={doveY} scale={0.9} reduced={reduced} />
      <Text style={st.counter}>Stop {Math.min(centerIdx + 1, stops.length)} of {stops.length}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surfaceHi },
  hit: { position: 'absolute', width: 36, height: 36, marginLeft: -18, marginTop: -18 },
  counter: { position: 'absolute', right: space.sm, bottom: space.sm, color: colors.textFaint, fontSize: type.caption, fontWeight: '700' },
});
