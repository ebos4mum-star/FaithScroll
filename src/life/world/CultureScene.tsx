import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Dove, type DovePalette } from '../../pin/garden/Dove';
import { colors, getScheme, lazyStyles, space, type } from '../../theme';
import { worldPalette } from '../../worldkit/palette';
import { ChapterCurtain, DestinationMark, Hills, Sky, StorybookBanner, WindingPath } from '../../worldkit/scenery';
import { useReducedMotion } from '../../ui/motion';

/**
 * Life in Bible Times' own illustrated "daily-life village-world" -- the same shared worldkit atlas as every
 * other flagship world (Sky/Hills/WindingPath/DestinationMark), tinted warm and earthen so it reads as its
 * own place (a lived-in village street) rather than a reskin of the olive-hills/desert/museum worlds next to
 * it. The two glowing doorway markers carry the one real, honest distinction this content actually has --
 * `sourced`/`textOnly`, the real count of topics with vs. without a matched Footprints of History photograph
 * (`LifeTopic.relatedHistoricalAssetIds`, see topics.ts's own header) -- never a claim about any one real
 * place, family or century. The dove simply greets the street; `CultureBand`'s thin accent strip on
 * `TopicDetail` is unchanged in spirit, just redrawn with the shared squiggle primitive.
 */
const DOVE_LIGHT: DovePalette = { dove: '#FFFFFF', doveWing: '#E9EDF1', doveBeak: '#F0B45A', key: '#D9A74A' };
const DOVE_DARK: DovePalette = { dove: '#EFEAF4', doveWing: '#CFC7DE', doveBeak: '#E3A94F', key: '#D9A74A' };

const VB_W = 400, VB_H = 140;
let curtainPlayed = false;

function DoorGlyph({ color, size }: { color: string; size: number }) {
  return <Path d={`M${-size * 0.3} ${size * 0.4} v${-size * 0.6} a${size * 0.3} ${size * 0.3} 0 0 1 ${size * 0.6} 0 v${size * 0.6} Z`} fill={color} />;
}

export function CultureScene({ sourced, textOnly }: { sourced: number; textOnly: number }) {
  const reduced = useReducedMotion();
  const dovePalette = getScheme() === 'dark' ? DOVE_DARK : DOVE_LIGHT;
  const palette = useMemo(() => worldPalette('morning', {
    path: '#D8C79C', pathEdge: '#B59E6E', ground: '#C9B380', groundShadow: '#4A3C24', accent: '#D9A74A', accentGlow: 'rgba(217,167,74,0.45)',
  }), []);
  const groundY = VB_H * 0.64;
  const pathD = `M10 ${VB_H} L${VB_W * 0.3} ${groundY + 6} Q${VB_W * 0.5} ${groundY - 10} ${VB_W * 0.7} ${groundY + 4} L${VB_W - 10} ${VB_H}`;
  const shouldPlayCurtain = !reduced && !curtainPlayed;
  if (shouldPlayCurtain) curtainPlayed = true;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice">
        <Sky w={VB_W} h={VB_H} palette={palette} phase="morning" reduced={reduced} />
        <Hills w={VB_W} h={VB_H} palette={palette} />
        <WindingPath d={pathD} palette={palette} />
        {/* two simple flat-roofed homes, a well and a palm -- a thematic village mood, no claimed place */}
        <Rect x={30} y={78} width={64} height={32} fill={colors.surface} opacity={0.85} />
        <Rect x={30} y={78} width={64} height={6} fill={palette.accent} opacity={0.55} />
        <Rect x={302} y={64} width={50} height={46} fill={colors.surface} opacity={0.82} />
        <Rect x={302} y={64} width={50} height={6} fill={palette.accent} opacity={0.5} />
        <Ellipse cx={200} cy={110} rx={16} ry={6} fill={colors.surfaceHi} opacity={0.9} />
        <Rect x={185} y={98} width={30} height={13} fill={colors.line} opacity={0.6} />
        <Path d="M189 98 L195 80 M211 98 L205 80 M195 80 H205" stroke={colors.textFaint} strokeWidth={2} fill="none" opacity={0.6} />
      </Svg>
      <View style={[st.door, { left: VB_W * 0.2 }]}>
        <DestinationMark size={30} done active={false} glowColor="rgba(217,167,74,0.5)" baseColor={palette.accent} ringColor={palette.accent} glyph={<DoorGlyph color="#FFFFFF" size={12} />} uid="life-sourced" />
        <Text style={st.doorCount}>{sourced}</Text>
      </View>
      <View style={[st.door, { left: VB_W * 0.82 }]}>
        <DestinationMark size={30} done={false} active={false} glowColor="rgba(143,163,122,0.45)" baseColor={colors.olive} ringColor={colors.olive} glyph={<DoorGlyph color="#FFFFFF" size={12} />} uid="life-textonly" />
        <Text style={st.doorCount}>{textOnly}</Text>
      </View>
      <Dove palette={dovePalette} pose="greet" x={VB_W * 0.5 - 18} y={VB_H * 0.3} scale={0.78} reduced={reduced} />
      <View style={st.bannerWrap}>
        <StorybookBanner color={palette.accent}>
          <Text style={st.bannerLabel}>Walk the village street</Text>
        </StorybookBanner>
      </View>
      <ChapterCurtain play={shouldPlayCurtain} color={palette.skyTop} />
    </View>
  );
}

/** A slimmer strip of the same village motif, redrawn with the shared worldkit squiggle primitive --
 *  still just a quiet decorative accent above `TopicDetail`'s real content, never replacing it. */
export function CultureBand() {
  return (
    <View pointerEvents="none">
      <Svg width="100%" height={36} viewBox="0 0 400 36">
        <Defs>
          <LinearGradient id="cultureBand" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={colors.oliveSoft} stopOpacity={0.6} />
            <Stop offset="1" stopColor={colors.surfaceHi} stopOpacity={0.2} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={400} height={36} fill="url(#cultureBand)" />
        <Path d="M0 30 Q40 18 80 28 T160 24 T240 28 T320 20 T400 26" stroke={colors.gold} strokeWidth={1.5} fill="none" opacity={0.5} />
      </Svg>
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  door: { position: 'absolute', top: space.sm, alignItems: 'center', width: 40, marginLeft: -20 },
  doorCount: { color: colors.text, fontWeight: '700', fontSize: type.caption, marginTop: 1, backgroundColor: colors.surface, paddingHorizontal: space.xs, borderRadius: space.xs, overflow: 'hidden' },
  bannerWrap: { position: 'absolute', left: space.lg, bottom: space.sm },
  bannerLabel: { color: colors.text, fontWeight: '700', fontSize: type.small },
}));
