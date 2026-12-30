import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Dove } from '../pin/garden/Dove';
import { getScheme, radius } from '../theme';
import { sanctumPalette } from './palette';
import { useAppIsActive } from '../worldkit/scenery';

/**
 * A small illustrated "reading nook" banner shared by every private writing/reading surface (Personal
 * reflections, Saved prayers, and the private "My Prayers" journal): a round window, a shelf of books, a
 * candle, and the recurring dove resting quietly nearby. Replaces a plain `ScreenTitle` + blank space with
 * one consistent, modest illustrated world for the whole "Prayer and Reflection" family of screens.
 *
 * `calm` freezes every ambient motion (the flame stays lit but stops flickering, the dove stops blinking)
 * -- passed `true` by callers exactly while the person is actively typing or editing, per the brief's "do
 * not animate excessively while users are typing, reading or praying". It is not the same as `reduced`
 * (Reduce Motion, which is calm all the time); a caller may be calm only sometimes.
 */
export function SanctumScene({ reduced, calm = false, height = 112 }: { reduced: boolean; calm?: boolean; height?: number }) {
  const scheme = getScheme();
  const p = sanctumPalette(scheme);
  const appActive = useAppIsActive();
  const running = !reduced && !calm && appActive;
  const w = 320, h = height;

  const flicker = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!running) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(flicker, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
      Animated.timing(flicker, { toValue: 0, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [running, flicker]);
  const flameScale = running ? flicker.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.06] }) : 1;
  const glowOpacity = running ? flicker.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0.85] }) : 0.7;

  const windowCx = w * 0.78, windowCy = h * 0.4, windowR = h * 0.34;
  const candleX = w * 0.3, candleY = h * 0.86;
  const doveX = useRef(new Animated.Value(w * 0.5)).current;
  const doveY = useRef(new Animated.Value(h * 0.3)).current;

  return (
    <View style={[st.wrap, { height: h }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        <Defs>
          <LinearGradient id="sanctumWall" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={p.wallTop} />
            <Stop offset="1" stopColor={p.wallBottom} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={w} height={h} rx={radius.lg} fill="url(#sanctumWall)" />
        {/* round window, a soft glow onto the room */}
        <Circle cx={windowCx} cy={windowCy} r={windowR * 1.5} fill={p.windowGlowSoft} />
        <Circle cx={windowCx} cy={windowCy} r={windowR} fill={p.windowGlow} />
        <Path d={`M${windowCx} ${windowCy - windowR} L${windowCx} ${windowCy + windowR} M${windowCx - windowR} ${windowCy} L${windowCx + windowR} ${windowCy}`} stroke={p.shelfDark} strokeWidth={1.4} opacity={0.5} />
        {/* shelf with a few quiet books */}
        <Rect x={w * 0.52} y={h * 0.78} width={w * 0.3} height={5} fill={p.shelfDark} rx={2} />
        {[0, 1, 2].map((i) => (
          <Rect key={i} x={w * 0.54 + i * 9} y={h * 0.6} width={7} height={h * 0.18} rx={1.5} fill={p.book[i % p.book.length]} />
        ))}
        {/* candle, softly lighting the page */}
        <Ellipse cx={candleX} cy={candleY + 10} rx={16} ry={9} fill={p.shelf} opacity={0.5} />
        <Rect x={candleX - 6} y={candleY - 22} width={12} height={24} rx={3} fill={p.candleBody} />
        <Path d={`M${candleX} ${candleY - 22} v-4`} stroke={p.candleWick} strokeWidth={1.4} />
        <Circle cx={candleX} cy={candleY - 28} r={10} fill={p.flameGlow} />
      </Svg>
      <Animated.View style={{ position: 'absolute', left: candleX - 17, top: candleY - 36, opacity: glowOpacity, transform: [{ scale: flameScale }] }}>
        <Svg width={14} height={14} viewBox="0 0 14 14">
          <Path d="M7 0 C9 4 11 6 9 10 C8 12 6 12 5 10 C3 6 5 4 7 0 Z" fill={p.flame} />
          <Path d="M7 4 C8 6 9 7 8 9 C7.5 10 6.5 10 6 9 C5 7 6 6 7 4 Z" fill={p.flameCore} />
        </Svg>
      </Animated.View>
      <Dove palette={p} pose="idle" x={doveX} y={doveY} scale={0.72} reduced={!running} />
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { width: '100%', overflow: 'hidden', borderRadius: radius.lg },
});
