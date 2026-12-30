/**
 * Personal Library redesign (round 2): the shelf view is now a small illustrated *room the user has built*,
 * not a bookshelf backdrop sitting above a flat 3-card grid. The three real collections this screen already
 * routes to (Saved Stories, Saved Prayers, For Your Heart) are each their own dimensional, tappable
 * `DestinationMark` -- the same illustrated-destination primitive every flagship world (`worldkit/scenery`)
 * already uses -- set into the shelf itself, with an original glyph (a scroll, two praying hands, a heart)
 * instead of the app's generic icon set. Nothing below invents content: every glow, badge and dove reaction
 * is read straight from the real `counts` passed in by `SavedScreen` (src/screens/ProfileScreen.tsx) --
 * `done` lights up only once that real collection actually has something saved in it, never decoratively.
 *
 * Reuses the app's one recurring companion character (`Dove`, src/pin/garden/Dove.tsx) and reads window/
 * shelf/lamp/rug colors from the shared adaptive `colors` proxy (src/theme.ts), exactly like this file's
 * previous version -- Light/Dark still repaint it correctly with no separate day/night logic of its own,
 * since a personal reading room has never depended on the real time of day.
 */
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Dove, type DovePalette, type DovePose } from '../../pin/garden/Dove';
import { ChapterCurtain, DestinationMark, useAppIsActive } from '../../worldkit/scenery';
import { colors, radius, space } from '../../theme';

export interface LibraryCounts { stories: number; prayers: number; heart: number }

type ShelfKind = 'stories' | 'prayers' | 'heart';
const SHELF_TINT: Record<ShelfKind, string> = { stories: '#C7A65E', prayers: '#6E9C63', heart: '#B5705A' };
const SHELF_LABEL: Record<ShelfKind, string> = { stories: 'Saved Stories', prayers: 'Saved Prayers', heart: 'For Your Heart' };

/** One original hand-drawn glyph per real collection -- an open scroll, two praying hands, a glowing heart --
 *  parameterized by `size` the same way every other world's glyph function already is (`WaypointGlyph`,
 *  `LandmarkGlyph`, `DestinationGlyph`). */
function ShelfGlyph({ kind, color, size }: { kind: ShelfKind; color: string; size: number }) {
  const s = size;
  switch (kind) {
    case 'stories':
      return <Path d={`M${-s * 0.42} ${-s * 0.32} h${s * 0.84} v${s * 0.62} h${-s * 0.84} Z M${-s * 0.28} ${-s * 0.1} h${s * 0.56} M${-s * 0.28} ${s * 0.08} h${s * 0.4}`} stroke={color} strokeWidth={s * 0.1} strokeLinecap="round" fill="none" />;
    case 'prayers':
      return (
        <>
          <Path d={`M0 ${-s * 0.42} C${s * 0.26} ${-s * 0.1} ${s * 0.18} ${s * 0.22} 0 ${s * 0.4}`} stroke={color} strokeWidth={s * 0.12} strokeLinecap="round" fill="none" />
          <Path d={`M0 ${-s * 0.42} C${-s * 0.26} ${-s * 0.1} ${-s * 0.18} ${s * 0.22} 0 ${s * 0.4}`} stroke={color} strokeWidth={s * 0.12} strokeLinecap="round" fill="none" />
        </>
      );
    case 'heart':
      return <Path d={`M0 ${s * 0.36} C${-s * 0.4} ${s * 0.04} ${-s * 0.32} ${-s * 0.36} 0 ${-s * 0.14} C${s * 0.32} ${-s * 0.36} ${s * 0.4} ${s * 0.04} 0 ${s * 0.36} Z`} fill={color} />;
  }
}

/** Slow, reduced-motion-safe dust motes drifting through the window light -- the room's only ambient movement. */
function Mote({ x, y, r, delay, reduced }: { x: number; y: number; r: number; delay: number; reduced: boolean }) {
  const v = useRef(new Animated.Value(reduced ? 0.35 : 0)).current;
  const appActive = useAppIsActive();
  useEffect(() => {
    if (reduced || !appActive) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(v, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v, reduced, delay, appActive]);
  return (
    <Animated.View style={{ position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: radius.pill, backgroundColor: colors.gold, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.08, 0.4] }) }} />
  );
}

/** This app session's room has already opened once -- a one-shot "the room comes into focus" reveal, guarded
 *  module-scope exactly like every other world's own session flag (`sanctuaryGreetedThisSession`,
 *  `discoverOpenedThisSession`), never replayed on returning to the shelf a second time this session. */
let readingRoomOpenedThisSession = false;

/**
 * The room itself: a window with daylight, a wood-toned bookshelf wall, a reading lamp, a low rug, and three
 * illustrated, tappable shelf-destinations for the three real collections this screen already routes to.
 * `counts` is the only thing allowed to light a shelf or move the dove -- it comes straight from
 * `SavedScreen`'s real saved-item totals, never a placeholder.
 */
export function ReadingRoom({
  counts, reduced, onOpenStories, onOpenPrayers, onOpenHeart, height = 170,
}: { counts: LibraryCounts; reduced: boolean; onOpenStories: () => void; onOpenPrayers: () => void; onOpenHeart: () => void; height?: number }) {
  const savedTotal = counts.stories + counts.prayers + counts.heart;
  const hasContent = savedTotal > 0;
  const allShelvesFilled = counts.stories > 0 && counts.prayers > 0 && counts.heart > 0;

  const [shouldPlayCurtain] = useState(() => {
    if (reduced || readingRoomOpenedThisSession) return false;
    readingRoomOpenedThisSession = true;
    return true;
  });

  // The dove's reaction is read straight off the real shelf state: every real collection holding something
  // (a personal library actually built, not just begun) is the loudest moment (`nuzzle`, a settled, contented
  // return); any real saved item at all earns an attentive `curious`; an empty room leaves the dove `idle`.
  let dovePose: DovePose = 'idle';
  if (allShelvesFilled) dovePose = 'nuzzle';
  else if (hasContent) dovePose = 'curious';

  const shelfY = height - 46;
  const slotXs = [70, 160, 250];
  const kinds: ShelfKind[] = ['stories', 'prayers', 'heart'];
  const shelfCounts: Record<ShelfKind, number> = { stories: counts.stories, prayers: counts.prayers, heart: counts.heart };
  const onOpen: Record<ShelfKind, () => void> = { stories: onOpenStories, prayers: onOpenPrayers, heart: onOpenHeart };

  return (
    <View style={{ height, borderRadius: radius.lg, overflow: 'hidden', marginBottom: space.md }}>
      <Svg width="100%" height={height} viewBox={`0 0 320 ${height}`} preserveAspectRatio="xMidYMid slice">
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
        <Rect x={0} y={0} width={320} height={height} fill="url(#roomWall)" />

        {/* window with a soft daylight pane */}
        <Rect x={18} y={12} width={62} height={70} rx={8} fill="url(#roomWindow)" stroke={colors.line} strokeWidth={2} />
        <Path d="M49 14 V80 M20 47 H78" stroke={colors.line} strokeWidth={2} />

        {/* bookshelf wall: a row of colorful spines standing in as ambient texture behind the real, tappable shelf below */}
        <Path d={`M96 ${shelfY - 42} H300`} stroke={colors.line} strokeWidth={3} strokeLinecap="round" />
        {[
          [100, 20, colors.gold], [124, 26, colors.olive], [154, 16, colors.application],
          [174, 22, colors.gold], [200, 18, colors.olive], [222, 24, colors.application],
          [250, 20, colors.gold], [274, 16, colors.olive],
        ].map(([x, w, fill], i) => (
          <Rect key={`top-${i}`} x={x as number} y={shelfY - 42 - 26} width={w as number} height={26} rx={2} fill={fill as string} opacity={0.4} />
        ))}
        <Path d={`M30 ${shelfY + 4} H300`} stroke={colors.line} strokeWidth={3} strokeLinecap="round" />

        {/* a small reading lamp beside the shelf, lit only once something real is saved */}
        <Path d="M300 96 v12" stroke={colors.textDim} strokeWidth={2} />
        {hasContent && <Circle cx={300} cy={96} r={16} fill="url(#roomLamp)" />}
        <Path d="M288 96 L300 80 L312 96 Z" fill={hasContent ? colors.gold : colors.surfaceHi} opacity={hasContent ? 0.9 : 0.6} />

        {/* a low rug beneath the shelf */}
        <Ellipse cx={160} cy={height - 6} rx={150} ry={6} fill={colors.oliveSoft} opacity={0.6} />
      </Svg>

      <Mote x={70} y={30} r={3} delay={0} reduced={reduced} />
      <Mote x={90} y={54} r={2} delay={700} reduced={reduced} />
      <Mote x={60} y={60} r={2.5} delay={1300} reduced={reduced} />

      <View style={StyleSheet.absoluteFill} pointerEvents="box-none" accessibilityRole="tablist">
        {kinds.map((kind, i) => {
          const count = shelfCounts[kind];
          const done = count > 0;
          const size = 58;
          const xFrac = slotXs[i] / 320, yFrac = shelfY / height;
          return (
            <Pressable
              key={kind}
              onPress={onOpen[kind]}
              accessibilityRole="button"
              accessibilityLabel={`${SHELF_LABEL[kind]}, ${count} saved`}
              hitSlop={10}
              style={[st.hit, { left: `${xFrac * 100}%`, top: `${yFrac * 100}%`, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }]}
            >
              <DestinationMark
                size={size} done={done} active={false}
                glowColor="rgba(199,166,94,0.4)" baseColor={done ? SHELF_TINT[kind] : colors.textFaint}
                ringColor={SHELF_TINT[kind]}
                glyph={<ShelfGlyph kind={kind} color={done ? '#FFFFFF' : colors.surface} size={size * 0.36} />}
              />
            </Pressable>
          );
        })}
      </View>

      <View style={{ position: 'absolute', left: 170, top: height - 108 }}>
        <Dove palette={dovePalette()} pose={dovePose} x={0} y={0} scale={0.85} reduced={reduced} />
      </View>
      <ChapterCurtain play={shouldPlayCurtain} color={colors.surfaceHi} />
    </View>
  );
}

const st = StyleSheet.create({
  hit: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
});

/** The dove's body colors, drawn from this room's own warm palette rather than the PIN garden's -- same
 *  character, a different chapter, same honesty rule as every other reuse of `Dove` in this app. A
 *  function, not a module-level object literal: `colors` is a live proxy over the active scheme, so
 *  freezing it into a plain object at import time would never follow a later Light/Dark switch (the same
 *  pitfall `LibraryArt.tsx`'s `kindStyle` already documents and avoids). */
function dovePalette(): DovePalette {
  return { dove: '#FFFFFF', doveWing: '#E9EDF1', doveBeak: colors.gold, key: colors.gold };
}
