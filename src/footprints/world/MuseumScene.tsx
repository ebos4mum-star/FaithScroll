import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';
import { Dove, type DovePalette } from '../../pin/garden/Dove';
import { colors, getScheme, lazyStyles, space, type } from '../../theme';
import { ChapterCurtain, DestinationMark, StorybookBanner } from '../../worldkit/scenery';
import { useReducedMotion } from '../../ui/motion';

/**
 * Footprints of History's own illustrated "gallery-world" entrance -- built from the same shared worldkit
 * chrome every flagship world now uses (`DestinationMark`/`StorybookBanner`/`ChapterCurtain`/`Dove`), but
 * deliberately an abstract illustrated FACADE with no object inside it: a pediment, columns and two glowing
 * plinths whose only content is the real, live category count (`categoriesCount`) and total item count
 * (`totalAssets`), never a depicted artifact. This is the hard boundary the brief requires -- illustration
 * frames the real photographs/attribution further down `FootprintsHome`, it never stands in for one. The
 * dove is this gallery's quiet docent (`curious`/`think`), nothing about it is a real exhibit either.
 */
const DOVE_LIGHT: DovePalette = { dove: '#FFFFFF', doveWing: '#E9EDF1', doveBeak: '#F0B45A', key: '#C7A65E' };
const DOVE_DARK: DovePalette = { dove: '#EFEAF4', doveWing: '#CFC7DE', doveBeak: '#E3A94F', key: '#C7A65E' };

const VB_W = 400, VB_H = 140;
let curtainPlayed = false;

function PlinthGlyph({ color, size }: { color: string; size: number }) {
  return <Path d={`M${-size * 0.4} ${-size * 0.3} h${size * 0.8} l${-size * 0.12} ${size * 0.5} h${-size * 0.56} Z`} fill={color} />;
}

export function MuseumScene({ totalAssets, categoriesCount }: { totalAssets: number; categoriesCount: number }) {
  const reduced = useReducedMotion();
  const dovePalette = getScheme() === 'dark' ? DOVE_DARK : DOVE_LIGHT;
  const columns = useMemo(() => [70, 130, 190, 250, 310], []);
  const shouldPlayCurtain = !reduced && !curtainPlayed;
  if (shouldPlayCurtain) curtainPlayed = true;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="museumSky2" x1="0" y1="1" x2="1" y2="0">
            <Stop offset="0" stopColor={colors.surfaceHi} stopOpacity={1} />
            <Stop offset="0.6" stopColor={colors.bannerBg} stopOpacity={1} />
            <Stop offset="1" stopColor={colors.oliveSoft} stopOpacity={0.8} />
          </LinearGradient>
          <LinearGradient id="museumGlow" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.gold} stopOpacity={0.22} />
            <Stop offset="1" stopColor={colors.gold} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={VB_W} height={VB_H} fill="url(#museumSky2)" />
        <Rect x={0} y={0} width={VB_W} height={VB_H * 0.7} fill="url(#museumGlow)" />
        <Polygon points="40,54 200,10 360,54" fill={colors.surface} opacity={0.92} />
        <Polygon points="40,54 200,10 360,54" fill="none" stroke={colors.gold} strokeWidth={1.5} opacity={0.65} />
        <Rect x={34} y={54} width={332} height={10} fill={colors.surface} opacity={0.92} />
        {columns.map((x) => (
          <Rect key={x} x={x - 7} y={64} width={14} height={62} fill={colors.surface} opacity={0.88} />
        ))}
        <Rect x={16} y={126} width={368} height={6} fill={colors.line} opacity={0.5} />
        <Rect x={28} y={120} width={344} height={6} fill={colors.line} opacity={0.4} />
      </Svg>
      <View style={[st.plinth, { left: VB_W * 0.235 }]}>
        <DestinationMark size={34} done active={false} glowColor="rgba(199,166,94,0.55)" baseColor={colors.gold} ringColor={colors.gold} glyph={<PlinthGlyph color="#FFFFFF" size={12} />} uid="footprints-total" />
        <Text style={st.plinthCount}>{totalAssets}</Text>
        <Text style={st.plinthLabel}>items</Text>
      </View>
      <View style={[st.plinth, { left: VB_W * 0.765 }]}>
        <DestinationMark size={34} done active={false} glowColor="rgba(143,163,122,0.5)" baseColor={colors.olive} ringColor={colors.olive} glyph={<PlinthGlyph color="#FFFFFF" size={12} />} uid="footprints-cat" />
        <Text style={st.plinthCount}>{categoriesCount}</Text>
        <Text style={st.plinthLabel}>categories</Text>
      </View>
      <Dove palette={dovePalette} pose="curious" x={VB_W * 0.5 - 18} y={VB_H * 0.28} scale={0.74} reduced={reduced} />
      <View style={st.bannerWrap}>
        <StorybookBanner color={colors.gold}>
          <Text style={st.bannerLabel}>Step into the gallery</Text>
        </StorybookBanner>
      </View>
      <ChapterCurtain play={shouldPlayCurtain} color={colors.bannerBg} />
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  plinth: { position: 'absolute', top: space.sm, alignItems: 'center', width: 60, marginLeft: -30 },
  plinthCount: { color: colors.text, fontWeight: '700', fontSize: type.small, marginTop: 1 },
  plinthLabel: { color: colors.textDim, fontSize: type.caption },
  bannerWrap: { position: 'absolute', left: space.lg, bottom: space.sm },
  bannerLabel: { color: colors.text, fontWeight: '700', fontSize: type.small },
}));
