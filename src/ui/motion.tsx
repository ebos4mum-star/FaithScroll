import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Vibration, type StyleProp, type ViewStyle } from 'react-native';

/**
 * Motion and touch feedback, kept deliberately small and quiet.
 *  - Every animation here is skipped when the person has asked their device or browser to reduce motion.
 *  - Haptics use only what the platform already provides (no extra library): a short pulse on Android and on browsers that support it.
 *    iOS has no built-in light-tap API in React Native, so nothing is played there rather than a heavy buzz.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled?.().then((v) => alive && setReduced(!!v)).catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (v: boolean) => setReduced(!!v));
    return () => { alive = false; sub?.remove?.(); };
  }, []);
  return reduced;
}

/** True when the person has asked their device to reduce transparency (e.g. for the floating tab bar's glass). */
export function useReduceTransparency(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceTransparencyEnabled?.().then((v) => alive && setReduced(!!v)).catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.('reduceTransparencyChanged', (v: boolean) => setReduced(!!v));
    return () => { alive = false; sub?.remove?.(); };
  }, []);
  return reduced;
}

export type HapticKind = 'tap' | 'success';
const PATTERN: Record<HapticKind, number | number[]> = { tap: 8, success: [0, 10, 60, 14] };
/** Pure decision, exported for tests: which pulse (if any) this platform should play. */
export function hapticPattern(kind: HapticKind, os: string, hasWebVibrate: boolean): number | number[] | null {
  if (os === 'android') return PATTERN[kind];
  if (os === 'web' && hasWebVibrate) return PATTERN[kind];
  return null;
}
export function haptic(kind: HapticKind = 'tap'): void {
  try {
    const nav = (globalThis as { navigator?: { vibrate?: (p: number | number[]) => boolean } }).navigator;
    const p = hapticPattern(kind, Platform.OS, typeof nav?.vibrate === 'function');
    if (p === null) return;
    if (Platform.OS === 'web') nav!.vibrate!(p); else Vibration.vibrate(p as number | number[]);
  } catch { /* feedback is a nicety, never an error */ }
}

/** Gentle fade-and-rise when content arrives. `k` restarts it (for example when the step or panel changes). Instant under Reduce Motion. */
export function FadeIn({ children, k, delay = 0, style, rise = 8, duration = 280 }: { children: React.ReactNode; k?: string | number; delay?: number; style?: StyleProp<ViewStyle>; rise?: number; duration?: number }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) { v.setValue(1); return; }
    v.setValue(0);
    const a = Animated.timing(v, { toValue: 1, duration, delay, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' });
    a.start();
    return () => a.stop();
  }, [k, reduced, v, delay, duration]);
  return <Animated.View style={[{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [rise, 0] }) }] }, style]}>{children}</Animated.View>;
}
