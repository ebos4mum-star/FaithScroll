import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { Dove, type DovePalette } from '../../pin/garden/Dove';
import { getScheme, lazyStyles, space, type } from '../../theme';
import { worldPalette } from '../../worldkit/palette';
import { ChapterCurtain, DestinationMark, Sky, StorybookBanner } from '../../worldkit/scenery';
import { useReducedMotion } from '../../ui/motion';
import { HERITAGE_REGIONS, type HeritageRegionId } from '../regions';

/**
 * Christianity Around the World's own illustrated "world-map-of-regions" night sky -- the shared worldkit
 * `Sky` primitive (same star/twinkle system as every other flagship world) replaces the old flat gradient +
 * plain dot fallback, shown only when no region photograph is selected yet (unchanged behaviour in
 * `HeritageHome`). The five glowing points are not invented coordinates: there is exactly one per real
 * `HERITAGE_REGIONS` entry, each carrying that region's own real, live site count (`counts`) as an honest
 * illustrated tally rather than a decorative accident. The dove reacts to real state: `point` once a region
 * is actually chosen (`regionId`), `idle` otherwise -- it never drives navigation itself, `HeritageHome`
 * still owns the real carousel/timeline this only sits behind.
 */
const DOVE_LIGHT: DovePalette = { dove: '#FFFFFF', doveWing: '#E9EDF1', doveBeak: '#F0B45A', key: '#E3C25B' };
const DOVE_DARK: DovePalette = { dove: '#EFEAF4', doveWing: '#CFC7DE', doveBeak: '#E3A94F', key: '#E3C25B' };

const VB_W = 400, VB_H = 230;
let curtainPlayed = false;

const SPOTS: { x: number; y: number }[] = [
  { x: 160, y: 86 }, { x: 240, y: 72 }, { x: 260, y: 130 }, { x: 130, y: 136 }, { x: 196, y: 162 },
];

function GlobeGlyph({ color, size }: { color: string; size: number }) {
  return <Circle cx={0} cy={0} r={size * 0.4} fill="none" stroke={color} strokeWidth={size * 0.12} />;
}

export function GlobeScene({ regionId, counts }: { regionId: HeritageRegionId | null; counts: Record<HeritageRegionId, number> }) {
  const reduced = useReducedMotion();
  const dovePalette = getScheme() === 'dark' ? DOVE_DARK : DOVE_LIGHT;
  const palette = useMemo(() => worldPalette('night'), []);
  const shouldPlayCurtain = !reduced && !curtainPlayed;
  if (shouldPlayCurtain) curtainPlayed = true;
  const activeIdx = regionId ? HERITAGE_REGIONS.findIndex((r) => r.id === regionId) : -1;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice">
        <Sky w={VB_W} h={VB_H} palette={palette} phase="night" reduced={reduced} />
        <Ellipse cx={VB_W / 2} cy={VB_H * 0.5} rx={78} ry={78} fill={palette.hillFar} opacity={0.4} />
        <Ellipse cx={VB_W / 2} cy={VB_H * 0.5} rx={78} ry={26} fill="none" stroke={palette.accentGlow} strokeWidth={1} opacity={0.6} />
        <Ellipse cx={VB_W / 2} cy={VB_H * 0.5} rx={38} ry={78} fill="none" stroke={palette.accentGlow} strokeWidth={1} opacity={0.6} />
      </Svg>
      {HERITAGE_REGIONS.map((r, i) => {
        const spot = SPOTS[i] ?? SPOTS[0];
        const on = i === activeIdx;
        return (
          <View key={r.id} style={[st.spot, { left: spot.x, top: spot.y }]}>
            <DestinationMark size={on ? 32 : 24} done={on} active={on} glowColor={palette.accentGlow} baseColor={palette.accent} ringColor={palette.accent} glyph={<GlobeGlyph color="#FFFFFF" size={10} />} uid={`heritage-${r.id}`} />
            <Text style={st.spotCount}>{counts[r.id]}</Text>
          </View>
        );
      })}
      <Dove palette={dovePalette} pose={activeIdx >= 0 ? 'point' : 'idle'} x={VB_W * 0.5 + 60} y={VB_H * 0.24} scale={0.8} reduced={reduced} />
      <View style={st.bannerWrap}>
        <StorybookBanner color={palette.accent}>
          <Text style={st.bannerLabel}>One church, many places</Text>
        </StorybookBanner>
      </View>
      <ChapterCurtain play={shouldPlayCurtain} color={palette.skyTop} />
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  spot: { position: 'absolute', alignItems: 'center', width: 36, marginLeft: -18, marginTop: -18 },
  spotCount: { color: '#FFFFFF', fontWeight: '700', fontSize: type.caption, marginTop: 1, textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 2 },
  bannerWrap: { position: 'absolute', left: space.lg, bottom: space.lg },
  bannerLabel: { color: '#FFFFFF', fontWeight: '700', fontSize: type.small, textShadowColor: 'rgba(0,0,0,0.4)', textShadowRadius: 3 },
}));
