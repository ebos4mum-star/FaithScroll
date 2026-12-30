import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Dove, type DovePalette } from '../../pin/garden/Dove';
import { getScheme, lazyStyles, radius, space, type } from '../../theme';
import { worldPalette } from '../../worldkit/palette';
import { ChapterCurtain, DestinationMark, Hills, Mist, Sky, StorybookBanner, WindingPath } from '../../worldkit/scenery';
import { useReducedMotion } from '../../ui/motion';
import { CERTAINTY_COLOR, CERTAINTY_LABEL } from '../Map';
import type { GeoCertainty } from '../registry';

/**
 * Interactive Bible Geography's own illustrated "map-world" -- same shared worldkit atlas (Sky/Hills/Mist/
 * WindingPath/DestinationMark) every other flagship world composes from, tinted like an explorer's parchment
 * rather than olive-hills green/desert sand, so this reads as its own distinct destination within one shared
 * visual world. The four small pennants planted along the trail are NOT a second map: they carry the real,
 * live count of places at each certainty tier (`counts`, straight from `GeoMapScreen`'s own `mappableGeoNodes`)
 * as an illustrated tally, never a plotted coordinate -- the only real position data stays exclusively in
 * `BibleMap`/`GeoPlaceDetail` below, untouched by this component. The dove reacts to real state only: `point`
 * once a real place is actually open (`exploring`), `curious` otherwise.
 */
const DOVE_LIGHT: DovePalette = { dove: '#FFFFFF', doveWing: '#E9EDF1', doveBeak: '#F0B45A', key: '#E3C25B' };
const DOVE_DARK: DovePalette = { dove: '#EFEAF4', doveWing: '#CFC7DE', doveBeak: '#E3A94F', key: '#E3C25B' };

const VB_W = 400, VB_H = 140;
let curtainPlayed = false;

function Pennant({ color, size }: { color: string; size: number }) {
  return <Path d={`M${-size * 0.3} ${-size * 0.4} v${size * 0.8} M${-size * 0.3} ${-size * 0.4} l${size * 0.5} ${size * 0.17} l${-size * 0.5} ${size * 0.17} Z`} fill={color} stroke={color} strokeWidth={size * 0.06} strokeLinejoin="round" />;
}

export function ExplorerScene({ counts, exploring }: { counts: Record<GeoCertainty, number>; exploring: boolean }) {
  const reduced = useReducedMotion();
  const palette = useMemo(() => worldPalette('afternoon', {
    path: '#E9D9B8', pathEdge: '#CBB889', ground: '#D7C79C', groundShadow: '#5A4A2E', accent: '#E3C25B', accentGlow: 'rgba(227,194,91,0.5)',
  }), []);
  const dovePalette = getScheme() === 'dark' ? DOVE_DARK : DOVE_LIGHT;
  const groundY = VB_H * 0.6;
  const pathD = `M20 ${groundY + 12} Q130 ${groundY - 26} 220 ${groundY - 4} T380 ${groundY - 30}`;

  const tiers = (Object.keys(CERTAINTY_LABEL) as GeoCertainty[]).filter((c) => (counts[c] ?? 0) > 0);
  const slots = [60, 150, 250, 340];

  const shouldPlayCurtain = !reduced && !curtainPlayed;
  if (shouldPlayCurtain) curtainPlayed = true;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice">
        <Sky w={VB_W} h={VB_H} palette={palette} phase="afternoon" reduced={reduced} />
        <Hills w={VB_W} h={VB_H} palette={palette} />
        <WindingPath d={pathD} palette={palette} />
      </Svg>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        <Mist w={VB_W} baseY={groundY + 20} palette={palette} reduced={reduced} />
      </Svg>
      {tiers.map((c, i) => (
        <View key={c} style={[st.tierWrap, { left: slots[i % slots.length], top: VB_H * 0.3 }]}>
          <DestinationMark size={30} done active={false} glowColor={`${CERTAINTY_COLOR[c]}80`} baseColor={CERTAINTY_COLOR[c]} ringColor={CERTAINTY_COLOR[c]} glyph={<Pennant color="#FFFFFF" size={11} />} uid={`geo-${c}`} />
          <Text style={st.tierCount}>{counts[c]}</Text>
        </View>
      ))}
      <Dove palette={dovePalette} pose={exploring ? 'point' : 'curious'} x={VB_W * 0.74} y={VB_H * 0.26} scale={0.8} reduced={reduced} />
      <View style={st.bannerWrap}>
        <StorybookBanner color={palette.accent}>
          <Text style={st.bannerLabel}>Every real place, honestly marked</Text>
        </StorybookBanner>
      </View>
      <ChapterCurtain play={shouldPlayCurtain} color={palette.skyTop} />
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  tierWrap: { position: 'absolute', alignItems: 'center', width: 40, marginLeft: -20 },
  tierCount: { color: '#FFFFFF', fontSize: type.caption, fontWeight: '700', marginTop: 1, textShadowColor: 'rgba(0,0,0,0.4)', textShadowRadius: 2 },
  bannerWrap: { position: 'absolute', left: space.lg, bottom: space.sm },
  bannerLabel: { color: '#FFFFFF', fontWeight: '700', fontSize: type.small, textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 3 },
}));
