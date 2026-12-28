import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { colors } from '../../theme';
import { useReducedMotion } from '../../ui/motion';

/**
 * Purely decorative "village" chrome for Life in Bible Times: illustrated flat-roofed homes, a well and a
 * palm tree -- a thematic daily-life backdrop, not a depiction of any one real place, family or artifact.
 * Deliberately generic/schematic (no claimed town, no claimed century) since the 20 real topics below (and
 * their own authentic Footprints of History photographs, where matched) carry the actual historical content;
 * this only sets a storybook mood behind the chapter grid.
 */
export function CultureScene() {
  const reduced = useReducedMotion();
  const sway = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduced) return;
    const a = Animated.loop(Animated.sequence([
      Animated.timing(sway, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
      Animated.timing(sway, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
    ]));
    a.start();
    return () => a.stop();
  }, [sway, reduced]);

  const frondTilt = sway.interpolate({ inputRange: [0, 1], outputRange: ['-4deg', '4deg'] });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 400 140" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="cultureSky" x1="1" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.oliveSoft} stopOpacity={1} />
            <Stop offset="1" stopColor={colors.surfaceHi} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={400} height={140} fill="url(#cultureSky)" />
        <Circle cx={340} cy={32} r={16} fill={colors.gold} opacity={0.35} />
        <Rect x={0} y={108} width={400} height={32} fill={colors.line} opacity={0.3} />
        {/* two simple flat-roofed homes */}
        <Rect x={30} y={78} width={64} height={32} fill={colors.surface} opacity={0.85} />
        <Rect x={30} y={78} width={64} height={6} fill={colors.gold} opacity={0.5} />
        <Rect x={52} y={92} width={16} height={18} fill={colors.oliveSoft} opacity={0.9} />
        <Rect x={110} y={66} width={50} height={44} fill={colors.surface} opacity={0.8} />
        <Rect x={110} y={66} width={50} height={6} fill={colors.gold} opacity={0.45} />
        {/* a well */}
        <Ellipse cx={226} cy={104} rx={18} ry={7} fill={colors.surfaceHi} opacity={0.9} />
        <Rect x={208} y={92} width={36} height={14} fill={colors.line} opacity={0.6} />
        <Path d="M212 92 L218 72 M240 92 L234 72 M218 72 H234" stroke={colors.textFaint} strokeWidth={2} fill="none" opacity={0.6} />
        {/* a palm tree trunk; its fronds are the separate animated overlay below, swaying gently */}
        <Path d="M306 110 V70" stroke={colors.textFaint} strokeWidth={3} opacity={0.7} />
      </Svg>
      <Animated.View style={{ position: 'absolute', left: '72%', top: '40%', transform: [{ rotate: frondTilt }] }}>
        <Svg width={60} height={40} viewBox="0 0 60 40">
          <Path d="M10 30 Q0 14 18 6" stroke={colors.olive} strokeWidth={3.5} strokeLinecap="round" fill="none" opacity={0.85} />
          <Path d="M10 30 Q18 12 36 10" stroke={colors.olive} strokeWidth={3.5} strokeLinecap="round" fill="none" opacity={0.85} />
          <Path d="M10 30 Q24 24 44 26" stroke={colors.olive} strokeWidth={3.5} strokeLinecap="round" fill="none" opacity={0.85} />
        </Svg>
      </Animated.View>
    </View>
  );
}

/** A slimmer strip of the same village motif, used as a quiet decorative header band on `TopicDetail` --
 * never covering or replacing the topic's own icon/summary/body, just a thin illustrated accent above it. */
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
