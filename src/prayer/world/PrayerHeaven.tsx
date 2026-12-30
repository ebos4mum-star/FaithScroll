import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg from 'react-native-svg';
import { Dove, type DovePose } from '../../pin/garden/Dove';
import { Sky, Hills, Mist, CelebrationBurst, useAppIsActive, type WorldPalette } from '../../worldkit/scenery';
import { worldPalette } from '../../worldkit/palette';
import { ritualPhase } from '../../companion/timeOfDay';
import { colors, radius } from '../../theme';

/**
 * A small illustrated sky above the Prayer experience — the same `worldkit` sky/hills grammar every other
 * flagship world now shares (real device time of day, via `ritualPhase()`), standing in for what used to be
 * a plain `ScreenTitle` banner. Purely a quiet backdrop above the three real panes (My Prayers / Prayer Wall /
 * Answered Prayers) — it never sits behind or competes with the prayer composer itself (that stays the
 * existing `SanctumScene`, untouched) or the list below it.
 *
 * The dove's pose and the one-shot celebration are both read straight from real counts passed in by the
 * caller — never decorative on their own: `hasOpen` (something still being carried), `justAnswered` (a real
 * answered-prayer transition, not merely "some requests exist"), and `empty` (the list truly has nothing yet).
 */
export function PrayerHeaven({ hasOpen, hasAnswered, empty, justAnswered, reduced, width, height = 108 }: {
  hasOpen: boolean; hasAnswered: boolean; empty: boolean; justAnswered: boolean; reduced: boolean; width: number; height?: number;
}) {
  const phase = ritualPhase();
  const palette: WorldPalette = worldPalette(phase, { accent: colors.gold, accentGlow: 'rgba(199,166,94,0.5)' });
  const w = Math.max(width, 1), h = height;
  const groundY = h * 0.82;

  let pose: DovePose = 'idle';
  if (justAnswered) pose = 'cheer';
  else if (empty) pose = 'greet';
  else if (hasOpen) pose = 'think';
  else if (hasAnswered) pose = 'nuzzle';

  const bob = useRef(new Animated.Value(0)).current;
  const appActive = useAppIsActive();
  useEffect(() => {
    if (reduced || !appActive) return;
    const a = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
      Animated.timing(bob, { toValue: 0, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
    ]));
    a.start();
    return () => a.stop();
  }, [bob, reduced, appActive]);
  const doveY = reduced ? h * 0.42 : bob.interpolate({ inputRange: [0, 1], outputRange: [h * 0.4, h * 0.46] });

  return (
    <View style={{ width: w, height: h, borderRadius: radius.lg, overflow: 'hidden' }}>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <Sky w={w} h={h} palette={palette} phase={phase} reduced={reduced} />
        <Hills w={w} h={h} palette={palette} />
      </Svg>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={StyleSheet.absoluteFill}>
        <Mist w={w} baseY={groundY} palette={palette} reduced={reduced} />
      </Svg>
      <Dove palette={{ dove: '#FFFFFF', doveWing: palette.hillFar, doveBeak: palette.accent, key: palette.accent }} pose={pose} x={w * 0.5} y={doveY as unknown as number} scale={0.85} reduced={reduced} />
      <View pointerEvents="none" style={{ position: 'absolute', left: w * 0.5, top: h * 0.42 }}>
        <CelebrationBurst play={!reduced && justAnswered} color={palette.accent} size={140} />
      </View>
    </View>
  );
}
