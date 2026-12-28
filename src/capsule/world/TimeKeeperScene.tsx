import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../../theme';
import { useReducedMotion } from '../../ui/motion';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * The Time Capsule's own illustrated world (brief: "a beautiful illustrated environment for storing and
 * revisiting personal moments"): a dusk-to-night horizon the letter travels out over, rather than a flat
 * card. Sits behind the existing tiltable envelope (`CapsuleHero`) and the sealing/opening sequences
 * (`SealSequence`/`OpenSequence`) in `CapsuleScreens.tsx`, layered under the existing `Starfield` -- this
 * is only the static sky/horizon/moon, so every ambient animation the Time Capsule already had (the
 * starfield twinkle, the envelope tilt, the seal/open choreography) is unchanged and simply reused on top.
 */
export function TimeKeeperScene({ moonGlow = true }: { moonGlow?: boolean }) {
  const reduced = useReducedMotion();
  const breathe = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(breathe, { toValue: 1, duration: 3400, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
      Animated.timing(breathe, { toValue: 0, duration: 3400, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [reduced, breathe]);
  const glowOpacity = reduced ? 0.55 : breathe.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.65] });
  return (
    <Animated.View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="timeKeeperSky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.sky} stopOpacity={1} />
            <Stop offset="1" stopColor={colors.bg} stopOpacity={1} />
          </LinearGradient>
          <RadialGradient id="timeKeeperMoon" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={colors.gold} stopOpacity={0.5} />
            <Stop offset="1" stopColor={colors.gold} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={320} height={220} fill="url(#timeKeeperSky)" />
        {moonGlow && <AnimatedCircle cx={252} cy={46} r={46} fill="url(#timeKeeperMoon)" opacity={glowOpacity} />}
        {moonGlow && <Circle cx={252} cy={46} r={16} fill={colors.goldDim} opacity={0.85} />}
        {/* a quiet, far horizon -- just enough depth to feel like a place, never competing with the envelope above it */}
        <Path d="M0 180 Q80 158 160 172 T320 164 V220 H0 Z" fill={colors.surfaceHi} opacity={0.5} />
        <Path d="M0 196 Q90 182 180 194 T320 188 V220 H0 Z" fill={colors.surface} opacity={0.8} />
      </Svg>
    </Animated.View>
  );
}
