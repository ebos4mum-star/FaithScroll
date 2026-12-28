import React, { useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Dove } from '../../pin/garden/Dove';
import type { Scheme } from '../../theme';
import { radius, space } from '../../theme';
import { environmentFamilyFor, environmentPaletteFor } from './environments';
import { FamilySilhouettes } from './Silhouettes';

const VB_W = 400, VB_H = 150;

/**
 * A journey's own illustrated completion backdrop (docs: "journey completion scenes") -- the same environment
 * family that journey's cover and adventure path already used, with the recurring dove resting in its
 * `celebrate` pose. Purely decorative chrome around the real, unchanged completion text in
 * `WalkThrough.tsx`'s `JourneyCompletion` (place/certainty counts, never re-derived here).
 */
export function CompletionScene({ journeyId, scheme, reduced }: { journeyId: string; scheme: Scheme; reduced: boolean }) {
  const family = environmentFamilyFor(journeyId);
  const p = environmentPaletteFor(family, scheme);
  const groundY = VB_H * 0.68;
  const doveX = useRef(new Animated.Value(VB_W * 0.5)).current;
  const doveY = useRef(new Animated.Value(groundY - 50)).current;
  const gradId = `compSky-${journeyId}-${scheme}`;
  return (
    <View style={st.wrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={p.skyTop} />
            <Stop offset="1" stopColor={p.skyBottom} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={VB_W} height={VB_H} fill={`url(#${gradId})`} />
        <Circle cx={VB_W * 0.5} cy={VB_H * 0.22} r={20} fill={p.accentGlow} />
        <Circle cx={VB_W * 0.5} cy={VB_H * 0.22} r={12} fill={p.sunMoon} />
        <Path d={`M0 ${VB_H * 0.62} Q${VB_W * 0.3} ${VB_H * 0.5} ${VB_W * 0.6} ${VB_H * 0.56} T${VB_W} ${VB_H * 0.52} V${VB_H} H0 Z`} fill={p.groundFar} opacity={0.9} />
        <Path d={`M0 ${VB_H * 0.74} Q${VB_W * 0.3} ${VB_H * 0.64} ${VB_W * 0.6} ${VB_H * 0.7} T${VB_W} ${VB_H * 0.66} V${VB_H} H0 Z`} fill={p.groundNear} />
        <FamilySilhouettes family={family} p={p} w={VB_W} h={VB_H} groundY={groundY} />
      </Svg>
      <Dove palette={p} pose="celebrate" x={doveX} y={doveY} reduced={reduced} />
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { height: 110, borderRadius: radius.lg, overflow: 'hidden', marginBottom: space.sm },
});
