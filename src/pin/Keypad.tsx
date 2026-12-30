import React, { useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../ui/Icon';
import { colors, lazyStyles, radius, space, type } from '../theme';
import { haptic, useReducedMotion } from '../ui/motion';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'] as const;

function Key({ label, onPress, reduced }: { label: string; onPress: () => void; reduced: boolean }) {
  const scale = useRef(new Animated.Value(1)).current;
  const ripple = useRef(new Animated.Value(0)).current;
  const press = () => {
    haptic('tap');
    if (!reduced) {
      ripple.setValue(0);
      Animated.parallel([
        Animated.sequence([
          Animated.timing(scale, { toValue: 0.9, duration: 70, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.spring(scale, { toValue: 1, friction: 5, tension: 160, useNativeDriver: true }),
        ]),
        Animated.timing(ripple, { toValue: 1, duration: 320, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]).start();
    }
    onPress();
  };
  if (!label) return <View style={st.key} />;
  const isDel = label === 'del';
  return (
    <Pressable onPress={press} accessibilityRole="button" accessibilityLabel={isDel ? 'Delete' : `Digit ${label}`} hitSlop={6} style={st.key}>
      <Animated.View style={[st.keyInner, { transform: [{ scale }] }]}>
        <Animated.View pointerEvents="none" style={[st.ripple, { opacity: ripple.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0] }), transform: [{ scale: ripple.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1.3] }) }] }]} />
        {isDel ? <Icon name="back" size={22} color={colors.text} /> : <Text style={st.keyT}>{label}</Text>}
      </Animated.View>
    </Pressable>
  );
}

/** Custom numeric keypad: spring press, a brief luminous ripple, a tap haptic (reused from src/ui/motion.tsx,
 *  not a new haptics dependency), and touch targets well above the 44pt accessibility minimum. Every key still
 *  works identically under Reduce Motion — only the spring/ripple is skipped, never the input itself. */
export function Keypad({ onDigit, onDelete }: { onDigit: (d: string) => void; onDelete: () => void }) {
  const reduced = useReducedMotion();
  return (
    <View style={st.pad} accessibilityRole="none">
      {KEYS.map((k, i) => (
        <Key key={i} label={k} reduced={reduced} onPress={() => (k === 'del' ? onDelete() : k ? onDigit(k) : undefined)} />
      ))}
    </View>
  );
}

/** Animated PIN progress indicator: each filled dot springs in as a digit lands, and springs back out as one
 *  is deleted. Never shows or exposes the actual digits — only a count. */
export function PinDots({ length, filled, error }: { length: number; filled: number; error?: boolean }) {
  return (
    <View style={st.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length }, (_, i) => <Dot key={i} on={i < filled} error={!!error} />)}
    </View>
  );
}

function Dot({ on, error }: { on: boolean; error: boolean }) {
  const v = useRef(new Animated.Value(on ? 1 : 0)).current;
  const reduced = useReducedMotion();
  React.useEffect(() => {
    if (reduced) { v.setValue(on ? 1 : 0); return; }
    Animated.spring(v, { toValue: on ? 1 : 0, friction: 6, tension: 160, useNativeDriver: true }).start();
  }, [on, reduced, v]);
  // `on`/`error` pick the plain (non-animated) fill color; only scale is driven by Animated, since RN's native
  // driver cannot animate backgroundColor, and this dot never needs to cross-fade between colors.
  return <Animated.View style={[st.dot, error && st.dotErr, on && { backgroundColor: error ? colors.danger : colors.gold }, { transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] }]} />;
}

const st = lazyStyles(() => StyleSheet.create({
  pad: { flexDirection: 'row', flexWrap: 'wrap', width: 288, justifyContent: 'center', gap: space.md, alignSelf: 'center' },
  key: { width: 76, height: 76, alignItems: 'center', justifyContent: 'center' },
  keyInner: { width: 72, height: 72, borderRadius: radius.pill, backgroundColor: colors.surfaceHi, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  ripple: { position: 'absolute', width: 72, height: 72, borderRadius: radius.pill, backgroundColor: colors.gold },
  keyT: { color: colors.text, fontSize: type.display, fontWeight: '600' },
  dots: { flexDirection: 'row', gap: space.md, justifyContent: 'center' },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: colors.gold },
  dotErr: { borderColor: colors.danger },
}));
