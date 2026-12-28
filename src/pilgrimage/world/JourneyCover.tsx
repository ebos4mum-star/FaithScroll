import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { Scheme } from '../../theme';
import { colors, radius, serif, space, type } from '../../theme';
import { environmentFamilyFor, environmentPaletteFor } from './environments';
import { FamilySilhouettes } from './Silhouettes';

// A fixed virtual canvas, stretched to the real card size with `preserveAspectRatio="none"` — every shape
// below is drawn in these units, so this illustration never needs an `onLayout` measurement of its own,
// unlike the other full-screen illustrated worlds (src/companion/SanctuaryScene.tsx and siblings), which do.
const VB_W = 400, VB_H = 200;

/**
 * One journey's illustrated cover (docs: "illustrated journey covers... instead of plain list rows"): the
 * environment family assigned to this journey (`environmentFamilyFor`), rendered as a small day/night scene
 * with its own distinctive silhouette, standing in for the generic photo/tonal `Cover` this list used before.
 * Real data only — `title`/`eyebrow`/`meta`/`finished` are exactly what the caller already computed from
 * `journeyCompletion`/`JourneyDef`, never a new or decorative progress source.
 */
export function JourneyCover({ journeyId, scheme, title, eyebrow, meta, height = 168, finished, style }: {
  journeyId: string; scheme: Scheme; title: string; eyebrow?: string; meta?: string; height?: number; finished?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const family = environmentFamilyFor(journeyId);
  const p = environmentPaletteFor(family, scheme);
  const groundY = VB_H * 0.72;
  const gradId = `jcSky-${journeyId}-${scheme}`;
  return (
    <View style={[st.wrap, { height }, style]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={p.skyTop} />
            <Stop offset="1" stopColor={p.skyBottom} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={VB_W} height={VB_H} fill={`url(#${gradId})`} />
        <Circle cx={VB_W * 0.84} cy={VB_H * 0.22} r={14} fill={p.sunMoon} opacity={0.95} />
        <Circle cx={VB_W * 0.84} cy={VB_H * 0.22} r={26} fill={p.sunMoonGlow} />
        {scheme === 'dark' && Array.from({ length: 10 }, (_, i) => (
          <Circle key={i} cx={(i * 41 + 12) % VB_W} cy={(i * 17 + 6) % (VB_H * 0.35)} r={1.2} fill={p.star} opacity={0.85} />
        ))}
        <Path d={`M0 ${VB_H * 0.56} Q${VB_W * 0.22} ${VB_H * 0.44} ${VB_W * 0.5} ${VB_H * 0.5} T${VB_W} ${VB_H * 0.46} V${VB_H} H0 Z`} fill={p.groundFar} opacity={0.9} />
        <Path d={`M0 ${VB_H * 0.72} Q${VB_W * 0.3} ${VB_H * 0.6} ${VB_W * 0.62} ${VB_H * 0.68} T${VB_W} ${VB_H * 0.62} V${VB_H} H0 Z`} fill={p.groundNear} />
        <FamilySilhouettes family={family} p={p} w={VB_W} h={VB_H} groundY={groundY} />
      </Svg>
      <View pointerEvents="none" style={st.scrim} />
      <View pointerEvents="none" style={st.textWrap}>
        {finished && <View style={st.badge}><Text style={st.badgeText}>DONE</Text></View>}
        {eyebrow ? <Text style={st.eyebrow} numberOfLines={1}>{eyebrow}</Text> : null}
        <Text style={st.title} numberOfLines={2}>{title}</Text>
        {meta ? <Text style={st.meta} numberOfLines={1}>{meta}</Text> : null}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surfaceHi },
  scrim: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%', backgroundColor: 'rgba(10,8,4,0.38)' },
  textWrap: { position: 'absolute', left: space.lg, right: space.lg, bottom: space.md, gap: space.xs },
  badge: { position: 'absolute', top: -space.xxl, right: 0, backgroundColor: colors.gold, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 2 },
  badgeText: { color: colors.onGold, fontSize: type.caption, fontWeight: '800' },
  eyebrow: { color: '#F4E9C9', fontSize: type.caption, fontWeight: '800', letterSpacing: 1 },
  title: { color: '#FFFFFF', fontFamily: serif, fontSize: type.bodyLg, fontWeight: '700' },
  meta: { color: '#EDE6D6', fontSize: type.caption, fontWeight: '600' },
});
