import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BibleNavContext } from './src/scripture/nav';
import { ActivityIndicator, BackHandler, Platform, Pressable, StatusBar, StyleSheet, Text, View, useColorScheme, useWindowDimensions } from 'react-native';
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
import { maybeSyncCatalog } from './src/catalog/auto';
import { POSTS } from './src/data/posts';
import { interestOptions, loadPrefs, savePrefs, type Appearance } from './src/state/prefs';
import { expoReminderAdapter, migrateLegacyReminders } from './src/daily/reminders';
import { colors, lazyStyles, serif, setScheme, space, type, radius } from './src/theme';
import { primaryOf, session } from './src/state/session';
import { handleBack } from './src/state/back';
import { CommunityProvider } from './src/community/context';
import { IS_PREVIEW } from './src/web/preview';
import { initialRoute, isWeb, useBrowserNav } from './src/web/useBrowserNav';
import { useOnline } from './src/web/useOnline';
import type { Route } from './src/web/routes';
import type { Repository } from './src/db/repository';
import { useAppLock } from './src/security/useAppLock';
import { PinUnlockScreen } from './src/security/PinUnlock';
import { PrivacyInviteSheet } from './src/security/PrivacyInviteSheet';
import { onPrivacyInviteOffered } from './src/security/privacyInvite';
import { PinSetupFlow } from './src/security/PinSetup';
import { OnboardingFlow } from './src/onboarding/OnboardingFlow';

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
  const [repo, setRepo] = useState<Repository | null>(null);
  useEffect(() => { getStores().then((s) => setRepo(s.repo)).catch(() => {}); }, []);
  const { state: lockState, unlock, lock, retry: retryLockCheck } = useAppLock(repo);
  const [invite, setInvite] = useState(false);
  const [inviteSetup, setInviteSetup] = useState(false);
  useEffect(() => onPrivacyInviteOffered(() => setInvite(true)), []);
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
      // One-time: installs from before reminders had stable identifiers could otherwise end up with a duplicate,
      // uncancellable "Five Minutes with God" notification alongside a correctly identified new one.
      if (!p.remindersMigrated && Platform.OS !== 'web') {
        await migrateLegacyReminders(expoReminderAdapter(), { reminder: p.reminder, heartReminder: p.heartReminder }).catch(() => {});
        await savePrefs(s.repo, { remindersMigrated: true });
      }
    }).catch(() => {});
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

  // Fresh installs and a Settings → About replay both show onboarding; 'checking' renders a blank frame rather
  // than guessing, so a returning user never sees so much as a flash of onboarding before it resolves to 'done'.
  if (onboarding !== 'done') {
    return (
      <SafeAreaView style={styles.root} edges={['top', 'left', 'right', 'bottom']}>
        <StatusBar barStyle="light-content" />
        {onboarding === 'show' && <OnboardingFlow onDone={finishOnboarding} />}
      </SafeAreaView>
    );
  }

  // No real content renders before we positively know PIN protection is off ("disabled") or already unlocked
  // this session ("unlocked"). "initializing" and "error" both fall through to the blank/safe screen below —
  // a storage fault is never treated as permission to show protected content.
  if (lockState !== 'disabled' && lockState !== 'unlocked') {
    return (
      <SafeAreaView style={styles.root} edges={['top', 'left', 'right', 'bottom']}>
        <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} />
        {lockState === 'locked' && repo && <PinUnlockScreen repo={repo} onUnlocked={unlock} />}
        {lockState === 'error' && (
          <View style={styles.lockError}>
            <Text style={styles.lockErrorT}>FaithScroll couldn't confirm your security settings.</Text>
            <Text style={styles.lockErrorD}>Your personal records are safe and untouched. Try again before continuing.</Text>
            <Pressable onPress={retryLockCheck} accessibilityRole="button" style={styles.lockErrorBtn}><Text style={styles.lockErrorBtnT}>Try Again</Text></Pressable>
          </View>
        )}
      </SafeAreaView>
    );
  }

  return (
    <BibleNavContext.Provider value={bibleNav}>
    <SafeAreaView style={[styles.root, tab === 'home' && styles.rootOnHome, wide && { flexDirection: 'row' }]} edges={['top', 'left', 'right', 'bottom']}>
      {/* On Home the status bar sits over the immersive video, so its icons are always white, regardless of
          system light/dark appearance; every other tab keeps its normal adaptive bar. This RN version draws the
          status bar edge-to-edge with no background prop of its own (Android handles it the same way), so the
          real fix for "correct status bar contrast" is `styles.rootOnHome` just below: without it the safe-area
          inset behind the bar paints `colors.bg`, which in light appearance is warm ivory, leaving a visible
          cream-colored gap — and a light-on-light-background contrast problem — above and below an otherwise
          full-bleed dark video on Home. */}
      <StatusBar barStyle={tab === 'home' || scheme === 'dark' ? 'light-content' : 'dark-content'} />
      {wide && <Rail tab={tab} setTab={setTab} dailyDone={dailyDone} />}
      {IS_PREVIEW && <View style={styles.preview} pointerEvents="none" accessibilityRole="summary"><Text style={styles.previewText}>Preview · demo community, resets on reload</Text></View>}
      {!online && <View style={styles.offline} accessibilityRole="alert"><Text style={styles.offlineText}>You’re offline. Stories, notes and saved items still work; videos, the community and updates need a connection.</Text></View>}
      <View style={[{ flex: 1 }, wide && { alignItems: 'center', backgroundColor: tab === 'home' ? '#000000' : colors.bg }]}>
      <View style={[{ flex: 1 }, wide && { width: '100%', maxWidth: tab === 'home' ? 560 : 900 }]}>
        {/* Home stays mounted (scroll position kept); its players pause while another tab is open */}
        <View style={{ flex: 1, display: tab === 'home' ? 'flex' : 'none' }}>
          <FeedScreen muted={muted} onMutedChange={setMuted} paused={tab !== 'home'} suspended={tab === 'daily'} jumpTo={jump} onJumpConsumed={() => setJump(null)} prefsVersion={prefsVersion} onOpenDaily={() => setTab('daily')} dailyVersion={dailyVersion} onOpenDiscover={() => setTab('discover')} onOpenSaved={() => setTab('saved')} onOpenSettings={() => setTab('settings')} onNotesChanged={() => setNotesVersion((v) => v + 1)} onOpenJourney={(journeyId, eventId) => { session.pendingJourneyId = journeyId; session.pendingStopId = eventId ?? null; session.dailySeg = 'journey'; setTab('daily'); }} />
        </View>
        {visited.has('discover') && <View style={{ flex: 1, display: tab === 'discover' ? 'flex' : 'none' }}><BackBar label="Home" onPress={() => setTab('home')} /><DiscoverScreen active={tab === 'discover'} onOpenPost={openPost} initial={experience} onInitialConsumed={() => setExperience(null)} onOpenJourney={(journeyId, eventId) => { session.pendingJourneyId = journeyId; session.pendingStopId = eventId ?? null; session.dailySeg = 'journey'; setTab('daily'); }} /></View>}
        {tab === 'saved' && <SavedScreen active onClose={() => setTab('home')} onOpenPost={openPost} onOpenEncouragement={(topicId, cardId) => { session.heartResume = { topicId, cardId }; session.heartReturnTo = 'saved'; session.dailySeg = 'today'; setTab('daily'); }} version={notesVersion} />}
        {tab === 'settings' && <SettingsScreen active onClose={() => setTab('home')} onOpenPost={openPost} onOpenPrayerWall={() => { session.dailySeg = 'prayer'; setTab('daily'); }} muted={muted} onMutedChange={setMuted} onPrefsChanged={() => { setPrefsVersion((v) => v + 1); void getStores().then((st) => loadPrefs(st.repo)).then((p) => onAppearance(p.appearance)).catch(() => {}); }} onLockNow={lock} onSecurityChanged={retryLockCheck} onReplayOnboarding={replayOnboarding} />}
        {visited.has('bible') && <View style={{ flex: 1, display: tab === 'bible' ? 'flex' : 'none' }}><BibleHub active={tab === 'bible'} request={bibleReq} onRequestConsumed={() => setBibleReq(null)} onPrefsChanged={() => { void getStores().then((st) => loadPrefs(st.repo)).then((p) => onAppearance(p.appearance)).catch(() => {}); }} onOpenPost={openPost} onExperience={openScripture} notesVersion={notesVersion} posts={POSTS} onOpenJourney={(journeyId, eventId) => { session.pendingJourneyId = journeyId; session.pendingStopId = eventId ?? null; session.dailySeg = 'journey'; setTab('daily'); }} /></View>}
        {tab === 'daily' && <DailyHub muted={muted} onMutedChange={setMuted} onOpenPost={openPost} onChanged={() => setDailyVersion((v) => v + 1)} onOpenScripture={openScripture} onDiscover={() => setTab('discover')} onReturnToSaved={() => setTab('saved')} version={dailyVersion} />}
      </View>
      </View>
      {!wide && <View style={[styles.bar, tab === 'home' && styles.barOnHome]} accessibilityRole="tablist">
        {TABS.map((t) => {
          const on = primaryOf(tab) === t.id;
          const dark = tab === 'home';
          return (
            <Pressable key={t.id} onPress={() => setTab(t.id)} style={styles.tab} accessibilityRole="tab" accessibilityLabel={t.id === 'daily' && !dailyDone ? 'Daily Faith, today’s session not done' : t.label} accessibilityState={{ selected: on }} aria-selected={on} hitSlop={4}>
              <View>
                <Icon name={t.icon} size={22} color={on ? colors.gold : dark ? '#9C9484' : colors.textDim} strokeWidth={on ? 2.2 : 1.75} />
                {t.id === 'daily' && !dailyDone && <View style={styles.dot} testID="daily-dot" />}
              </View>
              <Text style={[styles.label, dark && styles.labelOnHome, on && styles.labelOn]} numberOfLines={1}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>}
      {repo && <PrivacyInviteSheet visible={invite} onCreate={() => { setInvite(false); setInviteSetup(true); }} onLater={() => setInvite(false)} />}
    </SafeAreaView>
    {repo && inviteSetup && <View style={StyleSheet.absoluteFill}><PinSetupFlow repo={repo} onCancel={() => setInviteSetup(false)} onDone={() => { setInviteSetup(false); retryLockCheck(); }} /></View>}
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
  /** Home is always the dark immersive video stage, in either system appearance (matches `barOnHome` below).
      Pure black, not a warm near-black, so the safe-area insets never show a seam against the video's own
      letterboxed backing (`stage.bg`/`mediaBg`), which is pure black too. */
  rootOnHome: { backgroundColor: '#000000' },
  lockError: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md, paddingHorizontal: space.xl },
  lockErrorT: { color: colors.text, fontSize: type.bodyLg, fontWeight: '700', textAlign: 'center' },
  lockErrorD: { color: colors.textDim, fontSize: type.body, textAlign: 'center' },
  lockErrorBtn: { backgroundColor: colors.gold, borderRadius: radius.pill, paddingVertical: space.md, paddingHorizontal: space.xl, marginTop: space.sm },
  lockErrorBtnT: { color: colors.onGold, fontWeight: '700' },
  bar: { flexDirection: 'row', backgroundColor: colors.surface, borderTopColor: colors.line, borderTopWidth: StyleSheet.hairlineWidth, paddingBottom: 2 },
  /** Home's tab bar reads as part of the immersive video experience, in either light or dark system appearance; every other screen keeps its normal adaptive bar. */
  barOnHome: { backgroundColor: '#000000', borderTopColor: '#2A251D' },
  labelOnHome: { color: '#9C9484' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 54, paddingTop: space.xs },
  label: { color: colors.textDim, fontSize: 10.5, marginTop: 3, fontWeight: '600' },
  dot: { position: 'absolute', top: -1, right: -4, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.gold, borderWidth: 1, borderColor: colors.surface },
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
