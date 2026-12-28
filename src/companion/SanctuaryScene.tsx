import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Ellipse } from 'react-native-svg';
import { Dove, type DovePose } from '../pin/garden/Dove';
import { Sky, Hills, Mist, WindingPath, DestinationMark, ChapterCurtain, CelebrationBurst } from '../worldkit/scenery';
import { LandmarkGlyph, LANDMARK_TINT, type LandmarkId } from './world/glyphs';
import type { RitualPhase } from '../daily/path/types';
import { sanctuaryPalette, sanctuaryWorldPalette } from './palette';
import { colors, serif, space, type } from '../theme';

/** A real number's reveal: counts up only when the already-loaded real value actually changes (never on first
 *  mount, so a 0 placeholder never visibly animates before real data arrives) — the same spirit as the
 *  Spiritual Companion's existing `useCountUp` (ProfileScreen.tsx), reimplemented locally here so this scene
 *  stays self-contained and doesn't reach into that screen's private helpers. */
function useRealCount(value: number, reduced: boolean): number {
  const [display, setDisplay] = useState(value);
  const prev = useRef<number | null>(null);
  const anim = useRef(new Animated.Value(value)).current;
  useEffect(() => {
    if (prev.current === null) { prev.current = value; setDisplay(value); return; }
    if (value === prev.current) return;
    const from = prev.current;
    prev.current = value;
    if (reduced) { setDisplay(value); return; }
    anim.setValue(from);
    const id = anim.addListener(({ value: v }) => setDisplay(Math.round(v)));
    Animated.timing(anim, { toValue: value, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(() => anim.removeListener(id));
    return () => anim.removeListener(id);
  }, [value, reduced, anim]);
  return display;
}

const LANDMARK_ORDER: LandmarkId[] = ['capsule', 'prayers', 'reflections', 'daily', 'scripture', 'history', 'passport', 'achievements'];

interface LandmarkPoint { id: LandmarkId; x: number; y: number }

/** Entering the sanctuary and a real new achievement being earned are both one-shot, session-scoped moments —
 *  module scope exactly like `curtainPlayedDates` in `src/daily/path/JourneyScene.tsx`, reset only on relaunch,
 *  never replayed on re-render or on navigating back into the sanctuary a second time this session. */
let sanctuaryGreetedThisSession = false;

/**
 * The Spiritual Companion's flagship illustrated world — a personal garden sanctuary built from the same
 * shared `worldkit` primitives (Sky/Hills/Mist/WindingPath/DestinationMark/ChapterCurtain/CelebrationBurst)
 * every flagship experience now draws from, so this reads as the same illustrated atlas as Daily Faith's
 * journey path rather than a second, unrelated art direction. The eight real destinations this tab already
 * routes to (`onDailyFaith`/`onScripture`/`onPrayers`/`onReflections`/`onHistory`/`onPassport`/
 * `onAchievements`/`onCapsule`) are each their own illustrated `DestinationMark` with an original hand-drawn
 * glyph — never the app's generic icon set — walking the recurring dove between them with pose logic tied to
 * real state. Every glow, every number shown and every navigation target is read straight from already-loaded
 * real state (`streak`/`counts`/`stamps`/`earned`/`continueJourneyTitle`); nothing here is decorative or
 * invented. `earned` is nullable on purpose — `null` means "not loaded yet", which is what lets the one real
 * achievement-earned celebration below tell "the real count just increased" apart from "the real count just
 * finished loading on a cold start" (see the `earnedRef` effect).
 */
export function SanctuaryScene({
  phase, reduced, width, height,
  streak, counts, stamps, earned, continueJourneyTitle,
  onDailyFaith, onScripture, onPrayers, onReflections, onHistory, onPassport, onAchievements, onCapsule,
}: {
  phase: RitualPhase; reduced: boolean; width: number; height: number;
  streak: { current: number; doneToday: boolean; total: number };
  counts: { reflections: number; prayers: number; history: number; capsules: number };
  stamps: number; earned: number | null; continueJourneyTitle: string | null;
  onDailyFaith: () => void; onScripture: () => void; onPrayers: () => void; onReflections: () => void;
  onHistory: () => void; onPassport: () => void; onAchievements: () => void; onCapsule: () => void;
}) {
  const dovePalette = sanctuaryPalette(phase);
  const world = sanctuaryWorldPalette(phase);
  const w = Math.max(width, 1), h = Math.max(height, 1);
  const groundY = h * 0.66;

  const points: LandmarkPoint[] = useMemo(() => LANDMARK_ORDER.map((id, i) => ({
    id,
    x: w * 0.08 + i * ((w * 0.84) / (LANDMARK_ORDER.length - 1)),
    y: groundY + Math.sin(i * 1.9) * (h * 0.07),
  })), [w, groundY, h]);
  const by = (id: LandmarkId) => points.find((p) => p.id === id)!;
  const pathD = points.reduce((d, pt, i) => (i === 0 ? `M${pt.x} ${pt.y}` : `${d} Q${(points[i - 1].x + pt.x) / 2} ${pt.y + (i % 2 === 0 ? 16 : -16)} ${pt.x} ${pt.y}`), '');

  const stampsDisplay = useRealCount(stamps, reduced);
  const earnedDisplay = useRealCount(earned ?? 0, reduced);
  const historyDisplay = useRealCount(counts.history, reduced);

  const dailyLit = streak.doneToday;
  const scriptureLit = !!continueJourneyTitle;
  const prayersLit = counts.prayers > 0;
  const reflectionsLit = counts.reflections > 0;
  const capsuleLit = counts.capsules > 0;
  const historyLit = historyDisplay > 0;
  const passportLit = stampsDisplay > 0;
  const achievementsLit = earnedDisplay > 0;
  const lit: Record<LandmarkId, boolean> = {
    capsule: capsuleLit, prayers: prayersLit, reflections: reflectionsLit, daily: dailyLit,
    scripture: scriptureLit, history: historyLit, passport: passportLit, achievements: achievementsLit,
  };

  // A real achievement just being earned (the real count rising while the sanctuary is already loaded, not
  // merely finishing its first real fetch) is the one moment loud enough for `cheer` — see this component's
  // doc comment for why `earned` is nullable. Resets itself once the one-shot burst below has played out, so
  // the dove settles back into its ordinary cascade rather than celebrating forever.
  const earnedRef = useRef<number | null>(null);
  const [justEarned, setJustEarned] = useState(false);
  useEffect(() => {
    if (earned === null) return;
    if (earnedRef.current === null) { earnedRef.current = earned; return; }
    if (earned > earnedRef.current) {
      earnedRef.current = earned;
      setJustEarned(true);
      const t = setTimeout(() => setJustEarned(false), 1800);
      return () => clearTimeout(t);
    }
    earnedRef.current = earned;
  }, [earned]);

  // First real entry into the sanctuary this app session: a one-shot `ChapterCurtain` reveal and a `greet`
  // from the dove, exactly once, never replayed on navigating back in from a sub-screen a second time.
  const [justOpened] = useState(() => {
    const first = !sanctuaryGreetedThisSession;
    sanctuaryGreetedThisSession = true;
    return first;
  });

  // The dove always sits wherever today's real state makes most relevant, never anywhere decorative: a fresh
  // achievement outranks everything (`cheer`); the day's own shrine visit is the next loudest (`celebrate`);
  // an in-progress journey earns a gentle `point` toward it; an untouched destination earns `curious`; and
  // once everything has been visited at least once, the dove simply `nuzzle`s in for a quiet, settled return.
  let dovePose: DovePose = 'idle';
  let doveTarget = by('daily');
  const untouched = LANDMARK_ORDER.find((id) => !lit[id] && id !== 'daily');
  if (justEarned) { dovePose = 'cheer'; doveTarget = by('achievements'); }
  else if (justOpened) { dovePose = 'greet'; doveTarget = by('daily'); }
  else if (dailyLit) { dovePose = 'celebrate'; doveTarget = by('daily'); }
  else if (continueJourneyTitle) { dovePose = 'point'; doveTarget = by('scripture'); }
  else if (untouched) { dovePose = 'curious'; doveTarget = by(untouched); }
  else if (streak.current > 0) { dovePose = 'nuzzle'; doveTarget = by('daily'); }

  const doveX = useRef(new Animated.Value(doveTarget.x)).current;
  const doveY = useRef(new Animated.Value(doveTarget.y - 30)).current;
  useEffect(() => {
    if (reduced) { doveX.setValue(doveTarget.x); doveY.setValue(doveTarget.y - 30); return; }
    Animated.parallel([
      Animated.timing(doveX, { toValue: doveTarget.x, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.timing(doveY, { toValue: doveTarget.y - 30, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doveTarget.x, doveTarget.y, reduced]);

  const label = (id: LandmarkId): string => {
    switch (id) {
      case 'daily': return dailyLit ? `Daily Faith, visited today, ${streak.current} ${streak.current === 1 ? 'day' : 'days'} walking together` : 'Daily Faith, begin today\u2019s five minutes';
      case 'scripture': return scriptureLit ? `Walk Through the Bible, continue ${continueJourneyTitle}` : `Walk Through the Bible, ${stamps} ${stamps === 1 ? 'place' : 'places'} explored so far`;
      case 'prayers': return `Prayer history, ${counts.prayers} ${counts.prayers === 1 ? 'prayer' : 'prayers'} kept`;
      case 'reflections': return `Personal reflections, ${counts.reflections} written`;
      case 'history': return `Journey history, ${historyDisplay} ${historyDisplay === 1 ? 'session' : 'sessions'} kept`;
      case 'passport': return `My Biblical Passport, ${stampsDisplay} ${stampsDisplay === 1 ? 'place' : 'places'} explored`;
      case 'achievements': return `Achievements, ${earnedDisplay} earned`;
      case 'capsule': return `Spiritual Time Capsule, ${counts.capsules} ${counts.capsules === 1 ? 'letter' : 'letters'} sealed`;
    }
  };

  const onPress = (id: LandmarkId) => {
    switch (id) {
      case 'daily': return onDailyFaith();
      case 'scripture': return onScripture();
      case 'prayers': return onPrayers();
      case 'reflections': return onReflections();
      case 'history': return onHistory();
      case 'passport': return onPassport();
      case 'achievements': return onAchievements();
      case 'capsule': return onCapsule();
    }
  };

  return (
    <View style={{ width: w, height: h }} accessibilityLabel="Your spiritual companion, a personal garden sanctuary">
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <Sky w={w} h={h} palette={world} phase={phase} reduced={reduced} />
        <Hills w={w} h={h} palette={world} />
        <WindingPath d={pathD} palette={world} />
      </Svg>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={StyleSheet.absoluteFill}>
        <Mist w={w} baseY={groundY + h * 0.14} palette={world} reduced={reduced} />
      </Svg>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={StyleSheet.absoluteFill} pointerEvents="none">
        {points.map((pt, i) => (
          <Ellipse key={i} cx={pt.x} cy={pt.y + 16} rx={22} ry={7} fill={world.groundShadow} opacity={0.18} />
        ))}
      </Svg>

      <View style={StyleSheet.absoluteFill} pointerEvents="box-none" accessibilityRole="tablist">
        {points.map((p) => {
          const done = lit[p.id];
          const active = p.id === doveTarget.id;
          const size = active ? 54 : 46;
          return (
            <Pressable
              key={p.id}
              onPress={() => onPress(p.id)}
              accessibilityRole="button"
              accessibilityLabel={label(p.id)}
              hitSlop={12}
              style={[st.hit, { left: p.x - size / 2, top: p.y - size / 2, width: size, height: size }]}
            >
              <DestinationMark
                size={size} done={done} active={active}
                glowColor={world.accentGlow} baseColor={done ? LANDMARK_TINT[p.id] : world.pathEdge} ringColor={LANDMARK_TINT[p.id]}
                glyph={<LandmarkGlyph id={p.id} color={done ? '#FFFFFF' : world.hillNear} size={size * 0.38} />}
              />
            </Pressable>
          );
        })}
      </View>

      <Dove palette={dovePalette} pose={dovePose} x={doveX} y={doveY} reduced={reduced} />
      <View pointerEvents="none" style={{ position: 'absolute', left: by('achievements').x, top: by('achievements').y - 30 }}>
        <CelebrationBurst play={!reduced && justEarned} color={world.accent} size={170} />
      </View>
      <ChapterCurtain play={!reduced && justOpened} color={world.skyMid} />

      <View style={st.sloganWrap} pointerEvents="none">
        <Text style={[st.slogan, phase === 'evening' || phase === 'night' ? st.sloganLight : st.sloganDark]}>You never walk alone.</Text>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  hit: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  sloganWrap: { position: 'absolute', left: space.md, bottom: space.sm },
  slogan: { fontFamily: serif, fontStyle: 'italic', fontSize: type.body },
  sloganDark: { color: colors.text },
  sloganLight: { color: '#F3ECE0' },
});
