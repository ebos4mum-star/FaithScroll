import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';
import { colors } from '../../theme';
import { useReducedMotion } from '../../ui/motion';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

/**
 * Purely decorative "museum entrance" chrome for the Footprints of History hero banner: an illustrated
 * pediment, columns, steps and a pair of soft spotlight beams -- the "beautiful exhibit entrance" the brief
 * asks for, reading as an invitation into the galleries below rather than as evidence itself.
 *
 * This never stands in for, or visually resembles, a real photograph, artifact or manuscript: it is an
 * abstract illustrated facade with no object inside it, and it never carries a caption, title or attribution
 * line the way `AssetImage`/`AttributionLine` do for the real material further down `FootprintsHome`, which
 * this component does not touch. The real featured strip, category/region browsing, grid and every photo,
 * licensing and source line all remain exactly as they render today.
 */
export function MuseumScene() {
  const reduced = useReducedMotion();
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduced) return;
    const a = Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
      Animated.timing(glow, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
    ]));
    a.start();
    return () => a.stop();
  }, [glow, reduced]);

  const columns = [70, 130, 190, 250, 310];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 400 140" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="museumSky" x1="0" y1="1" x2="1" y2="0">
            <Stop offset="0" stopColor={colors.surfaceHi} stopOpacity={1} />
            <Stop offset="1" stopColor={colors.bannerBg} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={400} height={140} fill="url(#museumSky)" />
        {/* soft spotlight beams, breathing gently -- an exhibit-hall feel, never pointed at any one item */}
        <AnimatedRect x={40} y={0} width={40} height={140} fill={colors.gold} opacity={glow.interpolate({ inputRange: [0, 1], outputRange: [0.04, 0.1] })} />
        <AnimatedRect x={320} y={0} width={40} height={140} fill={colors.gold} opacity={glow.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.04] })} />
        {/* pediment */}
        <Polygon points="40,54 200,10 360,54" fill={colors.surface} opacity={0.9} />
        <Polygon points="40,54 200,10 360,54" fill="none" stroke={colors.gold} strokeWidth={1.5} opacity={0.6} />
        {/* entablature */}
        <Rect x={34} y={54} width={332} height={10} fill={colors.surface} opacity={0.9} />
        {/* columns */}
        {columns.map((x) => (
          <Rect key={x} x={x - 7} y={64} width={14} height={62} fill={colors.surface} opacity={0.85} />
        ))}
        {/* steps */}
        <Rect x={16} y={126} width={368} height={6} fill={colors.line} opacity={0.5} />
        <Rect x={28} y={120} width={344} height={6} fill={colors.line} opacity={0.4} />
        {/* an abstract pedestal silhouette between the center columns -- never a real artifact shape */}
        <Path d="M190 118 h20 l-4 -14 h-12 Z" fill={colors.gold} opacity={0.5} />
      </Svg>
    </View>
  );
}
