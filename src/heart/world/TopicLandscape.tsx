import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Ellipse } from 'react-native-svg';
import { Dove, type DovePose } from '../../pin/garden/Dove';
import { Sky, Hills, Mist, WindingPath, DestinationMark, type WorldPalette } from '../../worldkit/scenery';
import { colors, getScheme, radius, type } from '../../theme';
import { useReducedMotion } from '../../ui/motion';
import { AnimatedTopicArt } from '../TopicArt';
import type { Topic } from '../topics';
import { familyPalette, type EnvironmentFamily, type EnvironmentPalette } from './families';

function toWorldPalette(p: EnvironmentPalette): WorldPalette {
  return {
    skyTop: p.skyTop, skyMid: p.skyBottom, skyBottom: p.skyBottom, sun: p.accent, sunGlow: p.horizonGlow, star: p.speck,
    hillFar: p.silhouetteFar, hillMid: p.silhouetteFar, hillNear: p.silhouetteNear,
    ground: p.ground, groundShadow: p.silhouetteNear,
    path: p.accentSoft, pathEdge: p.silhouetteNear,
    accent: p.accent, accentGlow: p.accentSoft,
    mist: p.speck,
  };
}

/**
 * A browsable illustrated landscape of topics — the replacement for a plain tile grid (owner feedback on the
 * earlier round: "illustrations bolted onto ordinary dashboard layouts is not the transformation we want").
 * Every topic is its own `DestinationMark` strung along a winding path through its category's world, carrying
 * its own already-existing original linework (`AnimatedTopicArt`, one of the 42 hand-built topic illustrations)
 * instead of a generic icon — so a shelf of topics reads as a small place to wander into, the same grammar as
 * Daily Faith's journey path and the Spiritual Companion's sanctuary, rather than a fourth unrelated layout.
 *
 * `favoriteIds` is the ONLY thing that lights a destination "done" (real saved-favorite state) and the only
 * thing that moves the dove's mood — nothing here invents progress. The scene itself reads real appearance
 * mode (`getScheme()`) rather than a fabricated time of day, so "day" and "night" versions of each world are
 * still grounded in something real (Light/Dark mode), never a decorative clock.
 */
export function TopicLandscape({
  family, topics, onOpenTopic, favoriteIds, width, height,
}: { family: EnvironmentFamily; topics: Topic[]; onOpenTopic: (id: string) => void; favoriteIds: Set<string>; width: number; height?: number }) {
  const reduced = useReducedMotion();
  const scheme = getScheme();
  const fp = familyPalette(family, scheme);
  const world = toWorldPalette(fp);
  const w = Math.max(width, 1);
  const rows: 1 | 2 = topics.length > 6 ? 2 : 1;
  const perRow = rows === 2 ? Math.ceil(topics.length / 2) : Math.max(topics.length, 1);
  const h = height ?? (rows === 2 ? 236 : 158);
  const groundY = h * (rows === 2 ? 0.34 : 0.58);
  const rowGap = h * 0.42;

  const points = useMemo(() => topics.map((t, i) => {
    const row = rows === 2 ? (i < perRow ? 0 : 1) : 0;
    const col = rows === 2 ? i % perRow : i;
    const rowCount = row === 0 ? Math.min(perRow, topics.length) : topics.length - perRow;
    const x = rowCount <= 1 ? w * 0.5 : w * 0.1 + col * ((w * 0.8) / (rowCount - 1));
    const y = groundY + row * rowGap + Math.sin((i + row) * 1.9) * (h * 0.045);
    return { t, x, y };
  }), [topics, w, h, groundY, rowGap, perRow, rows]);

  const pathD = useMemo(() => {
    if (points.length < 2) return '';
    const row0 = points.filter((_, i) => (rows === 2 ? i < perRow : true));
    const row1 = points.filter((_, i) => rows === 2 && i >= perRow);
    const band = (pts: typeof points) => pts.length < 2 ? '' : pts.reduce((d, pt, i) => (i === 0 ? `M${pt.x} ${pt.y}` : `${d} Q${(pts[i - 1].x + pt.x) / 2} ${pt.y + (i % 2 === 0 ? 14 : -14)} ${pt.x} ${pt.y}`), '');
    return `${band(row0)} ${band(row1)}`.trim();
  }, [points, rows, perRow]);

  const favoritedCount = topics.filter((t) => favoriteIds.has(t.id)).length;
  const next = topics.find((t) => !favoriteIds.has(t.id)) ?? topics[0];
  const nextPoint = points.find((pt) => pt.t.id === next?.id) ?? points[0];
  let pose: DovePose = 'curious';
  if (topics.length > 0 && favoritedCount === topics.length) pose = 'cheer';
  else if (favoritedCount > 0) pose = 'flutter';

  const doveX = useRef(new Animated.Value(nextPoint ? nextPoint.x : 0)).current;
  const doveY = useRef(new Animated.Value(nextPoint ? nextPoint.y - 26 : 0)).current;
  useEffect(() => {
    if (!nextPoint) return;
    if (reduced) { doveX.setValue(nextPoint.x); doveY.setValue(nextPoint.y - 26); return; }
    Animated.parallel([
      Animated.timing(doveX, { toValue: nextPoint.x, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.timing(doveY, { toValue: nextPoint.y - 26, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextPoint?.x, nextPoint?.y, reduced]);

  const phase = scheme === 'dark' ? 'night' : 'afternoon';

  if (topics.length === 0) return null;

  return (
    <View style={{ width: w, height: h }}>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <Sky w={w} h={h} palette={world} phase={phase} reduced={reduced} />
        <Hills w={w} h={h} palette={world} />
        {pathD ? <WindingPath d={pathD} palette={world} /> : null}
      </Svg>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={StyleSheet.absoluteFill}>
        <Mist w={w} baseY={groundY + h * 0.12} palette={world} reduced={reduced} />
      </Svg>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={StyleSheet.absoluteFill} pointerEvents="none">
        {points.map((pt, i) => <Ellipse key={i} cx={pt.x} cy={pt.y + 14} rx={20} ry={6} fill={world.groundShadow} opacity={0.18} />)}
      </Svg>
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none" accessibilityRole="list">
        {points.map(({ t, x, y }) => {
          const done = favoriteIds.has(t.id);
          const size = 50;
          return (
            <Pressable
              key={t.id}
              onPress={() => onOpenTopic(t.id)}
              accessibilityRole="button"
              accessibilityLabel={done ? `${t.title}, favorited` : t.title}
              hitSlop={8}
              style={[st.node, { left: x - size / 2, top: y - size / 2, width: size, height: size }]}
            >
              <DestinationMark size={size} done={done} active={t.id === next?.id} glowColor={world.accentGlow} baseColor={world.path} ringColor={world.accent} glyph={null} />
              <View pointerEvents="none" style={st.artWrap}><AnimatedTopicArt topicId={t.id} /></View>
              <Text style={st.nodeLabel} numberOfLines={1}>{t.title}</Text>
            </Pressable>
          );
        })}
      </View>
      {nextPoint && (
        <Dove palette={{ dove: fp.dove, doveWing: fp.doveWing, doveBeak: fp.doveBeak, key: fp.accent }} pose={pose} x={doveX} y={doveY} scale={0.72} reduced={reduced} />
      )}
    </View>
  );
}

const st = StyleSheet.create({
  node: { position: 'absolute', alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
  artWrap: { position: 'absolute', width: '56%', height: '56%', top: '4%' },
  nodeLabel: { position: 'absolute', bottom: -16, color: colors.text, fontSize: type.caption, fontWeight: '700', width: 76, textAlign: 'center' },
});
