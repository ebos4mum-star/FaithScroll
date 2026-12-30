import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { getScheme } from '../../theme';
import { useReducedMotion } from '../../ui/motion';
import { Dove } from '../../pin/garden/Dove';
import { useAppIsActive } from '../../worldkit/scenery';
import { familyPalette, FAMILY_TONE, type EnvironmentFamily } from './families';

/**
 * One reusable illustrated backdrop family for every "For Your Heart" world (storybook redesign) — a sky
 * gradient, two silhouette layers with a couple of elements distinctive to that family (never the same
 * garden/hills/trees on every screen), and a handful of drifting specks. Used in two sizes:
 *  - `variant="tile"`: a small rounded card background for the ExploreTopics/FeaturedHeart grids.
 *  - `variant="backdrop"`: a calm, mostly-static full-bleed scene behind the topic landing and the guided
 *    reading surfaces — ambient motion is deliberately minimal there (brief: "do not animate excessively
 *    while reading or praying"), and switched off entirely under Reduce Motion.
 * Ambient motion amplitude is further damped for `hushed` families (grief, heartbreak, uncertainty, ...) so
 * heavier topics never read as playful (brief: "do not make serious emotional experiences overly playful").
 */
export function EnvironmentScene({ family, variant = 'tile', width, height, showDove = false, style }: {
  family: EnvironmentFamily; variant?: 'tile' | 'backdrop'; width: number; height: number; showDove?: boolean; style?: object;
}) {
  const reduced = useReducedMotion();
  const scheme = getScheme();
  const p = familyPalette(family, scheme);
  const tone = FAMILY_TONE[family];
  const w = Math.max(width, 1), h = Math.max(height, 1);
  const groundY = h * (variant === 'tile' ? 0.78 : 0.74);
  const ampScale = tone === 'hushed' ? 0.4 : tone === 'calm' ? 0.7 : 1;

  const drift = useRef(new Animated.Value(0)).current;
  const appActive = useAppIsActive();
  useEffect(() => {
    if (reduced || !appActive || variant === 'tile') { drift.setValue(0); return; }
    const period = 5200;
    const a = Animated.loop(Animated.sequence([
      Animated.timing(drift, { toValue: 1, duration: period, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(drift, { toValue: 0, duration: period, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    a.start();
    return () => a.stop();
  }, [reduced, variant, drift, appActive]);
  const driftX = drift.interpolate({ inputRange: [0, 1], outputRange: [0, 6 * ampScale] });

  const gradId = `heartSky-${family}-${variant}`;
  const specks = Array.from({ length: variant === 'tile' ? 4 : 10 }, (_, i) => ({
    x: ((i * 37 + 11) % 100) / 100 * w,
    y: ((i * 23 + 7) % 60) / 100 * h,
    r: 1 + ((i * 7) % 3) * 0.5,
  }));

  return (
    <View pointerEvents="none" style={[{ width: w, height: h, overflow: 'hidden' }, style]}>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <Defs>
          <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={p.skyTop} />
            <Stop offset="1" stopColor={p.skyBottom} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={w} height={h} rx={variant === 'tile' ? 16 : 0} fill={`url(#${gradId})`} />
        <Ellipse cx={w * 0.78} cy={h * 0.22} rx={w * 0.22} ry={h * 0.22} fill={p.horizonGlow} opacity={0.55} />
        {specks.map((sp, i) => <Circle key={i} cx={sp.x} cy={sp.y} r={sp.r} fill={p.speck} opacity={p.speckOpacity} />)}
        <FamilySilhouette family={family} w={w} h={h} groundY={groundY} p={p} />
        <Rect x={0} y={groundY} width={w} height={h - groundY} fill={p.ground} opacity={0.9} />
      </Svg>
      {showDove && variant === 'backdrop' && (
        <Animated.View style={{ position: 'absolute', right: w * 0.08, top: h * 0.1, opacity: 0.92, transform: [{ translateX: driftX }] }}>
          <Dove palette={{ dove: p.dove, doveWing: p.doveWing, doveBeak: p.doveBeak, key: p.accent }} pose={tone === 'hushed' ? 'idle' : 'tilt'} x={0} y={0} scale={0.7} reduced={reduced} />
        </Animated.View>
      )}
    </View>
  );
}

/** The one or two silhouette elements that make each family visually distinct (brief: "avoid the exact same
 *  garden, hills, trees and layout on every screen" / "each experience must have its own personality"). */
function FamilySilhouette({ family, w, h, groundY, p }: { family: EnvironmentFamily; w: number; h: number; groundY: number; p: ReturnType<typeof familyPalette> }) {
  switch (family) {
    case 'mistyShore':
      return (
        <>
          <Path d={`M0,${groundY} Q${w * 0.25},${groundY - h * 0.04} ${w * 0.5},${groundY} T${w},${groundY - h * 0.02} V${h} H0 Z`} fill={p.silhouetteFar} opacity={0.5} />
          <Path d={`M0,${h * 0.9} q${w * 0.1},${-6} ${w * 0.2},0 q${w * 0.1},6 ${w * 0.2},0 q${w * 0.1},${-6} ${w * 0.2},0 q${w * 0.1},6 ${w * 0.2},0 q${w * 0.1},${-6} ${w * 0.2},0`} stroke={p.silhouetteNear} strokeWidth={2} fill="none" opacity={0.7} />
        </>
      );
    case 'quietHollow':
      return (
        <>
          <Path d={`M${w * 0.74},${groundY} C${w * 0.7},${groundY - h * 0.22} ${w * 0.78},${groundY - h * 0.3} ${w * 0.76},${groundY - h * 0.42}`} stroke={p.silhouetteNear} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Path d={`M${w * 0.76},${groundY - h * 0.3} q${-w * 0.05},${-6} ${-w * 0.08},${-2}`} stroke={p.silhouetteNear} strokeWidth={2} fill="none" strokeLinecap="round" />
          <Circle cx={w * 0.25} cy={groundY - h * 0.08} r={h * 0.025} fill={p.accent} opacity={0.8} />
        </>
      );
    case 'climbingTrail':
      return (
        <>
          <Path d={`M0,${groundY} L${w * 0.3},${groundY - h * 0.26} L${w * 0.52},${groundY - h * 0.1} L${w * 0.78},${groundY - h * 0.3} L${w},${groundY} Z`} fill={p.silhouetteFar} opacity={0.75} />
          <Path d={`M${w * 0.1},${groundY} Q${w * 0.3},${groundY - h * 0.06} ${w * 0.5},${groundY - h * 0.02} T${w * 0.9},${groundY - h * 0.04}`} stroke={p.accent} strokeWidth={2} strokeDasharray="1 5" fill="none" opacity={0.8} />
        </>
      );
    case 'twinOrchard':
      return (
        <>
          <Path d={`M${w * 0.32},${groundY} L${w * 0.32},${groundY - h * 0.2}`} stroke={p.silhouetteNear} strokeWidth={3} strokeLinecap="round" />
          <Ellipse cx={w * 0.32} cy={groundY - h * 0.28} rx={w * 0.09} ry={h * 0.1} fill={p.silhouetteFar} opacity={0.85} />
          <Path d={`M${w * 0.6},${groundY} L${w * 0.6},${groundY - h * 0.26}`} stroke={p.silhouetteNear} strokeWidth={3} strokeLinecap="round" />
          <Ellipse cx={w * 0.6} cy={groundY - h * 0.35} rx={w * 0.1} ry={h * 0.11} fill={p.silhouetteFar} opacity={0.85} />
        </>
      );
    case 'highlandDawn':
      return (
        <>
          <Rect x={w * 0.24} y={groundY - h * 0.3} width={w * 0.04} height={h * 0.3} fill={p.silhouetteNear} opacity={0.85} />
          <Rect x={w * 0.72} y={groundY - h * 0.3} width={w * 0.04} height={h * 0.3} fill={p.silhouetteNear} opacity={0.85} />
          <Path d={`M${w * 0.22},${groundY - h * 0.3} Q${w * 0.5},${groundY - h * 0.42} ${w * 0.78},${groundY - h * 0.3}`} stroke={p.silhouetteNear} strokeWidth={3} fill="none" opacity={0.85} />
          {Array.from({ length: 5 }, (_, i) => {
            const ang = (-150 + i * 30) * (Math.PI / 180);
            const cx = w * 0.5, cy = groundY - h * 0.3;
            return <Path key={i} d={`M${cx + Math.cos(ang) * 6},${cy + Math.sin(ang) * 6} L${cx + Math.cos(ang) * (h * 0.14)},${cy + Math.sin(ang) * (h * 0.14)}`} stroke={p.accent} strokeWidth={2} opacity={0.7} strokeLinecap="round" />;
          })}
        </>
      );
    case 'harborTown':
      return (
        <>
          {[0.1, 0.3, 0.5, 0.68, 0.86].map((fx, i) => (
            <Rect key={i} x={w * fx} y={groundY - h * (0.08 + (i % 2) * 0.06)} width={w * 0.1} height={h * (0.08 + (i % 2) * 0.06)} fill={p.silhouetteFar} opacity={0.8} />
          ))}
          <Circle cx={w * 0.86} cy={groundY - h * 0.2} r={3} fill={p.accent} opacity={0.9} />
        </>
      );
    case 'sunlitMeadow':
    default:
      return (
        <>
          <Circle cx={w * 0.78} cy={h * 0.2} r={h * 0.09} fill={p.accent} opacity={0.95} />
          <Path d={`M0,${groundY} Q${w * 0.25},${groundY - h * 0.08} ${w * 0.5},${groundY} T${w},${groundY - h * 0.05} V${h} H0 Z`} fill={p.silhouetteFar} opacity={0.85} />
        </>
      );
  }
}
