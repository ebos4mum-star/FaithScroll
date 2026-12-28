import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { colors } from '../../theme';
import { useReducedMotion } from '../../ui/motion';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * Purely decorative "illustrated globe" chrome shown in the Christianity Around the World hero only when no
 * region photograph is selected yet (the plain gradient fallback this replaces). A schematic globe with
 * latitude/longitude guide lines and a few soft glowing points standing in generically for "many communities,
 * many places" -- it never claims to mark any specific real city, and it is replaced outright by the real,
 * rights-cleared regional photograph (`AssetImage`/`regionHeroAsset`) the moment one is available, exactly as
 * `HeritageHome` already does today. The region carousel, timeline, every site's authentic photograph,
 * historical claims and source line are untouched by this component.
 */
export function GlobeScene() {
  const reduced = useReducedMotion();
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduced) return;
    const a = Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
      Animated.timing(glow, { toValue: 0, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
    ]));
    a.start();
    return () => a.stop();
  }, [glow, reduced]);

  const glowOp = glow.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] });
  const dots: { x: number; y: number }[] = [
    { x: 160, y: 86 }, { x: 220, y: 70 }, { x: 250, y: 120 }, { x: 130, y: 130 }, { x: 190, y: 150 },
  ];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 400 230" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="globeSky" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.oliveSoft} stopOpacity={1} />
            <Stop offset="1" stopColor={colors.bannerBg} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={400} height={230} fill="url(#globeSky)" />
        {/* faint starfield */}
        {Array.from({ length: 16 }, (_, i) => (
          <Circle key={i} cx={(i * 53 + 20) % 400} cy={(i * 37 + 12) % 60} r={1.2} fill={colors.text} opacity={0.3} />
        ))}
        {/* schematic globe */}
        <Circle cx={200} cy={115} r={78} fill={colors.surfaceHi} opacity={0.5} />
        <Circle cx={200} cy={115} r={78} fill="none" stroke={colors.gold} strokeWidth={1.5} opacity={0.6} />
        <Ellipse cx={200} cy={115} rx={78} ry={26} fill="none" stroke={colors.line} strokeWidth={1} opacity={0.5} />
        <Ellipse cx={200} cy={115} rx={38} ry={78} fill="none" stroke={colors.line} strokeWidth={1} opacity={0.5} />
        <Path d="M122 115 H278" stroke={colors.line} strokeWidth={1} opacity={0.5} />
        <Path d="M200 37 V193" stroke={colors.line} strokeWidth={1} opacity={0.5} />
        {/* a handful of soft glowing points standing in for "many communities", never a real coordinate */}
        {dots.map((d, i) => (
          <AnimatedCircle key={i} cx={d.x} cy={d.y} r={3.2} fill={colors.gold} opacity={i % 2 === 0 ? glowOp : 0.7} />
        ))}
      </Svg>
    </View>
  );
}
