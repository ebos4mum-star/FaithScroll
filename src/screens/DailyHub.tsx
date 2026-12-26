import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DailyFaithScreen } from './DailyFaithScreen';
import { PrayerScreen } from './PrayerScreen';
import { JourneyTab } from './ProfileScreen';
import { getStores } from '../db/open';
import { localDate } from '../daily/journey';
import { dayStreak } from '../daily/streak';
import { session, type DailySeg } from '../state/session';
import { Icon } from '../ui/Icon';
import { Pill, ScreenTitle } from '../ui/kit';
import { colors, lazyStyles, space, type } from '../theme';

const SEGS: [DailySeg, string][] = [['today', 'Today'], ['prayer', 'Prayer'], ['journey', 'Journey']];

/** The Daily Faith tab: Today (Five Minutes with God), Prayer (your prayer list and the community wall) and Journey (streak, reflections, history). */
export function DailyHub({ seg: segProp, muted, onMutedChange, onOpenPost, onChanged, onOpenScripture, onDiscover, onReturnToSaved, version }: { seg?: DailySeg; muted: boolean; onMutedChange: (m: boolean) => void; onOpenPost: (id: string) => void; onChanged: () => void; onOpenScripture: (reference: string) => void; onDiscover: () => void; onReturnToSaved?: () => void; version: number }) {
  const [seg, setSegState] = useState<DailySeg>(segProp ?? session.dailySeg);
  const setSeg = (s: DailySeg) => { session.dailySeg = s; setSegState(s); };
  useEffect(() => { if (segProp) setSeg(segProp); }, [segProp]);
  const [streak, setStreak] = useState(0);
  useEffect(() => { getStores().then((s) => s.library.listDays(365)).then((d) => setStreak(dayStreak(d, localDate()).current)).catch(() => {}); }, [version, seg]);
  return (
    <View style={{ flex: 1 }}>
      <View style={st.head}>
        <ScreenTitle title="Daily Faith" right={streak > 0 ? <View style={st.streak} accessibilityLabel={`${streak}-day streak`}><Icon name="daily" size={14} color={colors.gold} /><Text style={st.streakT}>{streak}-day streak</Text></View> : undefined} />
        <View style={st.segs} accessibilityRole="tablist">{SEGS.map(([id, label]) => <Pill key={id} label={label} on={seg === id} onPress={() => setSeg(id)} a11y={`Daily Faith ${label}`} />)}</View>
      </View>
      {seg === 'today' && <DailyFaithScreen active muted={muted} onMutedChange={onMutedChange} onOpenPost={onOpenPost} onChanged={onChanged} onOpenScripture={onOpenScripture} onOpenPrayer={() => setSeg('prayer')} onOpenJourney={() => setSeg('journey')} onDiscover={onDiscover} onReturnToSaved={onReturnToSaved} />}
      {seg === 'prayer' && <PrayerScreen embedded onOpenPost={onOpenPost} onDiscover={onDiscover} />}
      {seg === 'journey' && <JourneyTab onToday={() => setSeg('today')} onOpenPost={onOpenPost} version={version} onChanged={onChanged} />}
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  head: { paddingHorizontal: space.lg, paddingTop: space.lg },
  segs: { flexDirection: 'row', flexWrap: 'wrap', marginTop: space.xs },
  streak: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  streakT: { color: colors.gold, fontSize: type.small, fontWeight: '800' },
}));
