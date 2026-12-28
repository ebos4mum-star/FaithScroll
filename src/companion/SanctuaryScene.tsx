import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Dove, type DovePose } from '../pin/garden/Dove';
import type { RitualPhase } from '../daily/path/types';
import { sanctuaryPalette } from './palette';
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

type LandmarkId = 'capsule' | 'reflections' | 'prayers' | 'daily' | 'scripture' | 'history' | 'passport' | 'achievements';

interface LandmarkPoint { id: LandmarkId; x: number; y: number }

/**
 * The Spiritual Companion's "home" view: a single illustrated garden sanctuary (path, pond, lanterns, a
 * shrine, a stone archway, a signpost, a tree and a sealed chest) standing in for the real destinations this
 * tab already routes to — every glow and every number shown is read straight from already-loaded real state
 * (`streak`/`counts`/`stamps`/`earned`/`continueJourneyId`), never a decorative or invented value. Tapping a
 * landmark calls exactly the same real navigation this tab already performed from its old dashboard layout.
 */
export function SanctuaryScene({
  phase, reduced, width, height,
  streak, counts, stamps, earned, continueJourneyTitle,
  onDailyFaith, onScripture, onPrayers, onReflections, onHistory, onPassport, onAchievements, onCapsule,
}: {
  phase: RitualPhase; reduced: boolean; width: number; height: number;
  streak: { current: number; doneToday: boolean; total: number };
  counts: { reflections: number; prayers: number; history: number; capsules: number };
  stamps: number; earned: number; continueJourneyTitle: string | null;
  onDailyFaith: () => void; onScripture: () => void; onPrayers: () => void; onReflections: () => void;
  onHistory: () => void; onPassport: () => void; onAchievements: () => void; onCapsule: () => void;
}) {
  const palette = sanctuaryPalette(phase);
  const w = Math.max(width, 1), h = Math.max(height, 1);
  const groundY = h * 0.74;

  const points: LandmarkPoint[] = [
    { id: 'capsule', x: w * 0.06, y: groundY + 10 },
    { id: 'prayers', x: w * 0.17, y: groundY - 30 },
    { id: 'reflections', x: w * 0.26, y: groundY - 6 },
    { id: 'daily', x: w * 0.4, y: groundY - 44 },
    { id: 'scripture', x: w * 0.55, y: groundY - 4 },
    { id: 'history', x: w * 0.68, y: groundY - 24 },
    { id: 'passport', x: w * 0.82, y: groundY - 4 },
    { id: 'achievements', x: w * 0.95, y: groundY + 8 },
  ];
  const by = (id: LandmarkId) => points.find((p) => p.id === id)!;

  const stampsDisplay = useRealCount(stamps, reduced);
  const earnedDisplay = useRealCount(earned, reduced);
  const historyDisplay = useRealCount(counts.history, reduced);

  // The dove sits wherever today's real state makes most relevant, and never anywhere decorative:
  // finished today's Five Minutes -> resting at the shrine, celebrating; a journey in progress -> curious at
  // the archway; otherwise idle at the shrine, inviting today's visit.
  let dovePose: DovePose = 'idle';
  let doveTarget = by('daily');
  if (streak.doneToday) { dovePose = 'celebrate'; doveTarget = by('daily'); }
  else if (continueJourneyTitle) { dovePose = 'curious'; doveTarget = by('scripture'); }
  else if (streak.current > 0) { dovePose = 'flutter'; doveTarget = by('daily'); }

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

  const pathD = points.reduce((d, pt, i) => (i === 0 ? `M${pt.x} ${groundY}` : `${d} Q${(points[i - 1].x + pt.x) / 2} ${groundY + (i % 2 === 0 ? 12 : -12)} ${pt.x} ${groundY}`), '');

  const dailyLit = streak.doneToday;
  const dailyWarm = streak.current > 0;
  const scriptureLit = !!continueJourneyTitle;
  const prayersLit = counts.prayers > 0;
  const reflectionsLit = counts.reflections > 0;
  const capsuleLit = counts.capsules > 0;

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
        <Defs>
          <LinearGradient id="sanctuarySky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={palette.skyTop} />
            <Stop offset="1" stopColor={palette.skyBottom} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={w} height={h} rx={22} fill="url(#sanctuarySky)" />
        <Circle cx={w * 0.12} cy={h * 0.18} r={15} fill={palette.sunMoon} opacity={0.95} />
        <Circle cx={w * 0.12} cy={h * 0.18} r={26} fill={palette.sunMoonGlow} />
        {(phase === 'evening' || phase === 'night') && Array.from({ length: 12 }, (_, i) => (
          <Circle key={i} cx={(i * 47 + 20) % w} cy={(i * 19 + 6) % (h * 0.4)} r={1.1} fill={palette.star} opacity={0.85} />
        ))}
        <Path d={`M0 ${h * 0.58} Q${w * 0.25} ${h * 0.46} ${w * 0.55} ${h * 0.52} T${w} ${h * 0.48} V${h} H0 Z`} fill={palette.groundFar} opacity={0.9} />
        <Path d={`M0 ${h * 0.68} Q${w * 0.3} ${h * 0.58} ${w * 0.6} ${h * 0.64} T${w} ${h * 0.6} V${h} H0 Z`} fill={palette.groundNear} />

        {/* pond, between the lanterns and the shrine */}
        <Ellipse cx={w * 0.4} cy={groundY + 18} rx={w * 0.08} ry={8} fill={palette.water} />
        <Ellipse cx={w * 0.38} cy={groundY + 15} rx={w * 0.03} ry={2.4} fill={palette.waterHighlight} opacity={0.8} />

        <Path d={pathD} stroke={palette.pathEdge} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.5} />
        <Path d={pathD} stroke={palette.path} strokeWidth={5} fill="none" strokeLinecap="round" />

        {/* flowers scattered along the near ground */}
        {[0.15, 0.28, 0.46, 0.6, 0.76, 0.9].map((fx, i) => (
          <Circle key={i} cx={w * fx} cy={groundY + 20 + (i % 2) * 6} r={2.6} fill={[palette.flowerA, palette.flowerB, palette.flowerC][i % 3]} opacity={0.85} />
        ))}

        {/* capsule: a small sealed chest */}
        {(() => { const p = by('capsule');
          return (
            <React.Fragment>
              <Rect x={p.x - 12} y={p.y - 8} width={24} height={14} rx={3} fill={palette.woodDark} />
              <Rect x={p.x - 12} y={p.y - 12} width={24} height={6} rx={3} fill={palette.woodLight} />
              <Circle cx={p.x} cy={p.y - 6} r={capsuleLit ? 3.4 : 2.4} fill={capsuleLit ? palette.lanternLit : palette.stone} opacity={capsuleLit ? 1 : 0.6} />
            </React.Fragment>
          );
        })()}

        {/* twin lanterns: prayer and reflection */}
        {(() => { const p = by('prayers');
          return (
            <React.Fragment>
              <Path d={`M${p.x} ${p.y - 20} v20`} stroke={palette.woodDark} strokeWidth={2} />
              {prayersLit && <Circle cx={p.x} cy={p.y - 20} r={10} fill={palette.lanternGlow} />}
              <Ellipse cx={p.x} cy={p.y - 20} rx={6} ry={8} fill={prayersLit ? palette.lanternLit : palette.lanternUnlit} />
            </React.Fragment>
          );
        })()}
        {(() => { const p = by('reflections');
          return (
            <React.Fragment>
              <Path d={`M${p.x} ${p.y - 16} v16`} stroke={palette.woodDark} strokeWidth={2} />
              {reflectionsLit && <Circle cx={p.x} cy={p.y - 16} r={9} fill={palette.lanternGlow} />}
              <Ellipse cx={p.x} cy={p.y - 16} rx={5.5} ry={7} fill={reflectionsLit ? palette.lanternLit : palette.lanternUnlit} />
            </React.Fragment>
          );
        })()}

        {/* daily faith: a small stone shrine with a flame that warms as the real streak grows */}
        {(() => { const p = by('daily');
          const flame = dailyLit ? palette.shrineFlame : dailyWarm ? palette.shrineFlameDim : palette.shrineEmber;
          return (
            <React.Fragment>
              {dailyLit && <Circle cx={p.x} cy={p.y - 18} r={18} fill={palette.stoneGlow} />}
              <Rect x={p.x - 14} y={p.y} width={28} height={16} rx={3} fill={palette.stone} />
              <Path d={`M${p.x} ${p.y - 24} C${p.x + 7} ${p.y - 10} ${p.x + 5} ${p.y - 2} ${p.x} ${p.y} C${p.x - 5} ${p.y - 2} ${p.x - 7} ${p.y - 10} ${p.x} ${p.y - 24} Z`} fill={flame} />
            </React.Fragment>
          );
        })()}

        {/* scripture: a stone archway into Walk Through the Bible */}
        {(() => { const p = by('scripture');
          return (
            <React.Fragment>
              {scriptureLit && <Circle cx={p.x} cy={p.y - 16} r={20} fill={palette.stoneGlow} />}
              <Rect x={p.x - 16} y={p.y - 28} width={8} height={28} rx={2} fill={palette.stone} />
              <Rect x={p.x + 8} y={p.y - 28} width={8} height={28} rx={2} fill={palette.stone} />
              <Path d={`M${p.x - 16} ${p.y - 28} Q${p.x} ${p.y - 44} ${p.x + 16} ${p.y - 28}`} stroke={palette.stone} strokeWidth={8} fill="none" strokeLinecap="round" />
              {scriptureLit && <Ellipse cx={p.x} cy={p.y - 16} rx={7} ry={11} fill={palette.lanternGlow} />}
            </React.Fragment>
          );
        })()}

        {/* journey history: a small cairn of stacked stones, one layer glowing warm per real past session (capped) */}
        {(() => { const p = by('history');
          const lit = Math.min(historyDisplay, 3);
          return (
            <React.Fragment>
              <Ellipse cx={p.x} cy={p.y + 6} rx={13} ry={5} fill={lit > 0 ? palette.stoneGlow : 'transparent'} />
              <Ellipse cx={p.x} cy={p.y + 2} rx={11} ry={6} fill={lit >= 1 ? palette.lanternLit : palette.stone} opacity={lit >= 1 ? 0.95 : 0.8} />
              <Ellipse cx={p.x} cy={p.y - 7} rx={8} ry={5} fill={lit >= 2 ? palette.lanternLit : palette.stone} opacity={lit >= 2 ? 0.95 : 0.7} />
              <Ellipse cx={p.x} cy={p.y - 14} rx={5} ry={4} fill={lit >= 3 ? palette.lanternLit : palette.stone} opacity={lit >= 3 ? 0.95 : 0.6} />
            </React.Fragment>
          );
        })()}

        {/* passport: a signpost whose real stamp count becomes small flags */}
        {(() => { const p = by('passport');
          return (
            <React.Fragment>
              <Path d={`M${p.x} ${p.y - 26} v26`} stroke={palette.woodDark} strokeWidth={2.4} />
              {Array.from({ length: Math.min(stampsDisplay, 4) }, (_, i) => (
                <Rect key={i} x={p.x + 2} y={p.y - 26 + i * 7} width={10} height={5} fill={palette.lanternLit} opacity={0.9} />
              ))}
              {stampsDisplay === 0 && <Rect x={p.x + 2} y={p.y - 26} width={10} height={5} fill={palette.stone} opacity={0.7} />}
            </React.Fragment>
          );
        })()}

        {/* achievements + personal record: a tree whose fireflies are the real earned count */}
        {(() => { const p = by('achievements');
          return (
            <React.Fragment>
              <Path d={`M${p.x} ${p.y - 6} v18`} stroke={palette.treeTrunk} strokeWidth={4} />
              <Circle cx={p.x} cy={p.y - 20} r={16} fill={palette.treeLeaf} />
              <Circle cx={p.x - 10} cy={p.y - 12} r={10} fill={palette.treeLeafDark} />
              {Array.from({ length: Math.min(earnedDisplay, 6) }, (_, i) => (
                <Circle key={i} cx={p.x - 14 + (i % 3) * 14} cy={p.y - 28 + Math.floor(i / 3) * 14} r={2} fill={palette.lanternLit} opacity={0.95} />
              ))}
            </React.Fragment>
          );
        })()}
      </Svg>

      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {points.map((p) => (
          <Pressable
            key={p.id}
            onPress={() => onPress(p.id)}
            accessibilityRole="button"
            accessibilityLabel={label(p.id)}
            hitSlop={12}
            style={[st.hit, { left: p.x - 26, top: p.y - 32 }]}
          />
        ))}
      </View>

      <Dove palette={palette} pose={dovePose} x={doveX} y={doveY} reduced={reduced} />

      <View style={st.sloganWrap} pointerEvents="none">
        <Text style={[st.slogan, phase === 'evening' || phase === 'night' ? st.sloganLight : st.sloganDark]}>You never walk alone.</Text>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  hit: { position: 'absolute', width: 52, height: 64 },
  sloganWrap: { position: 'absolute', left: space.md, bottom: space.sm },
  slogan: { fontFamily: serif, fontStyle: 'italic', fontSize: type.body },
  sloganDark: { color: colors.text },
  sloganLight: { color: '#F3ECE0' },
});
