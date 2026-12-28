import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { serif, space, type } from '../theme';

const FOREST_SOLID = '#17251D';
const GOLD = '#E8CC98';
const IVORY = '#FBF7EF';

/**
 * "A beautiful animated book opening" (brief §1), the very first thing a new user sees — two cover halves
 * part like a book, revealing the first illustrated chapter underneath. Plays once, then calls `onOpen` and
 * unmounts itself; a hard failsafe timeout calls `onOpen` even if the Animated callback chain never fires
 * (the same safeguard the existing end-of-onboarding wordmark reveal already uses), so this can never trap a
 * user on a stuck cover. Instant under Reduce Motion.
 */
export function BookOpening({ reduced, onOpen }: { reduced: boolean; onOpen: () => void }) {
  const open = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) { onOpen(); return; }
    const done = () => onOpen();
    const timer = setTimeout(done, 1800);
    Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(open, { toValue: 1, duration: 760, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
    ]).start(() => { clearTimeout(timer); done(); });
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  const leftX = open.interpolate({ inputRange: [0, 1], outputRange: [0, -1] });
  const rightX = open.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const coverOpacity = open.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, st.wrap, { opacity: coverOpacity }]}>
      <Animated.View style={[StyleSheet.absoluteFill, st.half, st.left, { transform: [{ translateX: leftX.interpolate({ inputRange: [-1, 0], outputRange: [-400, 0] }) }] }]} />
      <Animated.View style={[StyleSheet.absoluteFill, st.half, st.right, { transform: [{ translateX: rightX.interpolate({ inputRange: [0, 1], outputRange: [0, 400] }) }] }]} />
      <Animated.View style={{ opacity: glow, transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] }}>
        <Image source={require('../../assets/icon.png')} style={st.mark} resizeMode="contain" />
        <Text style={st.wordmark}>FaithScroll</Text>
        <Text style={st.hint}>A story, opening…</Text>
      </Animated.View>
    </Animated.View>
  );
}

const st = StyleSheet.create({
  wrap: { zIndex: 20, backgroundColor: FOREST_SOLID, alignItems: 'center', justifyContent: 'center' },
  half: { backgroundColor: FOREST_SOLID, borderColor: GOLD, borderWidth: StyleSheet.hairlineWidth },
  left: { right: '50%' },
  right: { left: '50%' },
  mark: { width: 52, height: 52, alignSelf: 'center', marginBottom: space.sm },
  wordmark: { fontFamily: serif, fontSize: type.title, color: IVORY, fontWeight: '700', textAlign: 'center' },
  hint: { fontFamily: serif, fontStyle: 'italic', fontSize: type.small, color: GOLD, textAlign: 'center', marginTop: space.xs },
});
