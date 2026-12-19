import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { getStores } from '../db/open';
import { isComplete, JOURNEY_STEPS, localDate } from '../daily/journey';
import { dayStreak } from '../daily/streak';
import { Icon } from '../ui/Icon';
import { colors, lazyStyles, radius, space, type } from '../theme';

/** Today's Daily Faith status from the existing local progress table. */
export function useDailyStatus(version: number): { label: string; done: boolean } {
  const [s, setS] = useState({ label: 'Today’s Five Minutes', done: false });
  useEffect(() => {
    let alive = true;
    getStores().then(async (st) => ({ d: await st.library.getDay(localDate()), days: await st.library.listDays(365) })).then(({ d, days }) => {
      if (!alive) return;
      const streak = dayStreak(days, localDate()).current;
      const base = streak > 0 ? `Today · ${streak}-day streak` : 'Today’s Five Minutes';
      if (!d) return setS({ label: base, done: false });
      if (isComplete(d.steps)) return setS({ label: streak > 0 ? `Done · ${streak}-day streak` : 'Done today', done: true });
      const n = JOURNEY_STEPS.filter((x) => d.steps[x]).length;
      setS({ label: n ? `Continue · ${n}/5` : base, done: false });
    }).catch(() => {});
    return () => { alive = false; };
  }, [version]);
  return s;
}

/** A small, always-visible way into Five Minutes with God from the video feed. */
export function DailyChip({ onPress, version }: { onPress: () => void; version: number }) {
  const s = useDailyStatus(version);
  return (
    <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Daily Faith: ${s.label}`} style={({ pressed }) => [st.chip, s.done && st.chipDone, pressed && { opacity: 0.8 }]}>
      <Icon name={s.done ? 'check' : 'daily'} size={13} color={colors.onGold} />
      <Text style={st.text}>{s.label}</Text>
    </Pressable>
  );
}

/** The prominent version, shown while the feed has no video to offer. */
export function DailyHero({ onPress, version }: { onPress: () => void; version: number }) {
  const s = useDailyStatus(version);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Open Five Minutes with God. ${s.label}`} style={({ pressed }) => [st.hero, pressed && { opacity: 0.85 }]}>
      <Icon name={s.done ? 'check' : 'daily'} size={20} color={colors.onGold} />
      <Text style={st.heroText}>{s.done ? 'Five Minutes with God · done today' : s.label === 'Today’s Five Minutes' ? 'Start today’s Five Minutes with God' : `Five Minutes with God · ${s.label}`}</Text>
    </Pressable>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  chip: { position: 'absolute', top: 3, right: space.md, zIndex: 5, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.gold, borderRadius: radius.pill, paddingHorizontal: space.md, height: 26 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.gold, borderRadius: radius.pill, paddingHorizontal: space.xl, minHeight: 52, marginTop: space.md, marginBottom: space.sm },
  heroText: { color: colors.onGold, fontSize: type.body, fontWeight: '800' },
  chipDone: { opacity: 0.75 },
  text: { color: colors.onGold, fontSize: type.caption, fontWeight: '800' },
}));
