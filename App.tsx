import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, SafeAreaView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { FeedScreen } from './src/feed/FeedScreen';
import { DiscoverScreen } from './src/screens/DiscoverScreen';
import { PrayerScreen } from './src/screens/PrayerScreen';
import { DailyFaithScreen } from './src/screens/DailyFaithScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { Onboarding } from './src/screens/Onboarding';
import { getStores } from './src/db/open';
import { POSTS } from './src/data/posts';
import { interestOptions, loadPrefs, savePrefs } from './src/state/prefs';
import { colors } from './src/theme';

/** Five tabs. There is deliberately no Create tab: FaithScroll does not host user media. */
export type Tab = 'home' | 'discover' | 'prayer' | 'daily' | 'profile';
export const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: '✦' },
  { id: 'discover', label: 'Discover', icon: '🧭' },
  { id: 'prayer', label: 'Prayer', icon: '🙏' },
  { id: 'daily', label: 'Daily Faith', icon: '🌅' },
  { id: 'profile', label: 'Profile', icon: '👤' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [muted, setMuted] = useState(true); // autoplay is only permitted muted
  const [jump, setJump] = useState<{ postId: string; nonce: number } | null>(null);
  const [notesVersion, setNotesVersion] = useState(0);
  const [prefsVersion, setPrefsVersion] = useState(0);
  const [onboarding, setOnboarding] = useState<'loading' | 'show' | 'done'>('loading');

  useEffect(() => {
    getStores().then(async (s) => setOnboarding((await loadPrefs(s.repo)).onboarded ? 'done' : 'show')).catch(() => setOnboarding('done'));
  }, []);

  const openPost = useCallback((postId: string) => {
    setJump({ postId, nonce: Date.now() });
    setTab('home');
  }, []);

  if (onboarding !== 'done') {
    return (
      <SafeAreaView style={styles.root}>
        <StatusBar barStyle="light-content" />
        {onboarding === 'loading' ? <ActivityIndicator color={colors.gold} style={{ flex: 1 }} /> : (
          <Onboarding options={interestOptions(POSTS)} onDone={async (interests) => {
            const s = await getStores().catch(() => null);
            if (s) await savePrefs(s.repo, { interests, onboarded: true });
            setPrefsVersion((v) => v + 1);
            setOnboarding('done');
          }} />
        )}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" />
      <View style={{ flex: 1 }}>
        {/* Home stays mounted (scroll position kept); its players pause while another tab is open */}
        <View style={{ flex: 1, display: tab === 'home' ? 'flex' : 'none' }}>
          <FeedScreen muted={muted} onMutedChange={setMuted} paused={tab !== 'home'} jumpTo={jump} prefsVersion={prefsVersion} onNotesChanged={() => setNotesVersion((v) => v + 1)} />
        </View>
        {tab === 'discover' && <DiscoverScreen onOpenPost={openPost} />}
        {tab === 'prayer' && <PrayerScreen />}
        {tab === 'daily' && <DailyFaithScreen active muted={muted} onMutedChange={setMuted} onOpenPost={openPost} onChanged={() => {}} />}
        {tab === 'profile' && <ProfileScreen onOpenPost={openPost} notesVersion={notesVersion} muted={muted} onMutedChange={setMuted} onPrefsChanged={() => setPrefsVersion((v) => v + 1)} />}
      </View>
      <View style={styles.bar} accessibilityRole="tablist">
        {TABS.map((t) => {
          const on = tab === t.id;
          return (
            <Pressable key={t.id} onPress={() => setTab(t.id)} style={styles.tab} accessibilityRole="tab" accessibilityLabel={t.label} accessibilityState={{ selected: on }} hitSlop={4}>
              <Text style={[styles.icon, { opacity: on ? 1 : 0.55 }]}>{t.icon}</Text>
              <Text style={[styles.label, on && styles.labelOn]} numberOfLines={1}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : 0 },
  bar: { flexDirection: 'row', backgroundColor: colors.surface, borderTopColor: colors.line, borderTopWidth: StyleSheet.hairlineWidth, paddingBottom: Platform.OS === 'ios' ? 2 : 6 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 54, paddingTop: 4 },
  icon: { fontSize: 20 },
  label: { color: colors.textDim, fontSize: 10.5, marginTop: 1, fontWeight: '600' },
  labelOn: { color: colors.gold, fontWeight: '800' },
});
