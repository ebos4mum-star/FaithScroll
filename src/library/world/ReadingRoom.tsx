/**
 * Personal Library redesign: an illustrated "reading room" backdrop for the shelf view (brief: "Transform
 * the library into an inviting illustrated personal reading room"). Sits behind the real `CollectionCover`
 * tiles in `SavedScreen` -- this file never renders saved data itself, only the room around it, so the
 * actual bookshelf grid stays a plain, efficient View (no virtualization or search behavior changes here).
 *
 * Reuses the app's one recurring companion character (`Dove`, src/pin/garden/Dove.tsx) rather than
 * inventing a second mascot, and reuses `colors`/`space`/`radius`/`type` from the shared theme rather than a
 * bespoke world palette -- consistent with how `LibraryArt.tsx` already colors this screen's other art.
 * Every lit/perched detail below is driven by the real saved count passed in, never decorative: an empty
 * library is a quiet room; a library with saved things has a warm lamp and a dove settled in to read.
 */
import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Dove, type DovePalette } from '../../pin/garden/Dove';
import { colors, radius, space } from '../../theme';

/** Slow, reduced-motion-safe dust motes drifting through the window light -- the room's only ambient movement. */
function Mote({ x, y, r, delay, reduced }: { x: number; y: number; r: number; delay: number; reduced: boolean }) {
  const v = useRef(new Animated.Value(reduced ? 0.35 : 0)).current;
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(v, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v, reduced, delay]);
  return (
    <Animated.View style={{ position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: radius.pill, backgroundColor: colors.gold, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.08, 0.4] }) }} />
  );
}

/**
 * The room itself: a window with daylight, a wood-toned bookshelf wall, a reading lamp and a low rug, with
 * the dove perched on the shelf. `savedTotal` is the only thing allowed to change what's lit -- it comes
 * straight from `SavedScreen`'s real `counts`, never a placeholder.
 */
export function ReadingRoom({ savedTotal, reduced, height = 118 }: { savedTotal: number; reduced: boolean; height?: number }) {
  const hasContent = savedTotal > 0;
  const dovePose = hasContent ? 'curious' : 'idle';
  return (
    <View style={{ height, borderRadius: radius.lg, overflow: 'hidden', marginBottom: space.md }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height={height} viewBox="0 0 320 118" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="roomWall" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.surfaceHi} />
            <Stop offset="1" stopColor={colors.surface} />
          </LinearGradient>
          <LinearGradient id="roomWindow" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.sky} stopOpacity={0.9} />
            <Stop offset="1" stopColor={colors.dawn} stopOpacity={0.35} />
          </LinearGradient>
          <LinearGradient id="roomLamp" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.gold} stopOpacity={hasContent ? 0.5 : 0.12} />
            <Stop offset="1" stopColor={colors.gold} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={320} height={118} fill="url(#roomWall)" />

        {/* window with a soft daylight pane */}
        <Rect x={18} y={12} width={62} height={70} rx={8} fill="url(#roomWindow)" stroke={colors.line} strokeWidth={2} />
        <Path d="M49 14 V80 M20 47 H78" stroke={colors.line} strokeWidth={2} />

        {/* bookshelf wall: two shelves of colorful spines, standing in for the real collections */}
        <Path d="M96 48 H300" stroke={colors.line} strokeWidth={3} strokeLinecap="round" />
        <Path d="M96 90 H300" stroke={colors.line} strokeWidth={3} strokeLinecap="round" />
        {[
          [100, 20, colors.gold], [124, 26, colors.olive], [154, 16, colors.application],
          [174, 22, colors.gold], [200, 18, colors.olive], [222, 24, colors.application],
          [250, 20, colors.gold], [274, 16, colors.olive],
        ].map(([x, w, fill], i) => (
          <Rect key={`top-${i}`} x={x as number} y={48 - 26} width={w as number} height={26} rx={2} fill={fill as string} opacity={0.5} />
        ))}
        {[
          [100, 18, colors.olive], [122, 24, colors.gold], [150, 20, colors.application],
          [174, 16, colors.olive], [194, 26, colors.gold], [224, 18, colors.application],
          [246, 22, colors.gold], [272, 20, colors.olive],
        ].map(([x, w, fill], i) => (
          <Rect key={`bot-${i}`} x={x as number} y={90 - 28} width={w as number} height={28} rx={2} fill={fill as string} opacity={0.5} />
        ))}

        {/* a small reading lamp on the lower shelf, lit only once something real is saved */}
        <Path d="M36 96 v12" stroke={colors.textDim} strokeWidth={2} />
        {hasContent && <Circle cx={36} cy={96} r={16} fill="url(#roomLamp)" />}
        <Path d="M24 96 L36 80 L48 96 Z" fill={hasContent ? colors.gold : colors.surfaceHi} opacity={hasContent ? 0.9 : 0.6} />

        {/* a low rug beneath the shelf */}
        <Ellipse cx={160} cy={112} rx={140} ry={6} fill={colors.oliveSoft} opacity={0.6} />
      </Svg>

      <Mote x={70} y={30} r={3} delay={0} reduced={reduced} />
      <Mote x={90} y={54} r={2} delay={700} reduced={reduced} />
      <Mote x={60} y={60} r={2.5} delay={1300} reduced={reduced} />

      <View style={{ position: 'absolute', left: 170, top: height - 70 }}>
        <Dove palette={dovePalette()} pose={dovePose} x={0} y={0} scale={0.85} reduced={reduced} />
      </View>
    </View>
  );
}

/** The dove's body colors, drawn from this room's own warm palette rather than the PIN garden's -- same
 *  character, a different chapter, same honesty rule as every other reuse of `Dove` in this app. A
 *  function, not a module-level object literal: `colors` is a live proxy over the active scheme, so
 *  freezing it into a plain object at import time would never follow a later Light/Dark switch (the same
 *  pitfall `LibraryArt.tsx`'s `kindStyle` already documents and avoids). */
function dovePalette(): DovePalette {
  return { dove: colors.surface, doveWing: colors.surfaceHi, doveBeak: colors.gold, key: colors.gold };
}
