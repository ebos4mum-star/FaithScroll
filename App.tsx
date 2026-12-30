import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BibleNavContext } from './src/scripture/nav';
import { BackHandler, Platform, Pressable, StatusBar, StyleSheet, Text, View, useColorScheme, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Icon, type IconName } from './src/ui/Icon';
import { FeedScreen } from './src/feed/FeedScreen';
import { DiscoverScreen } from './src/screens/DiscoverScreen';
import { DailyHub } from './src/screens/DailyHub';
import { SavedScreen, SettingsScreen } from './src/screens/ProfileScreen';
import { BibleHub } from './src/scripture/BibleHub';
import { useDailyStatus } from './src/feed/DailyEntry';
import { BackBar } from './src/ui/kit';
import { getStores } from './src/db/open';
import { hydrateCatalogOverlays, maybeSyncCatalog } from './src/catalog/auto';
import { POSTS } from './src/data/posts';
import { interestOptions, loadPrefs, savePrefs, type Appearance } from './src/state/prefs';
import { expoReminderAdapter, migrateLegacyReminders } from './src/daily/reminders';
import { colors, lazyStyles, serif, setScheme, space, type, radius } from './src/theme';
import { primaryOf, session } from './src/state/session';
import { handleBack } from './src/state/back';
import { CommunityProvider } from './src/community/context';
import { PinProvider } from './src/pin/PinContext';
import { AppLockCover } from './src/pin/ProtectedGate';
import { IS_PREVIEW } from './src/web/preview';
import { initialRoute, isWeb, useBrowserNav } from './src/web/useBrowserNav';
import { checkOnlineNow, useOnline } from './src/web/useOnline';
import type { Route } from './src/web/routes';
import { OnboardingFlow } from './src/onboarding/OnboardingFlow';
import { BrandSplash } from './src/ui/BrandSplash';
import { NotificationIntro } from './src/notifications/NotificationIntro';
import { FloatingTabBar } from './src/ui/FloatingTabBar';
import { showNav } from './src/nav/scrollNav';

/** Width from which the web build shows a side rail and a centred reel column instead of a phone layout. */
export const WIDE_BREAKPOINT = 900;
const boot = initialRoute();
if (boot?.kind === 'tab') { session.tab = boot.tab; if (boot.seg) session.dailySeg = boot.seg; }
if (boot && boot.kind !== 'tab') session.tab = boot.kind === 'post' ? 'home' : 'discover';

/** Three tabs. Discover, Saved and Settings open from Home. There is deliberately no Create tab: FaithScroll does not host user media. */
export type Tab = import('./src/state/session').TabId;
export const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'bible', label: 'Bible', icon: 'scripture' },
  { id: 'daily', label: 'Daily Faith', icon: 'daily' },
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
        <PinProvider>
          <Shell key={scheme} scheme={scheme} onAppearance={setAppearance} />
          <AppLockCover />
        </PinProvider>
      </CommunityProvider>
    </SafeAreaProvider>
  );
}

function Shell({ scheme, onAppearance }: { scheme: 'light' | 'dark'; onAppearance: (a: Appearance) => void }) {
  // tab/mute live in `session` so a palette change (which remounts this shell) keeps them, along with the feed position.
  const [tab, setTabState] = useState<Tab>(session.tab);
  const [muted, setMutedState] = useState(session.muted); // autoplay is only permitted muted
  // "Restore navigation when switching tabs": a tab collapsed by scrolling in its own content never stays
  // collapsed in a tab a person just switched to, which has its own fresh scroll position at the top anyway.
  const setTab = useCallback((t: Tab) => { session.tab = t; setTabState(t); setFocus(null); showNav(); }, []);
  const setMuted = useCallback((m: boolean) => { session.muted = m; setMutedState(m); }, []);
  const [experience, setExperience] = useState<{ reference: string; nonce: number } | null>(() => (boot?.kind === 'scripture' ? { reference: boot.reference, nonce: 1 } : null));
  const [jump, setJump] = useState<{ postId: string; nonce: number } | null>(() => (boot?.kind === 'post' ? { postId: boot.postId, nonce: 1 } : null));
  const [focus, setFocus] = useState<Route | null>(boot && boot.kind !== 'tab' ? boot : null);
  const { width } = useWindowDimensions();
  const online = useOnline();
  const [retryNote, setRetryNote] = useState<string | null>(null);
  const wide = isWeb && width >= WIDE_BREAKPOINT;
  const [notesVersion, setNotesVersion] = useState(0);
  const [prefsVersion, setPrefsVersion] = useState(0);
  const [dailyVersion, setDailyVersion] = useState(0);
  const dailyDone = useDailyStatus(dailyVersion).done;
  const [bibleReq, setBibleReq] = useState<{ reference?: string; nonce: number } | null>(null);
  const bibleNav = useMemo(() => ({ openBible: (reference?: string) => { setBibleReq({ reference, nonce: Date.now() }); setTab('bible'); } }), [setTab]);
  // 'checking' until prefs load, then 'show' (fresh install, or a Settings → About replay) or 'done'.
  const [onboarding, setOnboarding] = useState<'checking' | 'show' | 'done'>('checking');
  const finishOnboarding = useCallback(() => {
    setOnboarding('done');
    void getStores().then((s) => savePrefs(s.repo, { onboarded: true }));
  }, []);
  const replayOnboarding = useCallback(() => setOnboarding('show'), []);
  // 'pending' until prefs load; 'show' once right after onboarding finishes, for an install that hasn't seen it; 'done' otherwise.
  const [notifIntro, setNotifIntro] = useState<'pending' | 'show' | 'done'>('pending');
  const dismissNotifIntro = useCallback(() => {
    setNotifIntro('done');
    void getStores().then((s) => savePrefs(s.repo, { notifIntroSeen: true }));
  }, []);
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
    getStores().then(async (s) => {
      const p = await loadPrefs(s.repo);
      onAppearance(p.appearance);
      setOnboarding(p.onboarded ? 'done' : 'show');
      setNotifIntro(p.notifIntroSeen ? 'done' : 'show');
      // One-time: installs from before reminders had stable identifiers could otherwise end up with a duplicate,
      // uncancellable "Five Minutes with God" notification alongside a correctly identified new one.
      if (!p.remindersMigrated && Platform.OS !== 'web') {
        await migrateLegacyReminders(expoReminderAdapter(), { reminder: p.reminder, heartReminder: p.heartReminder }).catch(() => {});
        await savePrefs(s.repo, { remindersMigrated: true });
      }
    }).catch(() => {});
  }, [onAppearance]);

  // Item 3 — whatever already synced on a previous launch applies immediately, offline, before any network call
  // (so a reviewed lesson/card a user already downloaded stays visible with no connectivity at all).
  useEffect(() => {
    if (onboarding !== 'done') return;
    let alive = true;
    getStores().then((st) => hydrateCatalogOverlays(st.repo)).then(() => { if (alive) setPrefsVersion((v) => v + 1); }).catch(() => {});
    return () => { alive = false; };
  }, [onboarding]);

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

  // Fresh installs and a Settings → About replay both show onboarding; 'checking' renders the brand splash
  // (identical background/artwork to the native launch screen) rather than guessing, so a returning user
  // never sees so much as a flash of onboarding before it resolves to 'done'.
  if (onboarding !== 'done') {
    if (onboarding === 'checking') return <BrandSplash />;
    return (
      // Onboarding paints its own full-bleed photographic background edge to edge (OnboardingFlow.tsx handles
      // its own top/bottom inset padding for Skip and the button stack) -- unlike every other screen, it must
      // NOT reserve top/bottom insets with the app's normal theme background here, or that background shows
      // through as a mismatched band above and below the dark onboarding art at the status bar/home-indicator.
      <SafeAreaView style={[styles.root, { backgroundColor: '#17251D' }]} edges={['left', 'right']}>
        <StatusBar barStyle="light-content" />
        <OnboardingFlow onDone={finishOnboarding} />
      </SafeAreaView>
    );
  }

  // Shown once, right after onboarding, before the main app \u2014 never on web (no native permission to request there)
  // and never again once answered either way, so declining is respected and there is no repeated pressure.
  if (notifIntro === 'show' && Platform.OS !== 'web') {
    return (
      <SafeAreaView style={[styles.root, { justifyContent: 'center' }]} edges={['top', 'left', 'right', 'bottom']}>
        <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} />
        <NotificationIntro adapter={expoReminderAdapter()} onDone={dismissNotifIntro} />
      </SafeAreaView>
    );
  }

  return (
    <BibleNavContext.Provider value={bibleNav}>
    <SafeAreaView style={[styles.root, wide && { flexDirection: 'row' }]} edges={wide ? ['top', 'left', 'right', 'bottom'] : ['top', 'left', 'right']}>
      {/* The bottom safe-area inset is deliberately NOT reserved here on phone layouts (unlike the wide/web
          rail layout, which keeps it): the floating glass tab bar needs real screen content -- not a flat
          reserved strip in `colors.bg` -- extending all the way behind the physical home indicator, the same
          way Nadiya's own floating bar works. FloatingTabBar computes its own clearance from the inset instead. */}
      <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} />
      {wide && <Rail tab={tab} setTab={setTab} dailyDone={dailyDone} />}
      {IS_PREVIEW && <View style={styles.preview} pointerEvents="none" accessibilityRole="summary"><Text style={styles.previewText}>Preview · demo community, resets on reload</Text></View>}
      {!online && (
        <View style={styles.offline} accessibilityRole="alert">
          <Text style={styles.offlineTitle}>Faith goes beyond connection.</Text>
          <Text style={styles.offlineText}>You're offline, but your Bible and locally available personal records are still here for you. Videos, the community wall and updates need a connection.</Text>
          {retryNote && <Text style={styles.offlineNote}>{retryNote}</Text>}
          <View style={styles.offlineActions}>
            <Pressable onPress={() => bibleNav.openBible()} accessibilityRole="button" accessibilityLabel="Read the Bible"><Text style={styles.offlineAction}>Read the Bible</Text></Pressable>
            <Pressable onPress={() => { void checkOnlineNow().then((ok) => setRetryNote(ok ? 'Back online.' : 'Still offline.')); setTimeout(() => setRetryNote(null), 2500); }} accessibilityRole="button" accessibilityLabel="Try again"><Text style={styles.offlineAction}>Try again</Text></Pressable>
          </View>
        </View>
      )}
      <View style={[{ flex: 1 }, wide && { alignItems: 'center', backgroundColor: colors.bg }]}>
      <View style={[{ flex: 1 }, wide && { width: '100%', maxWidth: tab === 'home' ? 560 : 900 }]}>
        {/* Home stays mounted (scroll position kept); its players pause while another tab is open */}
        <View style={{ flex: 1, display: tab === 'home' ? 'flex' : 'none' }}>
          <FeedScreen muted={muted} onMutedChange={setMuted} paused={tab !== 'home'} suspended={tab === 'daily'} jumpTo={jump} onJumpConsumed={() => setJump(null)} prefsVersion={prefsVersion} onOpenDaily={() => setTab('daily')} dailyVersion={dailyVersion} onOpenDiscover={() => setTab('discover')} onOpenSaved={() => setTab('saved')} onOpenSettings={() => setTab('settings')} onNotesChanged={() => setNotesVersion((v) => v + 1)} onOpenJourney={(journeyId, eventId) => { session.pendingJourneyId = journeyId; session.pendingStopId = eventId ?? null; session.dailySeg = 'journey'; setTab('daily'); }} />
        </View>
        {visited.has('discover') && <View style={{ flex: 1, display: tab === 'discover' ? 'flex' : 'none' }}><BackBar label="Home" onPress={() => setTab('home')} /><DiscoverScreen active={tab === 'discover'} onOpenPost={openPost} initial={experience} onInitialConsumed={() => setExperience(null)} onOpenJourney={(journeyId, eventId) => { session.pendingJourneyId = journeyId; session.pendingStopId = eventId ?? null; session.dailySeg = 'journey'; setTab('daily'); }} /></View>}
        {tab === 'saved' && <SavedScreen active onClose={() => setTab('home')} onOpenPost={openPost} onOpenEncouragement={(topicId, cardId) => { session.heartResume = { topicId, cardId }; session.heartReturnTo = 'saved'; session.dailySeg = 'today'; setTab('daily'); }} version={notesVersion} />}
        {tab === 'settings' && <SettingsScreen active onClose={() => setTab('home')} onOpenPost={openPost} onOpenPrayerWall={() => { session.dailySeg = 'prayer'; setTab('daily'); }} muted={muted} onMutedChange={setMuted} onPrefsChanged={() => { setPrefsVersion((v) => v + 1); void getStores().then((st) => loadPrefs(st.repo)).then((p) => onAppearance(p.appearance)).catch(() => {}); }} onReplayOnboarding={replayOnboarding} />}
        {visited.has('bible') && <View style={{ flex: 1, display: tab === 'bible' ? 'flex' : 'none' }}><BibleHub active={tab === 'bible'} request={bibleReq} onRequestConsumed={() => setBibleReq(null)} onPrefsChanged={() => { void getStores().then((st) => loadPrefs(st.repo)).then((p) => onAppearance(p.appearance)).catch(() => {}); }} onOpenPost={openPost} onExperience={openScripture} notesVersion={notesVersion} posts={POSTS} onOpenJourney={(journeyId, eventId) => { session.pendingJourneyId = journeyId; session.pendingStopId = eventId ?? null; session.dailySeg = 'journey'; setTab('daily'); }} /></View>}
        {tab === 'daily' && <DailyHub muted={muted} onMutedChange={setMuted} onOpenPost={openPost} onChanged={() => setDailyVersion((v) => v + 1)} onOpenScripture={openScripture} onDiscover={() => setTab('discover')} onReturnToSaved={() => setTab('saved')} version={dailyVersion} />}
      </View>
      </View>
      {!wide && (
        <FloatingTabBar
          items={TABS.map((t) => ({ id: t.id, label: t.label, a11yLabel: t.id === 'daily' && !dailyDone ? 'Daily Faith, today’s session not done' : t.label, icon: t.icon, badge: t.id === 'daily' && !dailyDone }))}
          selected={primaryOf(tab)}
          onSelect={(id) => setTab(id as Tab)}
        />
      )}
    </SafeAreaView>
    </BibleNavContext.Provider>
  );
}

/** Desktop/tablet navigation: the same five destinations as a left rail (web only, >= WIDE_BREAKPOINT). */
function Rail({ tab, setTab, dailyDone }: { tab: Tab; setTab: (t: Tab) => void; dailyDone: boolean }) {
  return (
    <View style={styles.rail} accessibilityRole="tablist">
      <Text style={styles.brand}>FaithScroll</Text>
      {TABS.map((t) => {
        const on = primaryOf(tab) === t.id;
        return (
          <Pressable key={t.id} onPress={() => setTab(t.id)} style={[styles.railItem, on && styles.railOn]} accessibilityRole="tab" accessibilityLabel={t.id === 'daily' && !dailyDone ? 'Daily Faith, today’s session not done' : t.label} accessibilityState={{ selected: on }} aria-selected={on}>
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
  labelOn: { color: colors.gold, fontWeight: '700' },
  offline: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, backgroundColor: colors.bannerBg, paddingVertical: space.sm, paddingHorizontal: space.md, gap: 2 },
  preview: { position: 'absolute', top: 4, right: 8, zIndex: 9, backgroundColor: colors.oliveSoft, borderRadius: radius.pill, paddingVertical: 2, paddingHorizontal: space.sm, opacity: 0.92 },
  previewText: { color: colors.olive, fontSize: 10.5, textAlign: 'center', fontWeight: '700', letterSpacing: 0.3 },
  offlineTitle: { color: colors.text, fontFamily: serif, fontSize: type.body, fontWeight: '700', textAlign: 'center' },
  offlineText: { color: colors.textDim, fontSize: type.caption, textAlign: 'center' },
  offlineNote: { color: colors.gold, fontSize: type.caption, textAlign: 'center', fontWeight: '700' },
  offlineActions: { flexDirection: 'row', justifyContent: 'center', gap: space.lg, marginTop: 2 },
  offlineAction: { color: colors.gold, fontSize: type.caption, fontWeight: '700' },
  rail: { width: 220, paddingTop: space.xl, paddingHorizontal: space.md, gap: space.xs, borderRightColor: colors.line, borderRightWidth: StyleSheet.hairlineWidth, backgroundColor: colors.surface },
  brand: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '600', letterSpacing: -0.2, paddingHorizontal: space.md, paddingBottom: space.lg },
  railItem: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.md, minHeight: 48, borderRadius: radius.md },
  railOn: { backgroundColor: colors.surfaceHi },
  railLabel: { color: colors.textDim, fontSize: type.bodyLg, fontWeight: '600' },
}));
