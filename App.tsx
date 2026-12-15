import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, Pressable, StatusBar, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Icon, type IconName } from './src/ui/Icon';
import { FeedScreen } from './src/feed/FeedScreen';
import { DiscoverScreen } from './src/screens/DiscoverScreen';
import { PrayerScreen } from './src/screens/PrayerScreen';
import { DailyFaithScreen } from './src/screens/DailyFaithScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { Onboarding } from './src/screens/Onboarding';
import { getStores } from './src/db/open';
import { maybeSyncCatalog } from './src/catalog/auto';
import { POSTS } from './src/data/posts';
import { interestOptions, loadPrefs, savePrefs, type Appearance } from './src/state/prefs';
import { colors, lazyStyles, setScheme } from './src/theme';
import { session } from './src/state/session';
import { handleBack } from './src/state/back';
import { CommunityProvider } from './src/community/context';

/** Five tabs. There is deliberately no Create tab: FaithScroll does not host user media. */
export type Tab = import('./src/state/session').TabId;
export const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'discover', label: 'Discover', icon: 'discover' },
  { id: 'prayer', label: 'Prayer', icon: 'prayer' },
  { id: 'daily', label: 'Daily Faith', icon: 'daily' },
  { id: 'profile', label: 'Profile', icon: 'profile' },
];

/** Resolves the saved appearance (system/light/dark) and remounts the shell when the palette changes. */
export default function App() {
  const system = useColorScheme();
  const [appearance, setAppearance] = useState<Appearance>('system');
  const scheme = appearance === 'system' ? (system === 'light' ? 'light' : 'dark') : appearance;
  setScheme(scheme);
  return (
    <SafeAreaProvider>
      <CommunityProvider>
        <Shell key={scheme} scheme={scheme} onAppearance={setAppearance} />
      </CommunityProvider>
    </SafeAreaProvider>
  );
}

function Shell({ scheme, onAppearance }: { scheme: 'light' | 'dark'; onAppearance: (a: Appearance) => void }) {
  // tab/mute live in `session` so a palette change (which remounts this shell) keeps them, along with the feed position.
  const [tab, setTabState] = useState<Tab>(session.tab);
  const [muted, setMutedState] = useState(session.muted); // autoplay is only permitted muted
  const setTab = useCallback((t: Tab) => { session.tab = t; setTabState(t); }, []);
  const setMuted = useCallback((m: boolean) => { session.muted = m; setMutedState(m); }, []);
  const [experience, setExperience] = useState<{ reference: string; nonce: number } | null>(null);
  const [jump, setJump] = useState<{ postId: string; nonce: number } | null>(null);
  const [notesVersion, setNotesVersion] = useState(0);
  const [prefsVersion, setPrefsVersion] = useState(0);
  const [onboarding, setOnboarding] = useState<'loading' | 'show' | 'done'>('loading');
  // Tabs that hold drafts or sub-navigation stay mounted once opened (audit PR-02/UX-04). Daily Faith is not retained: it owns a WebView.
  const [visited, setVisited] = useState<Set<Tab>>(() => new Set([session.tab]));
  useEffect(() => { setVisited((v) => (v.has(tab) ? v : new Set(v).add(tab))); }, [tab]);

  // Android Back (audit PR-06): the open sub-screen first, then Home, and only from Home does Back leave the app.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (handleBack()) return true;
      if (tab !== 'home') { setTab('home'); return true; }
      return false;
    });
    return () => sub.remove();
  }, [tab, setTab]);

  useEffect(() => {
    getStores().then(async (s) => { const p = await loadPrefs(s.repo); onAppearance(p.appearance); setOnboarding(p.onboarded ? 'done' : 'show'); }).catch(() => setOnboarding('done'));
  }, [onAppearance]);

  // Background catalog refresh (static files only; no-op unless a catalog URL is configured at build time).
  useEffect(() => {
    if (onboarding !== 'done') return;
    let alive = true;
    getStores().then((st) => maybeSyncCatalog(st.repo)).then((r) => { if (alive && r?.status === 'updated') setPrefsVersion((v) => v + 1); }).catch(() => {});
    return () => { alive = false; };
  }, [onboarding]);

  const openPost = useCallback((postId: string) => {
    setJump({ postId, nonce: Date.now() });
    setTab('home');
  }, []);

  if (onboarding !== 'done') {
    return (
      <SafeAreaView style={styles.root} edges={['top', 'left', 'right', 'bottom']}>
        <StatusBar barStyle={scheme === 'light' ? 'dark-content' : 'light-content'} />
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
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right', 'bottom']}>
      <StatusBar barStyle={scheme === 'light' ? 'dark-content' : 'light-content'} />
      <View style={{ flex: 1 }}>
        {/* Home stays mounted (scroll position kept); its players pause while another tab is open */}
        <View style={{ flex: 1, display: tab === 'home' ? 'flex' : 'none' }}>
          <FeedScreen muted={muted} onMutedChange={setMuted} paused={tab !== 'home'} suspended={tab === 'daily'} jumpTo={jump} onJumpConsumed={() => setJump(null)} prefsVersion={prefsVersion} onNotesChanged={() => setNotesVersion((v) => v + 1)} />
        </View>
        {visited.has('discover') && <View style={{ flex: 1, display: tab === 'discover' ? 'flex' : 'none' }}><DiscoverScreen active={tab === 'discover'} onOpenPost={openPost} initial={experience} onInitialConsumed={() => setExperience(null)} /></View>}
        {visited.has('prayer') && <View style={{ flex: 1, display: tab === 'prayer' ? 'flex' : 'none' }}><PrayerScreen /></View>}
        {tab === 'daily' && <DailyFaithScreen active muted={muted} onMutedChange={setMuted} onOpenPost={openPost} onChanged={() => {}} />}
        {visited.has('profile') && <View style={{ flex: 1, display: tab === 'profile' ? 'flex' : 'none' }}><ProfileScreen active={tab === 'profile'} onOpenPost={openPost} onOpenPrayerWall={() => setTab('prayer')} onExperience={(reference) => { setExperience({ reference, nonce: Date.now() }); setTab('discover'); }} notesVersion={notesVersion} muted={muted} onMutedChange={setMuted} onPrefsChanged={() => { setPrefsVersion((v) => v + 1); void getStores().then((st) => loadPrefs(st.repo)).then((p) => onAppearance(p.appearance)).catch(() => {}); }} /></View>}
      </View>
      <View style={styles.bar} accessibilityRole="tablist">
        {TABS.map((t) => {
          const on = tab === t.id;
          return (
            <Pressable key={t.id} onPress={() => setTab(t.id)} style={styles.tab} accessibilityRole="tab" accessibilityLabel={t.label} accessibilityState={{ selected: on }} hitSlop={4}>
              <Icon name={t.icon} size={22} color={on ? colors.gold : colors.textDim} strokeWidth={on ? 2.2 : 1.75} />
              <Text style={[styles.label, on && styles.labelOn]} numberOfLines={1}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = lazyStyles(() => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  bar: { flexDirection: 'row', backgroundColor: colors.surface, borderTopColor: colors.line, borderTopWidth: StyleSheet.hairlineWidth, paddingBottom: 2 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 54, paddingTop: 4 },
  label: { color: colors.textDim, fontSize: 10.5, marginTop: 3, fontWeight: '600' },
  labelOn: { color: colors.gold, fontWeight: '800' },
}));
