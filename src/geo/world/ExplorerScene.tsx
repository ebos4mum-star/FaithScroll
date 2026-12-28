import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { colors } from '../../theme';
import { useReducedMotion } from '../../ui/motion';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * Purely decorative "explorer's map corner" chrome for the Interactive Bible Geography hero banner.
 *
 * This is navigational storytelling dressing ONLY: a hand-drawn compass rose, a dotted "exploration trail"
 * and two small scouting flags, none of which plot a real coordinate, a real place name or a real certainty
 * label. Every actual geographic fact -- real latitude/longitude, real pin positions, real certainty
 * colors/icons/labels -- lives exclusively in `BibleMap` and `GeoPlaceDetail` further down `GeoMapScreen`,
 * which this component never touches. Nothing here is captioned, scaled or styled to resemble a surveyed
 * route or an authentic historical map, so it can never be mistaken for the real schematic position plot
 * below it (the brief's "decorative adventure maps must remain clearly distinct from real geography").
 *
 * Self-contained in a fixed `viewBox` (not measured via `onLayout` like the stateful PIN/Daily Faith scenes)
 * because this is a one-shot ambient backdrop with no state to drive it -- it simply stretches to fill
 * whatever hero box the caller gives it.
 */
export function ExplorerScene() {
  const reduced = useReducedMotion();
  const dash = useRef(new Animated.Value(0)).current;
  const twinkle = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduced) return;
    const a = Animated.loop(Animated.timing(dash, { toValue: 1, duration: 2600, easing: Easing.linear, useNativeDriver: false }));
    a.start();
    return () => a.stop();
  }, [dash, reduced]);

  useEffect(() => {
    if (reduced) return;
    const a = Animated.loop(Animated.sequence([
      Animated.timing(twinkle, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
      Animated.timing(twinkle, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
    ]));
    a.start();
    return () => a.stop();
  }, [twinkle, reduced]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 400 140" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="explorerSky" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.bannerBg} stopOpacity={1} />
            <Stop offset="1" stopColor={colors.oliveSoft} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={400} height={140} fill="url(#explorerSky)" />
        {/* faint parchment grid, deliberately coarser than the real map's own lat/long grid below */}
        {[28, 56, 84, 112].map((y) => (
          <Line key={`h${y}`} x1={0} y1={y} x2={400} y2={y} stroke={colors.line} strokeWidth={1} opacity={0.18} />
        ))}
        {[80, 160, 240, 320].map((x) => (
          <Line key={`v${x}`} x1={x} y1={0} x2={x} y2={140} stroke={colors.line} strokeWidth={1} opacity={0.14} />
        ))}
        {/* dotted exploration trail -- an illustrated invitation to explore, never a real route */}
        <AnimatedPath
          d="M24 108 Q112 70 200 86 T376 42"
          stroke={colors.gold}
          strokeWidth={2}
          strokeDasharray="1,10"
          strokeLinecap="round"
          fill="none"
          opacity={0.75}
          strokeDashoffset={reduced ? 0 : dash.interpolate({ inputRange: [0, 1], outputRange: [0, -22] })}
        />
        {/* two small scouting flags marking stops along the illustrated trail */}
        <Path d="M112 70 v-20" stroke={colors.text} strokeWidth={1.5} opacity={0.55} />
        <Path d="M112 50 l13 5.5 l-13 5.5 Z" fill={colors.gold} opacity={0.9} />
        <Path d="M300 58 v-18" stroke={colors.text} strokeWidth={1.5} opacity={0.55} />
        <Path d="M300 40 l12 5 l-12 5 Z" fill={colors.olive} opacity={0.9} />
        {/* compass rose, a storybook instrument rather than a real bearing indicator */}
        <Circle cx={344} cy={96} r={22} fill="none" stroke={colors.gold} strokeWidth={1.5} opacity={0.85} />
        <Path d="M344 78 L349 96 L344 114 L339 96 Z" fill={colors.gold} opacity={0.9} />
        <AnimatedCircle cx={344} cy={96} r={2.6} fill={colors.text} opacity={twinkle.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] })} />
      </Svg>
    </View>
  );
}
