import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, type PressableProps, Vibration, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';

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

/** Shared press feedback for rows, menu items and pill/CTA buttons: a quick, subtle scale-down on touch,
 *  springing back on release. Replaces one-off `({ pressed }) => pressed && { opacity: ... }` styling so every
 *  tappable surface in the app feels the same. Skips the animation (but keeps the tap itself) under Reduce
 *  Motion, since a scale change is still motion. `haptic` defaults to a tap pulse on press; pass `null` for
 *  rows where the sheet's own action (e.g. `haptic('success')`) already provides one, so it isn't doubled. */
export function PressableScale({ style, onPressIn, onPressOut, onPress, haptic: hapticKind = 'tap', scale = 0.96, children, ...rest }: PressableProps & { style?: StyleProp<ViewStyle>; scale?: number; haptic?: HapticKind | null; children?: React.ReactNode }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(1)).current;
  const animateTo = (toValue: number) => {
    if (reduced) return;
    Animated.timing(v, { toValue, duration: 110, easing: Easing.out(Easing.quad), useNativeDriver: Platform.OS !== 'web' }).start();
  };
  return (
    <Pressable
      onPressIn={(e) => { animateTo(scale); onPressIn?.(e); }}
      onPressOut={(e) => { animateTo(1); onPressOut?.(e); }}
      onPress={(e) => { if (hapticKind) haptic(hapticKind); onPress?.(e); }}
      {...rest}
    >
      <Animated.View style={[style, { transform: [{ scale: v }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

/**
 * Shared sliding-indicator logic for a horizontal row of tabs: measures each tab's real on-screen layout via
 * `onLayout`, then glides a position+width pair to the selected tab instead of snapping, so switching tabs
 * reads as one continuous motion. Falls back to an instant jump under Reduce Motion, or before every tab has
 * reported its layout once. One place for the feel every tab strip in the app shares (first used by the
 * Heritage/Scripture/Prayer sheet, then Discover's facet row) instead of each screen re-deriving it.
 */
/**
 * A quiet spring entrance for a sheet's content, layered on top of whatever native presentation (Modal's own
 * `animationType="slide"`) already wraps it -- shared by `BottomSheet` and `InfoSheet` (Animation 2.0 Round 1,
 * brief §3C/§3E "coordinated sheet-opening transitions" / "fluid sheet expansion") so every bottom sheet in the
 * app gets the same feel from one place, not a re-derived animation per screen. Fires once per mount, which
 * for a sheet whose content only renders while `visible` is true means once per open -- it never delays the
 * sheet's own content from being interactive, only how it visually settles in. Instant under Reduce Motion.
 */
export function useSheetEntrance() {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) { v.setValue(1); return; }
    const a = Animated.spring(v, { toValue: 1, friction: 9, tension: 60, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [reduced, v]);
  return { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] };
}

export function useSlidingIndicator(selectedKey: string, keyCount: number) {
  const reduced = useReducedMotion();
  const layouts = useRef<Record<string, { x: number; width: number }>>({});
  const indicatorX = useRef(new Animated.Value(0)).current;
  const indicatorW = useRef(new Animated.Value(0)).current;
  const [ready, setReady] = useState(false);
  const moveTo = useCallback((k: string, animate: boolean) => {
    const l = layouts.current[k];
    if (!l) return;
    if (!animate || reduced) { indicatorX.setValue(l.x); indicatorW.setValue(l.width); return; }
    Animated.parallel([
      Animated.timing(indicatorX, { toValue: l.x, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.timing(indicatorW, { toValue: l.width, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
    ]).start();
  }, [indicatorX, indicatorW, reduced]);
  useEffect(() => { if (ready) moveTo(selectedKey, true); }, [selectedKey, ready, moveTo]);
  const onLayoutFor = useCallback((k: string) => (e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    layouts.current[k] = { x, width };
    if (!ready && Object.keys(layouts.current).length >= keyCount) { setReady(true); moveTo(selectedKey, false); }
  }, [ready, keyCount, moveTo, selectedKey]);
  return { indicatorX, indicatorW, ready, onLayoutFor };
}
