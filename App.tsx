import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BibleNavContext } from './src/scripture/nav';
import { ActivityIndicator, BackHandler, Pressable, StatusBar, StyleSheet, Text, View, useColorScheme, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Icon, type IconName } from './src/ui/Icon';
import { FeedScreen } from './src/feed/FeedScreen';
import { DiscoverScreen } from './src/screens/DiscoverScreen';
import { PrayerScreen } from './src/screens/PrayerScreen';
import { DailyFaithScreen } from './src/screens/DailyFaithScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { getStores } from './src/db/open';
import { maybeSyncCatalog } from './src/catalog/auto';
import { POSTS } from './src/data/posts';
import { interestOptions, loadPrefs, savePrefs, type Appearance } from './src/state/prefs';
import { colors, lazyStyles, serif, setScheme, space, type, radius } from './src/theme';
import { session } from './src/state/session';
import { handleBack } from './src/state/back';
import { CommunityProvider } from './src/community/context';
import { IS_PREVIEW } from './src/web/preview';
import { initialRoute, isWeb, useBrowserNav } from './src/web/useBrowserNav';
import { useOnline } from './src/web/useOnline';
import type { Route } from './src/web/routes';

/** Width from which the web build shows a side rail and a centred reel column instead of a phone layout. */
export const WIDE_BREAKPOINT = 900;
const boot = initialRoute();
if (boot?.kind === 'tab') session.tab = boot.tab;
if (boot && boot.kind !== 'tab') session.tab = boot.kind === 'post' ? 'home' : 'discover';

/** Five tabs. There is deliberately no Create tab: FaithScroll does not host user media. */
export type Tab = import('./src/state/session').TabId;
export const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'discover', label: 'Discover', icon: 'discover' },
  { id: 'prayer', label: 'Prayer', icon: 'prayer' },
  { id: 'daily', label: 'Daily Faith', icon: 'daily' },
  { id: 'profile', label: 'Profile', icon: 'profile' },
];

// Accessibility policy (UX-06): text follows the system/browser font size up to 1.6x so layouts stay usable; beyond that it stops growing.
const TextAny = Text as unknown as { defaultProps?: { maxFontSizeMultiplier?: number } };
TextAny.defaultProps = { ...TextAny.defaultProps, maxFontSizeMultiplier: 1.6 };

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
  const setTab = useCallback((t: Tab) => { session.tab = t; setTabState(t); setFocus(null); }, []);
  const setMuted = useCallback((m: boolean) => { session.muted = m; setMutedState(m); }, []);
  const [experience, setExperience] = useState<{ reference: string; nonce: number } | null>(() => (boot?.kind === 'scripture' ? { reference: boot.reference, nonce: 1 } : null));
  const [jump, setJump] = useState<{ postId: string; nonce: number } | null>(() => (boot?.kind === 'post' ? { postId: boot.postId, nonce: 1 } : null));
  const [focus, setFocus] = useState<Route | null>(boot && boot.kind !== 'tab' ? boot : null);
  const { width } = useWindowDimensions();
  const online = useOnline();
  const wide = isWeb && width >= WIDE_BREAKPOINT;
  const [notesVersion, setNotesVersion] = useState(0);
  const [prefsVersion, setPrefsVersion] = useState(0);
  const [dailyVersion, setDailyVersion] = useState(0);
  const [bibleReq, setBibleReq] = useState<{ reference?: string; nonce: number } | null>(null);
  const bibleNav = useMemo(() => ({ openBible: (reference?: string) => { setBibleReq({ reference, nonce: Date.now() }); setTab('discover'); } }), [setTab]);
  const [onboarding] = useState<'done'>('done'); // Home is the feed: there is no welcome or setup screen before it. Interests are chosen later in Profile → Settings.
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
    getStores().then(async (s) => { const p = await loadPrefs(s.repo); onAppearance(p.appearance); if (!p.onboarded) await savePrefs(s.repo, { onboarded: true }); }).catch(() => {});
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
    setFocus({ kind: 'post', postId });
  }, [setTab]);
  const openScripture = useCallback((reference: string) => {
    setExperience({ reference, nonce: Date.now() });
    setTab('discover');
    setFocus({ kind: 'scripture', reference });
  }, [setTab]);
  useBrowserNav({ tab, setTab, openPost, openScripture, focus, enabled: onboarding === 'done' && !IS_PREVIEW });

  return (
    <BibleNavContext.Provider value={bibleNav}>
    <SafeAreaView style={[styles.root, wide && { flexDirection: 'row' }]} edges={['top', 'left', 'right', 'bottom']}>
      <StatusBar barStyle={scheme === 'light' ? 'dark-content' : 'light-content'} />
      {wide && <Rail tab={tab} setTab={setTab} />}
      {IS_PREVIEW && <View style={styles.preview} pointerEvents="none" accessibilityRole="summary"><Text style={styles.previewText}>Preview · demo community, resets on reload</Text></View>}
      {!online && <View style={styles.offline} accessibilityRole="alert"><Text style={styles.offlineText}>You’re offline. Stories, notes and saved items still work; videos, the community and updates need a connection.</Text></View>}
      <View style={[{ flex: 1 }, wide && { alignItems: 'center', backgroundColor: tab === 'home' ? '#0A0907' : colors.bg }]}>
      <View style={[{ flex: 1 }, wide && { width: '100%', maxWidth: tab === 'home' ? 560 : 900 }]}>
        {/* Home stays mounted (scroll position kept); its players pause while another tab is open */}
        <View style={{ flex: 1, display: tab === 'home' ? 'flex' : 'none' }}>
          <FeedScreen muted={muted} onMutedChange={setMuted} paused={tab !== 'home'} suspended={tab === 'daily'} jumpTo={jump} onJumpConsumed={() => setJump(null)} prefsVersion={prefsVersion} onOpenDaily={() => setTab('daily')} dailyVersion={dailyVersion} onNotesChanged={() => setNotesVersion((v) => v + 1)} />
        </View>
        {visited.has('discover') && <View style={{ flex: 1, display: tab === 'discover' ? 'flex' : 'none' }}><DiscoverScreen active={tab === 'discover'} bibleRequest={bibleReq} onBibleConsumed={() => setBibleReq(null)} onPrefsChanged={() => { void getStores().then((st) => loadPrefs(st.repo)).then((p) => onAppearance(p.appearance)).catch(() => {}); }} onOpenPost={openPost} initial={experience} onInitialConsumed={() => setExperience(null)} /></View>}
        {visited.has('prayer') && <View style={{ flex: 1, display: tab === 'prayer' ? 'flex' : 'none' }}><PrayerScreen onOpenPost={openPost} onDiscover={() => setTab('discover')} /></View>}
        {tab === 'daily' && <DailyFaithScreen active muted={muted} onMutedChange={setMuted} onOpenPost={openPost} onChanged={() => setDailyVersion((v) => v + 1)} onOpenScripture={openScripture} onOpenPrayer={() => setTab('prayer')} onDiscover={() => setTab('discover')} />}
        {visited.has('profile') && <View style={{ flex: 1, display: tab === 'profile' ? 'flex' : 'none' }}><ProfileScreen active={tab === 'profile'} onOpenPost={openPost} onOpenPrayerWall={() => setTab('prayer')} onExperience={openScripture} notesVersion={notesVersion} muted={muted} onOpenDaily={() => setTab('daily')} onMutedChange={setMuted} onPrefsChanged={() => { setPrefsVersion((v) => v + 1); void getStores().then((st) => loadPrefs(st.repo)).then((p) => onAppearance(p.appearance)).catch(() => {}); }} /></View>}
      </View>
      </View>
      {!wide && <View style={styles.bar} accessibilityRole="tablist">
        {TABS.map((t) => {
          const on = tab === t.id;
          return (
            <Pressable key={t.id} onPress={() => setTab(t.id)} style={styles.tab} accessibilityRole="tab" accessibilityLabel={t.label} accessibilityState={{ selected: on }} aria-selected={on} hitSlop={4}>
              <Icon name={t.icon} size={22} color={on ? colors.gold : colors.textDim} strokeWidth={on ? 2.2 : 1.75} />
              <Text style={[styles.label, on && styles.labelOn]} numberOfLines={1}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>}
    </SafeAreaView>
    </BibleNavContext.Provider>
  );
}

/** Desktop/tablet navigation: the same five destinations as a left rail (web only, >= WIDE_BREAKPOINT). */
function Rail({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <View style={styles.rail} accessibilityRole="tablist">
      <Text style={styles.brand}>FaithScroll</Text>
      {TABS.map((t) => {
        const on = tab === t.id;
        return (
          <Pressable key={t.id} onPress={() => setTab(t.id)} style={[styles.railItem, on && styles.railOn]} accessibilityRole="tab" accessibilityLabel={t.label} accessibilityState={{ selected: on }} aria-selected={on}>
            <Icon name={t.icon} size={22} color={on ? colors.gold : colors.textDim} strokeWidth={on ? 2.2 : 1.75} />
            <Text style={[styles.railLabel, on && styles.labelOn]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = lazyStyles(() => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  bar: { flexDirection: 'row', backgroundColor: colors.surface, borderTopColor: colors.line, borderTopWidth: StyleSheet.hairlineWidth, paddingBottom: 2 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 54, paddingTop: space.xs },
  label: { color: colors.textDim, fontSize: 10.5, marginTop: 3, fontWeight: '600' },
  labelOn: { color: colors.gold, fontWeight: '700' },
  offline: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, backgroundColor: colors.bannerBg, paddingVertical: space.xs, paddingHorizontal: space.md },
  preview: { position: 'absolute', top: 4, right: 8, zIndex: 9, backgroundColor: colors.oliveSoft, borderRadius: radius.pill, paddingVertical: 2, paddingHorizontal: space.sm, opacity: 0.92 },
  previewText: { color: colors.olive, fontSize: 10.5, textAlign: 'center', fontWeight: '700', letterSpacing: 0.3 },
  offlineText: { color: colors.text, fontSize: type.caption, textAlign: 'center' },
  rail: { width: 220, paddingTop: space.xl, paddingHorizontal: space.md, gap: space.xs, borderRightColor: colors.line, borderRightWidth: StyleSheet.hairlineWidth, backgroundColor: colors.surface },
  brand: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '600', letterSpacing: -0.2, paddingHorizontal: space.md, paddingBottom: space.lg },
  railItem: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.md, minHeight: 48, borderRadius: radius.md },
  railOn: { backgroundColor: colors.surfaceHi },
  railLabel: { color: colors.textDim, fontSize: type.bodyLg, fontWeight: '600' },
}));
