import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, RadialGradient, Stop } from 'react-native-svg';
import { Dove } from '../../pin/garden/Dove';
import type { Scheme } from '../../theme';
import { colors, radius, serif, space, type } from '../../theme';
import { worldPalette } from '../../worldkit/palette';
import { Hills, Sky } from '../../worldkit/scenery';
import { environmentFamilyFor, environmentPaletteFor, environmentWorldTint, phaseFor } from './environments';
import { FamilyGlyph } from './Silhouettes';

const VB_W = 400, VB_H = 220;

/**
 * One journey's illustrated "portal" -- the replacement for the flat photo/tonal `JourneyCover` card this list
 * used before this redesign (docs: "replace conventional dashboard cards and menu grids... with interactive
 * illustrated destinations"). Each journey is its own small world (shared `Sky`/`Hills`, tinted through this
 * journey's `EnvironmentFamily`, same seam `AdventureScene` uses) with a glowing illustrated gate at its heart:
 * a ring that genuinely fills as real stops are explored (`progressFrac`, never a decorative animation of its
 * own number) around this family's own original glyph, with the recurring dove perched above reacting to the
 * same real state. Real data only -- `title`/`eyebrow`/`meta`/`finished`/`progressFrac` are exactly what
 * `JourneyList` already computed from `journeyCompletion`/`JourneyDef`.
 */
export function JourneyPortal({ journeyId, scheme, title, eyebrow, meta, height = 180, finished, progressFrac, reduced, style }: {
  journeyId: string; scheme: Scheme; title: string; eyebrow?: string; meta?: string; height?: number; finished?: boolean; progressFrac: number; reduced: boolean; style?: StyleProp<ViewStyle>;
}) {
  const family = environmentFamilyFor(journeyId);
  const envP = environmentPaletteFor(family, scheme);
  const phase = phaseFor(scheme);
  const palette = worldPalette(phase, environmentWorldTint(family, scheme));
  const frac = Math.max(0, Math.min(1, progressFrac));
  const gateCx = VB_W * 0.5, gateCy = VB_H * 0.42, gateR = 36;
  const circumference = 2 * Math.PI * gateR;
  const gradId = `portalGlow-${journeyId}-${scheme}`;
  return (
    <View style={[st.wrap, { height }, style]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none">
        <Sky w={VB_W} h={VB_H} palette={palette} phase={phase} reduced={reduced} />
        <Hills w={VB_W} h={VB_H} palette={palette} />
        <Defs>
          <RadialGradient id={gradId} cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor={palette.accentGlow} stopOpacity={finished ? 0.95 : 0.55} />
            <Stop offset="1" stopColor={palette.accentGlow} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={gateCx} cy={gateCy} r={gateR + 20} fill={`url(#${gradId})`} />
        <Circle cx={gateCx} cy={gateCy} r={gateR} fill={envP.silhouette} opacity={0.22} />
        <Circle cx={gateCx} cy={gateCy} r={gateR} fill="none" stroke={palette.pathEdge} strokeWidth={6} opacity={0.5} />
        <Circle
          cx={gateCx} cy={gateCy} r={gateR} fill="none" stroke={palette.accent} strokeWidth={6} strokeLinecap="round"
          strokeDasharray={`${circumference * frac} ${circumference}`} transform={`rotate(-90 ${gateCx} ${gateCy})`}
        />
        <G transform={`translate(${gateCx} ${gateCy})`}>
          <FamilyGlyph family={family} color={finished ? '#FFFFFF' : envP.silhouetteDark} size={32} />
        </G>
      </Svg>
      <Dove palette={envP} pose={finished ? 'cheer' : frac > 0 ? 'curious' : 'idle'} x={VB_W * 0.12} y={VB_H * 0.06} scale={0.6} reduced={reduced} />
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
