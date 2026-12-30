import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { colors } from '../../theme';
import { useReducedMotion } from '../../ui/motion';
import { Sky, Hills, Mist, useAppIsActive } from '../../worldkit/scenery';
import { worldPalette } from '../../worldkit/palette';
import { ritualPhase } from '../../companion/timeOfDay';
import { Dove, type DovePose } from '../../pin/garden/Dove';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * The Time Capsule's own illustrated world: a night-leaning horizon the letter travels out over, now drawn
 * from the same shared `worldkit` sky/hills grammar every other flagship world uses (real device time of
 * day, via `ritualPhase()`) -- so Time Capsule reads as the same illustrated atlas as Daily Faith, the
 * Spiritual Companion and For Your Heart, at its own place and hour, rather than a fourth unrelated sky.
 * Its own personality stays: the warm moon glow (a vessel carrying something out past the horizon) and the
 * recurring dove, posed only from real capsule state the caller passes in (`doveState`) -- never decorative
 * on its own. Sits behind the existing tiltable envelope (`CapsuleHero`) and the sealing/opening sequences
 * (`SealSequence`/`OpenSequence`) in `CapsuleScreens.tsx`, layered under the existing `Starfield` -- every
 * ambient animation the Time Capsule already had (the starfield twinkle, the envelope tilt, the seal/open
 * choreography) is unchanged and simply reused on top. `doveState` is omitted entirely during the
 * sealing/opening sequences so nothing here competes with their own tightly-choreographed flap/seal/flash.
 */
export function TimeKeeperScene({ moonGlow = true, doveState }: { moonGlow?: boolean; doveState?: 'empty' | 'sealed' | 'ready' | 'opened' }) {
  const reduced = useReducedMotion();
  const phase = ritualPhase();
  const palette = worldPalette(phase, { accent: colors.gold, accentGlow: 'rgba(199,166,94,0.5)' });
  const breathe = useRef(new Animated.Value(0)).current;
  const appActive = useAppIsActive();
  useEffect(() => {
    if (reduced || !appActive) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(breathe, { toValue: 1, duration: 3400, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
      Animated.timing(breathe, { toValue: 0, duration: 3400, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [reduced, breathe, appActive]);
  const glowOpacity = reduced ? 0.55 : breathe.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.65] });

  let pose: DovePose = 'idle';
  if (doveState === 'ready') pose = 'point';
  else if (doveState === 'opened') pose = 'nuzzle';
  else if (doveState === 'empty') pose = 'curious';
  else if (doveState === 'sealed') pose = 'think';

  return (
    <Animated.View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice">
        <Sky w={320} h={220} palette={palette} phase={phase} reduced={reduced} />
        <Hills w={320} h={220} palette={palette} />
        <Defs>
          <RadialGradient id="timeKeeperMoon" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={colors.gold} stopOpacity={0.5} />
            <Stop offset="1" stopColor={colors.gold} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        {moonGlow && <AnimatedCircle cx={252} cy={46} r={46} fill="url(#timeKeeperMoon)" opacity={glowOpacity} />}
        {moonGlow && <Circle cx={252} cy={46} r={16} fill={colors.goldDim} opacity={0.85} />}
      </Svg>
      <Svg width="100%" height="100%" viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        <Mist w={320} baseY={184} palette={palette} reduced={reduced} />
      </Svg>
      {doveState && <Dove palette={{ dove: '#FFFFFF', doveWing: palette.hillFar, doveBeak: palette.accent, key: palette.accent }} pose={pose} x={70} y={70} scale={0.8} reduced={reduced} />}
    </Animated.View>
  );
}
