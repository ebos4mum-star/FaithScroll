import { useBackHandler } from '../state/back';
import { isReadingId, localDate, REF_PREFIX } from '../daily/journey';
import { heartReflectionCard } from '../heart/state';
import { cancelAllReminders, expoReminderAdapter } from '../daily/reminders';
import { dayStreak } from '../daily/streak';
import { PUBLISHED_JOURNEYS, journeyById, stopId } from '../pilgrimage/journeys';
import { computeAchievements, journeyCompletion, loadPilgrimage, mergePilgrimage, savePilgrimage } from '../pilgrimage/progress';
import { Achievements, JourneyDetail, JourneyList, Passport, StopView } from '../pilgrimage/WalkThrough';
import { loadReaderState, saveBookmarks, saveHighlights } from '../scripture/readerState';
import { SavedEncouragementList } from '../heart/HeartScreens';
import { loadHeart, mergeHeart, saveHeart } from '../heart/state';
import { session } from '../state/session';
import { shareText } from '../web/download';
import { pickBackupText } from '../web/pickFile';
import { APP_VERSION } from '../appInfo';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, LayoutAnimation, Platform, Pressable, StyleSheet, Text, TextInput, UIManager, View, useWindowDimensions } from 'react-native';
import { SanctuaryScene } from '../companion/SanctuaryScene';
import { ritualPhase } from '../companion/timeOfDay';
import { useReducedMotion } from '../ui/motion';
import { CollectionCover, CollectionOpen, EmptyBookshelf, EmptyHeartGlow, EmptyRibbon, OpenBookPage } from '../library/LibraryArt';
import { ReadingRoom } from '../library/world/ReadingRoom';
import { SanctumScene } from '../sanctum/SanctumScene';
if (Platform.OS === 'android') UIManager.setLayoutAnimationEnabledExperimental?.(true);
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Alert } from '../ui/alert';
import type { Post } from '../types';
import { getStores, type Stores } from '../db/open';
import { LOCATIONS } from '../data/locations';
import { POSTS } from '../data/posts';
import { Icon, type IconName } from '../ui/Icon';
import { ProbeScreen } from './ProbeScreen';
import { DiagnosticsPanel } from './DiagnosticsPanel';
import { clearPosition } from '../feed/position';
import { CONSENT_PROVIDERS, clearEmbedConsent, hasEmbedConsent, setEmbedConsent, subscribeEmbedConsent } from '../media/embedConsent';
import { loadPrefs, savePrefs, interestOptions, LANGUAGES, DEFAULT_PREFS, type Prefs } from '../state/prefs';
import { buildLibraryBackup, parseLibraryBackup } from '../library/backup';
import type { DayProgress, ReflectionRecord, ViewRecord } from '../db/library';
import { CapsuleHome } from '../capsule/CapsuleScreens';
import { ProtectedGate } from '../pin/ProtectedGate';
import { PrivacyPinScreen } from '../pin/PrivacyPinSettings';
import { AccountScreen } from './AccountScreen';
import { AboutScreen } from './AboutScreen';
import { SupportScreen } from './SupportScreen';
import { PlusScreen } from './PlusScreen';
import { AppearancePicker, ResultNotice, ToggleRow } from '../settings/SettingsArt';
import { SettingsHeader } from '../settings/world/SettingsHeader';
import { GuidelinesScreen } from './GuidelinesScreen';
import { LegalScreen } from './LegalScreen';
import { LEGAL_DOCS } from '../legal/content';
import { NotificationsScreen } from './NotificationsScreen';
import { useCommunity } from '../community/context';
import { BackBar, Banner, Button, Card, Empty, Page, Pill, ScreenTitle, Section, StateCard, k } from '../ui/kit';
import { FadeIn, PressableScale } from '../ui/motion';
import { Column } from '../feed/Publication';
import { colors, lazyStyles, serif, space, type, radius } from '../theme';

type View_ = 'menu' | 'notes' | 'saved' | 'prayers' | 'history' | 'daily' | 'reflections' | 'settings' | 'data' | 'account' | 'support' | 'notifications' | 'guidelines' | 'safety' | 'privacy' | 'terms' | 'contact' | 'about' | 'pinLock';
const MENU: [View_, string, string, IconName][] = [
  ['history', 'Viewing history', 'Used for on-device suggestions only', 'history'],
  ['notifications', 'Notifications', 'Replies, prayers and moderator notices (in-app only)', 'bell'],
  ['guidelines', 'Community guidelines', 'How we pray for and encourage one another', 'help'],
  ['safety', 'Help & safety', 'Crisis resources and Prayer Wall safety', 'help'],
  ['privacy', 'Privacy', 'What stays on your device and what does not', 'help'],
  ['terms', 'Terms of use', 'Draft, pending owner approval', 'help'],
  ['contact', 'Contact & appeals', 'Reach us, request removal, appeal a decision', 'help'],
  ['account', 'Community settings', 'Your anonymous identity for the Prayer Wall, comments and following', 'profile'],
  ['pinLock', 'Privacy & PIN', 'Protect your prayers, reflections, notes and Time Capsule with a PIN', 'shield'],
  ['about', 'About this version', 'What works differently on this device', 'help'],
  ['support', 'Support FaithScroll', 'Optional and voluntary — not active yet', 'like'],
  ['settings', 'Appearance & preferences', 'Appearance, interests, language, trivia, video providers', 'settings'],
  ['data', 'Export & restore', 'Back up everything you wrote', 'export'],
];

const GROUPS: [string, View_[]][] = [
  ['Your device', ['pinLock', 'settings', 'data', 'history']],
  ['Community', ['account', 'notifications', 'guidelines']],
  ['Privacy, help and legal', ['privacy', 'safety', 'terms', 'contact', 'about']],
  ['Support', ['support']],
];
/** Where a secondary screen's "‹ Back" goes, so the same list views can sit under Settings, Saved or Daily Faith. */
const SubCtx = createContext<{ label: string; bare: boolean }>({ label: 'Settings', bare: false });

/** Settings: account, privacy and consent, backup, appearance, help and legal. Opens from the gear on Home. */
export function SettingsScreen({ active = true, onClose, onOpenPost, onOpenPrayerWall, muted, onMutedChange, onPrefsChanged, onReplayOnboarding }: { active?: boolean; onClose: () => void; onOpenPost: (id: string) => void; onOpenPrayerWall: () => void; muted: boolean; onMutedChange: (m: boolean) => void; onPrefsChanged: () => void; onReplayOnboarding?: () => void }) {
  const [view, setView] = useState<View_>('menu');
  useBackHandler(active && view !== 'menu', () => setView('menu'));
  const { community, session } = useCommunity();
  const [unread, setUnread] = useState(0);
  useEffect(() => { if (community.status === 'ready' && session) community.unreadCount().then(setUnread).catch(() => {}); else setUnread(0); }, [community, session, view]);
  const [stores, setStores] = useState<Stores | null>(null);
  const [posts, setPosts] = useState<Post[]>(POSTS);
  useEffect(() => { getStores().then(async (s) => { setStores(s); setPosts(await s.repo.loadPosts()); }).catch(() => {}); }, []);

  if (view === 'notifications') return <Sub title="Notifications" back={() => { setView('menu');  }} pinned><NotificationsScreen onOpenPrayerWall={onOpenPrayerWall} onOpenPost={onOpenPost} onChanged={() => void community.unreadCount().then(setUnread).catch(() => {})} /></Sub>;
  if (view === 'guidelines') return <Sub title="Community guidelines" back={() => setView('menu')} pinned><GuidelinesScreen /></Sub>;
  if (view === 'safety' || view === 'privacy' || view === 'terms' || view === 'contact') return <Sub title={LEGAL_DOCS[view].title} back={() => setView('menu')} pinned><LegalScreen doc={view} /></Sub>;
  if (view === 'about') return <Sub title="About this version" back={() => setView('menu')} pinned><AboutScreen onReplayOnboarding={onReplayOnboarding ? () => { onReplayOnboarding(); onClose(); } : undefined} /></Sub>;
  if (view === 'support') return <Sub title="Support FaithScroll" back={() => setView('menu')} pinned><SupportScreen /></Sub>;
  if (view === 'account') return <Sub title="Community settings" back={() => setView('menu')} pinned><AccountScreen onOpenPrayerWall={onOpenPrayerWall} /></Sub>;
  if (view === 'pinLock') return <Sub title="Privacy & PIN" back={() => setView('menu')} pinned><PrivacyPinScreen /></Sub>;
  if (view === 'menu') {
    return (
      <View style={{ flex: 1 }}>
      <BackBar label="Home" onPress={onClose} />
      <Page pinned>
        <Column>
        <ScreenTitle title="Settings" subtitle="Private by design" />
        <SettingsHeader />
        <View style={st.private} accessibilityLabel="Private by design">
          <Icon name="save" size={18} color={colors.olive} />
          <View style={{ flex: 1 }}>
            <Text style={st.privateT}>Everything stays on this device</Text>
            <Text style={st.privateD}>Your notes, reflections, prayers and history are never uploaded. No account is needed.</Text>
          </View>
        </View>
        {GROUPS.map(([heading, keys], gi) => (
          <FadeIn key={heading} delay={gi * 50} style={{ marginTop: space.xl }}>
            <Text style={k.section} accessibilityRole="header">{heading}</Text>
            <View style={st.group}>
              {keys.map((v, i) => {
                const [, t, d, ic] = MENU.find((m) => m[0] === v)!;
                return (
                  <PressableScale key={v} onPress={() => setView(v)} accessibilityRole="button" accessibilityLabel={t} style={[st.item, i > 0 && st.itemSep]} haptic={null}>
                    <View style={st.menuIcon}><Icon name={ic} size={18} color={colors.gold} /></View>
                    <View style={{ flex: 1 }}><Text style={st.menuT}>{t}{v === 'notifications' && unread > 0 ? `  ·  ${unread >= 100 ? '99+' : unread} unread` : ''}</Text><Text style={st.menuD}>{d}</Text></View>
                    <Icon name="next" size={18} color={colors.textFaint} />
                  </PressableScale>
                );
              })}
            </View>
          </FadeIn>
        ))}
        </Column>
      </Page>
      </View>
    );
  }
  const back = () => setView('menu');
  if (!stores) return <Sub title="Loading" back={back}><Empty text="Opening your library…" /></Sub>;
  if (view === 'history') return <History stores={stores} posts={posts} onOpenPost={onOpenPost} back={back} />;
  if (view === 'settings') return <Settings stores={stores} posts={posts} muted={muted} onMutedChange={onMutedChange} onPrefsChanged={onPrefsChanged} back={back} />;
  return <ProtectedGate><Data stores={stores} back={back} /></ProtectedGate>;
}

/** `pinned`: this sub-page is itself part of Settings (its own menu root, "Community settings", notifications,
 *  legal docs, about, support) and should never collapse the nav -- as opposed to a reading/discovery sub-page
 *  reached from elsewhere (Walk Through the Bible, Passport, Achievements, the Time Capsule), which keeps the
 *  retractable nav `Page` gives it by default. */
function Sub({ title, back, children, flush, pinned = false }: { title: string; back: () => void; children: React.ReactNode; flush?: boolean; pinned?: boolean }) {
  const ctx = useContext(SubCtx);
  if (ctx.bare) return <View>{children}</View>;
  return (
    <View style={{ flex: 1 }}>
      <BackBar label={ctx.label} onPress={back} />
      {flush ? children : <Page pinned={pinned}><Column><ScreenTitle title={title} />{children}</Column></Page>}
    </View>
  );
}

/** Loads a list from local storage. A failure is shown with a Try again button instead of an empty list that looks like "nothing saved" (audit PR-05). */
function useLoad<T>(fn: () => Promise<T>, init: T): [T, () => void, React.ReactNode] {
  const [v, setV] = useState<T>(init);
  const [failed, setFailed] = useState(false);
  const ref = useRef(fn);
  ref.current = fn;
  const load = useCallback(() => { ref.current().then((x) => { setFailed(false); setV(x); }).catch(() => setFailed(true)); }, []);
  useEffect(load, [load]); // once on mount; callers call the returned reload() after changes
  const err = failed ? <Banner title="Couldn't load this list" text="Your library could not be read from this device. Nothing was deleted." action={{ label: 'Try again', onPress: load }} /> : null;
  return [v, load, err];
}

/** A collection's empty state: one decorative illustration (brief §3F) above the usual title/text/action --
 *  never StateCard's own icon circle too, which would just duplicate the illustration. */
function LibraryEmpty({ art, title, text, action }: { art: React.ReactNode; title: string; text: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View style={k.state}>
      {art}
      <Text style={k.stateTitle} accessibilityRole="header">{title}</Text>
      <Text style={k.stateText}>{text}</Text>
      {action && <Button label={action.label} onPress={action.onPress} />}
    </View>
  );
}

function Saved({ stores, posts, onOpenPost, back }: { stores: Stores; posts: Post[]; onOpenPost: (id: string) => void; back: () => void }) {
  const [ids, , loadErr] = useLoad(async () => Object.entries(await stores.repo.getUserStates()).filter(([, s]) => s.saved).map(([id]) => id), [] as string[]);
  const list = posts.filter((p) => ids.includes(p.id));
  return (
    <Sub title="Saved posts" back={back}>
      {loadErr}
      {!list.length && <LibraryEmpty art={<EmptyBookshelf />} title="Keep what speaks to you." text="Save meaningful videos and return to them whenever you need." action={{ label: 'Explore videos', onPress: back }} />}
      {list.map((p, i) => <FadeIn key={p.id} delay={Math.min(i, 6) * 40}><Pressable onPress={() => onOpenPost(p.id)} accessibilityRole="button"><Card><Text style={st.menuT}>{p.title}</Text><Text style={st.menuD}>{p.sourcePlatform} · {p.biblicalLocation}</Text></Card></Pressable></FadeIn>)}
    </Sub>
  );
}
function SavedPrayers({ stores, posts, onOpenPost, back }: { stores: Stores; posts: Post[]; onOpenPost: (id: string) => void; back: () => void }) {
  const [list, reload, loadErr] = useLoad(() => stores.library.savedPrayers(), [] as { packId: string; savedAt: number }[]);
  const reduced = useReducedMotion();
  const remove = async (packId: string) => {
    if (!reduced && Platform.OS !== 'web') LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    await stores.library.unsavePrayer(packId);
    reload();
  };
  return (
    <Sub title="Saved prayers" back={back}>
      {loadErr}
      {/* A reading list, not a writing surface -- kept calm (no ambient motion) so it never competes with reading. */}
      <SanctumScene reduced={reduced} calm />
      {!list.length && <LibraryEmpty art={<EmptyRibbon />} title="Keep the prayers that matter." text="Open Prayer under any post and tap “Save this prayer”." />}
      {list.map((sp, i) => {
        const pack = posts.find((p) => p.pack.id === sp.packId)?.pack ?? LOCATIONS[sp.packId];
        if (!pack) return null;
        return (
          <FadeIn key={sp.packId} delay={Math.min(i, 6) * 40}>
          <Card>
            <Text style={st.menuT}>{pack.name}</Text>
            <Text style={st.prayer}>{pack.prayer}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              <Button label="Open the place" kind="ghost" onPress={() => { const post = posts.find((x) => x.pack.id === sp.packId); if (post) onOpenPost(post.id); }} />
              <Button label="Remove" kind="ghost" onPress={() => remove(sp.packId)} />
            </View>
          </Card>
          </FadeIn>
        );
      })}
    </Sub>
  );
}
function History({ stores, posts, onOpenPost, back }: { stores: Stores; posts: Post[]; onOpenPost: (id: string) => void; back: () => void }) {
  const [list, reload, loadErr] = useLoad(() => stores.library.listHistory(), [] as ViewRecord[]);
  return (
    <Sub title="Viewing history" back={back} pinned>
      {loadErr}
      <Text style={st.menuD}>Only on this device. It shapes your suggestions and is never sent anywhere.</Text>
      {!!list.length && <Button label="Clear viewing history" kind="danger" onPress={() => Alert.alert('Clear history?', 'Suggestions will start fresh.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Clear', style: 'destructive', onPress: async () => { await stores.library.clearHistory(); reload(); } }])} />}
      {!list.length && <Empty text="Nothing yet. Posts you spend a moment on appear here." />}
      {list.map((h) => {
        const p = posts.find((x) => x.id === h.postId);
        return p ? <Pressable key={h.postId} onPress={() => onOpenPost(p.id)} accessibilityRole="button"><Card style={{ paddingVertical: space.md }}><Text style={st.menuT}>{p.title}</Text><Text style={st.menuD}>{new Date(h.lastViewedAt).toLocaleString()} · seen {h.viewCount}×</Text></Card></Pressable> : null;
      })}
    </Sub>
  );
}
function DailyHistory({ stores, name, back }: { stores: Stores; name: (id: string) => string; back: () => void }) {
  const [list, , loadErr] = useLoad(() => stores.library.listDays(90), [] as DayProgress[]);
  return (
    <Sub title="Daily Faith history" back={back}>
      {loadErr}
      {!list.length && <Empty text="Visit Daily Faith to begin your first journey." />}
      {list.map((d) => <Card key={d.date} style={{ paddingVertical: space.md }}><Text style={st.menuT}>{d.date} · {name(d.packId)}</Text><Text style={st.menuD}>{d.completedAt ? 'Completed' : `${Object.values(d.steps).filter(Boolean).length}/5 steps`}</Text></Card>)}
    </Sub>
  );
}
function Reflections({ stores, name, posts, onOpenPost, back }: { stores: Stores; name: (id: string) => string; posts: Post[]; onOpenPost: (id: string) => void; back: () => void }) {
  const [list, reload, loadErr] = useLoad(() => stores.library.listReflections(), [] as ReflectionRecord[]);
  const [text, setText] = useState('');
  const [edit, setEdit] = useState<{ uid: string; body: string } | null>(null);
  const [focused, setFocused] = useState(false);
  const reduced = useReducedMotion();
  return (
    <Sub title="Personal reflections" back={back}>
      {loadErr}
      {/* Calm the whole time a reflection is being written or edited -- the brief's "do not animate excessively
          while users are typing, reading or praying" -- not just while a field literally has focus. */}
      <SanctumScene reduced={reduced} calm={focused || !!edit || text.length > 0} />
      <Text style={st.journalLead}>A private page for your own words. Never shared, never uploaded — only on this device.</Text>
      <TextInput value={text} onChangeText={setText} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} multiline placeholder="What is God showing you today?" placeholderTextColor={colors.textFaint} style={st.journalInput} accessibilityLabel="New reflection" />
      <Button label="Save reflection" disabled={!text.trim()} onPress={async () => { await stores.library.createReflection({ kind: 'free', prompt: 'Free reflection', body: text }); setText(''); reload(); }} />
      {list.length === 0 && <StateCard icon="reflect" title="Your reflections will gather here." text="Whatever you write stays private to this device." />}
      {list.map((r, i) => (
        <FadeIn key={r.uid} delay={Math.min(i, 6) * 40}>
        <Card>
          <Text style={st.menuD}>{new Date(r.updatedAt).toLocaleDateString()} · {r.kind === 'daily' ? `Daily Faith · ${r.packId ? name(r.packId) : ''}` : r.packId ? `Reflection · ${name(r.packId)}` : 'Free reflection'}</Text>
          {(r.kind === 'daily' || r.packId) && <Text style={st.menuD}>{r.prompt}</Text>}
          {edit?.uid === r.uid ? (
            <FadeIn>
              <TextInput value={edit.body} onChangeText={(b) => setEdit({ uid: r.uid, body: b })} multiline style={st.journalInput} accessibilityLabel="Edit reflection" />
              <Button label="Save" onPress={async () => { await stores.library.updateReflection(r.uid, edit.body); setEdit(null); reload(); }} />
            </FadeIn>
          ) : <Text style={st.prayer}>{r.body}</Text>}
          <View style={{ flexDirection: 'row' }}>
            <Button label="Edit" kind="ghost" onPress={() => setEdit({ uid: r.uid, body: r.body })} />
            {r.packId && posts.some((x) => x.pack.id === r.packId) && <Button label="Open the place" kind="ghost" onPress={() => onOpenPost(posts.find((x) => x.pack.id === r.packId)!.id)} />}
            <Button label="Delete" kind="danger" onPress={() => Alert.alert('Delete reflection?', undefined, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: async () => { await stores.library.deleteReflection(r.uid); reload(); } }])} />
          </View>
        </Card>
        </FadeIn>
      ))}
    </Sub>
  );
}
/** Which video providers this browser has agreed to load. Allow or revoke any of them; revoking stops the video at once and Home asks again next time. */
function VideoChoices() {
  const [, bump] = useState(0);
  useEffect(() => subscribeEmbedConsent(() => bump((n) => n + 1)), []);
  return (
    <Section title="Video providers">
      <Text style={st.menuD}>Videos play from YouTube, TikTok, Facebook and Instagram, which may set cookies under their own policies. Nothing loads from a provider until you allow it. Your choices stay in this browser.</Text>
      <View style={st.wrap}>
        {CONSENT_PROVIDERS.map((p) => {
          const on = hasEmbedConsent(p.id);
          return <Pill key={p.id} icon={on ? 'check' : undefined} label={`${p.label}: ${on ? 'allowed' : 'asks first'}`} on={on} a11y={on ? `Revoke ${p.label}` : `Allow ${p.label}`} onPress={() => setEmbedConsent(p.id, !on)} />;
        })}
      </View>
    </Section>
  );
}
function Settings({ stores, posts, muted, onMutedChange, onPrefsChanged, back }: { stores: Stores; posts: Post[]; muted: boolean; onMutedChange: (m: boolean) => void; onPrefsChanged: () => void; back: () => void }) {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [dev, setDev] = useState(false);
  const [plusPreview, setPlusPreview] = useState(false);
  const [taps, setTaps] = useState(0);
  useEffect(() => { loadPrefs(stores.repo).then(setPrefs).catch(() => {}); }, [stores]);
  const update = async (patch: Partial<Prefs>) => { setPrefs((p) => ({ ...p, ...patch })); await savePrefs(stores.repo, patch); onPrefsChanged(); };
  if (dev) return (
    <Sub title="Developer tools" back={() => setDev(false)} flush pinned>
      <DiagnosticsPanel />
      <ProbeScreen muted={muted} onMutedChange={onMutedChange} />
    </Sub>
  );
  if (plusPreview) return <Sub title="FaithScroll Plus" back={() => setPlusPreview(false)} pinned><PlusScreen /></Sub>;
  return (
    <Sub title="Settings" back={back} pinned>
      <Section title="Appearance">
        <AppearancePicker value={prefs.appearance} onChange={(v) => update({ appearance: v })} />
      </Section>
      <Section title="Interests (used on this device only)">
        <View style={st.wrap}>{interestOptions(posts).map((i) => <Pill key={i} label={i} on={prefs.interests.includes(i)} onPress={() => update({ interests: prefs.interests.includes(i) ? prefs.interests.filter((x) => x !== i) : [...prefs.interests, i] })} />)}</View>
      </Section>
      {Platform.OS === 'web' && <VideoChoices />}
      <Section title="Language">
        <View style={st.wrap}>{LANGUAGES.map((l) => <Pill key={l.code} label={l.label} on={prefs.language === l.code} onPress={() => l.available && update({ language: l.code })} />)}</View>
        <Text style={st.menuD}>All current teaching content is in English. Other languages are planned.</Text>
      </Section>
      <Section title="Bible trivia">
        <ToggleRow label="Occasional questions in Home" value={prefs.triviaEnabled} onValueChange={(v) => update({ triviaEnabled: v })} a11y="Show Bible trivia in Home" />
      </Section>
      <Section title="Your feed choices">
        <Text style={st.menuD}>{prefs.following.length} followed creator{prefs.following.length === 1 ? '' : 's'} · {prefs.notInterested.length} hidden post{prefs.notInterested.length === 1 ? '' : 's'}. These only shape Home on this device.</Text>
        <View style={st.wrap}>
          <Pill label="Unhide all posts" a11y="Reset hidden posts" onPress={() => prefs.notInterested.length > 0 && update({ notInterested: [] })} />
          <Pill label="Unfollow all creators" onPress={() => prefs.following.length > 0 && update({ following: [] })} />
        </View>
      </Section>
      <Section title="About">
        {/* Audit PR-14: developer tools are not part of the normal experience. In a development build, tap the
            version five times to reveal them. The __DEV__ check (not just the tap count) keeps this gate closed
            in production -- without it, any production user could find the five-tap sequence and reach
            not-for-sale preview screens never meant to be reachable outside development. */}
        <Pressable onPress={() => setTaps((n) => n + 1)} accessibilityRole="text" accessibilityLabel={`FaithScroll version ${APP_VERSION}`}><Text style={st.menuD}>FaithScroll {APP_VERSION}</Text></Pressable>
        {(__DEV__ && taps >= 5) && <Button label="Open playback probe & diagnostics" kind="ghost" onPress={() => setDev(true)} />}
        {/* Batch 8: a design-only, not-for-sale visual preview of a possible future FaithScroll Plus membership --
            kept behind the same developer-tools gate as the diagnostics above, never offered to a production user
            from the regular Settings menu, since no subscription or purchase system exists in this app. */}
        {(__DEV__ && taps >= 5) && <Button label="Preview FaithScroll Plus (design, not for sale)" kind="ghost" onPress={() => setPlusPreview(true)} />}
      </Section>
    </Sub>
  );
}
function Data({ stores, back }: { stores: Stores; back: () => void }) {
  const [paste, setPaste] = useState('');
  const [exportMsg, setExportMsg] = useState<string | null>(null);
  const [exportOk, setExportOk] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [msgOk, setMsgOk] = useState(true);
  const exportAll = async () => {
    const [notes, reflections, sp, st_, daily, mine, timeCapsule, multiDay] = await Promise.all([stores.repo.exportNotes(), stores.library.listReflections(), stores.library.savedPrayers(), stores.repo.getUserStates(), stores.library.listDays(1000), stores.wall.myRequests(), stores.library.listCapsules(), stores.library.listMultiDay()]);
    const rs = await loadReaderState(stores.repo);
    const pilgrimage = await loadPilgrimage(stores.repo);
    const heart = await loadHeart(stores.repo);
    const json = buildLibraryBackup({ notes, reflections, savedPrayers: sp.map((x) => x.packId), savedPosts: Object.entries(st_).filter(([, v]) => v.saved).map(([k]) => k), daily, myPrayerRequests: mine, bible: { highlights: rs.highlights, bookmarks: rs.bookmarks }, pilgrimage, heart, timeCapsule, multiDay });
    // PR-13: delivered as a real file (share sheet / download), so size is no longer a truncation risk. Text sharing is only the fallback.
    const how = await shareText('FaithScroll library backup', json, 'faithscroll-library.json');
    setExportOk(how !== 'failed');
    setExportMsg(how === 'text' ? 'File sharing is unavailable here, so the backup was shared as text. Very long text can be cut off by some apps; use Restore on a spare copy to confirm it is complete.' : how === 'failed' ? 'Could not export. Nothing was changed.' : how === 'download' ? 'Backup downloaded.' : null);
  };
  const restore = async () => {
    try {
      const lib = parseLibraryBackup(paste);
      const n = await stores.repo.importNotes(lib.notes);
      const r = await stores.library.importReflections(lib.reflections);
      const d = await stores.library.importDays(lib.daily);
      const m = await stores.wall.importMine(lib.myPrayerRequests);
      const tc = lib.timeCapsule ? await stores.library.importCapsules(lib.timeCapsule) : 0;
      if (lib.multiDay) await stores.library.importMultiDay(lib.multiDay);
      for (const id of lib.savedPrayers) await stores.library.savePrayer(id);
      for (const id of lib.savedPosts) await stores.repo.setUserState(id, { saved: true });
      if (lib.bible) { // merge: restored marks never remove the ones already here
        const cur = await loadReaderState(stores.repo);
        await saveHighlights(stores.repo, { ...lib.bible.highlights, ...cur.highlights });
        await saveBookmarks(stores.repo, [...cur.bookmarks, ...lib.bible.bookmarks.filter((b) => !cur.bookmarks.some((c) => c.ref === b.ref))]);
      }
      if (lib.pilgrimage) { // merge: restored journey progress and passport stamps never remove the ones already here
        const cur = await loadPilgrimage(stores.repo);
        await savePilgrimage(stores.repo, mergePilgrimage(cur, lib.pilgrimage));
      }
      if (lib.heart) { // merge: restored favorites, featured topics and saved encouragement cards never remove the ones already here
        const cur = await loadHeart(stores.repo);
        await saveHeart(stores.repo, mergeHeart(cur, lib.heart));
      }
      setMsgOk(true); setMsg(`Restored ${n.added + n.updated} notes, ${r} reflections, ${d} journeys, ${m} requests, ${tc} time capsules.`); setPaste('');
    } catch (e) { setMsgOk(false); setMsg((e as Error).message); }
  };
  const eraseAll = () => Alert.alert('Delete all your data on this device?', 'This permanently deletes your notes, reflections, saved posts and prayers, Daily Faith progress, your own prayer requests, viewing history, feed position and settings. Export a backup first if you want to keep any of it.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete everything', style: 'destructive', onPress: async () => {
      try {
        await stores.repo.eraseAllPersonalData();
        clearPosition(); clearEmbedConsent();
        if (Platform.OS !== 'web') await cancelAllReminders(expoReminderAdapter()).catch(() => {});
        setMsgOk(true); setMsg('Everything was deleted from this device. Close and reopen FaithScroll to start fresh.');
      }
      catch (e) { setMsgOk(false); setMsg(`Could not delete everything: ${(e as Error).message}`); }
    } },
  ]);
  return (
    <Sub title="Export & restore" back={back} pinned>
      <Text style={st.menuD}>One JSON file with your notes, reflections, saved posts and prayers, Daily Faith progress, time capsules and your own prayer requests. Viewing history is not included. Nothing is uploaded: you choose where it goes.</Text>
      <Text style={[st.menuD, { color: colors.danger, fontWeight: '700' }]} accessibilityRole="alert">
        This file is plain, unencrypted text — anyone who opens it can read everything in it, even with a
        PIN set on FaithScroll itself. Your PIN protects access inside the app, not this exported copy.
        Store or send it somewhere only you can reach.
      </Text>
      <Button label="Export my library" onPress={exportAll} />
      {exportMsg && <ResultNotice text={exportMsg} tone={exportOk ? 'success' : 'error'} />}
      {Platform.OS !== 'web' && <Section title="Delete my data"><Text style={st.menuD}>Removes everything you have saved in FaithScroll from this device. This cannot be undone.</Text><Button label="Delete all my data on this device" kind="danger" onPress={eraseAll} /></Section>}
      <Section title="Restore">
        <TextInput value={paste} onChangeText={setPaste} multiline placeholder="Paste a FaithScroll library backup here" placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Backup text" />
        <Button label="Choose backup file…" kind="ghost" onPress={() => { pickBackupText().then((t) => { if (t !== null) setPaste(t); }).catch((e: Error) => { setMsgOk(false); setMsg(e.message); }); }} />
        <Button label="Restore (merges, never deletes)" disabled={!paste.trim()} onPress={restore} />
        {msg && <ResultNotice text={msg} tone={msgOk ? 'success' : 'error'} />}
      </Section>
    </Sub>
  );
}

function useLibrary(): { stores: Stores | null; posts: Post[] } {
  const [stores, setStores] = useState<Stores | null>(null);
  const [posts, setPosts] = useState<Post[]>(POSTS);
  useEffect(() => { getStores().then(async (s) => { setStores(s); setPosts(await s.repo.loadPosts()); }).catch(() => {}); }, []);
  return { stores, posts };
}

const LIBRARY_TITLE: Record<'stories' | 'prayers' | 'encouragement', string> = { stories: 'Saved Stories', prayers: 'Saved Prayers', encouragement: 'For Your Heart' };

/** Personal Library (Batch 7, brief §3): a bookshelf of your saved stories, prayers and encouragement,
 *  each its own illustrated collection rather than another gradient-header dashboard. Opens from the
 *  bookmark on Home. The data underneath (saved posts, saved prayers, saved encouragement cards) is
 *  unchanged -- this only redesigns how it is browsed. */
export function SavedScreen({ active = true, onClose, onOpenPost, onOpenEncouragement, version = 0 }: { active?: boolean; onClose: () => void; onOpenPost: (id: string) => void; onOpenEncouragement?: (topicId: string, cardId: string) => void; version?: number }) {
  const { stores, posts } = useLibrary();
  const reduced = useReducedMotion();
  const [seg, setSeg] = useState<'shelf' | 'stories' | 'prayers' | 'encouragement'>('shelf');
  const [counts, setCounts] = useState<[number, number, number]>([0, 0, 0]);
  const goBack = useCallback(() => { if (seg === 'shelf') onClose(); else setSeg('shelf'); }, [seg, onClose]);
  useBackHandler(active, goBack);
  useEffect(() => {
    if (!stores) return;
    Promise.all([stores.repo.getUserStates(), stores.library.savedPrayers(), loadHeart(stores.repo)]).then(([us, sp, h]) => setCounts([Object.values(us).filter((x) => x.saved).length, sp.length, h.savedCards.length])).catch(() => {});
  }, [stores, seg, version]);
  return (
    <SubCtx.Provider value={{ label: seg === 'shelf' ? 'Home' : 'Library', bare: false }}>
      <Sub title={seg === 'shelf' ? 'Personal Library' : LIBRARY_TITLE[seg]} back={goBack}>
        {!stores ? <Empty text="Opening your library…" /> : seg === 'shelf' ? (
          <View>
            <ReadingRoom savedTotal={counts[0] + counts[1] + counts[2]} reduced={reduced} />
            <View style={st.shelfGrid} accessibilityRole="menu">
              <CollectionCover kind="stories" count={counts[0]} onPress={() => setSeg('stories')} />
              <CollectionCover kind="prayers" count={counts[1]} onPress={() => setSeg('prayers')} />
              <CollectionCover kind="heart" count={counts[2]} onPress={() => setSeg('encouragement')} />
            </View>
          </View>
        ) : (
          <CollectionOpen>
            <SubCtx.Provider value={{ label: 'Library', bare: true }}>
              {seg === 'stories' && <><OpenBookPage /><Saved key="s" stores={stores} posts={posts} onOpenPost={onOpenPost} back={goBack} /></>}
              {seg === 'prayers' && <ProtectedGate><SavedPrayers key="p" stores={stores} posts={posts} onOpenPost={onOpenPost} back={goBack} /></ProtectedGate>}
              {seg === 'encouragement' && (counts[2] === 0
                ? <LibraryEmpty art={<EmptyHeartGlow />} title="Keep what lifts you." text="Tap Save under any encouragement card in For Your Heart and it will appear here." />
                : <SavedEncouragementList key="h" stores={stores} onOpenCard={(topicId, cardId) => onOpenEncouragement?.(topicId, cardId)} />)}
            </SubCtx.Provider>
          </CollectionOpen>
        )}
      </Sub>
    </SubCtx.Provider>
  );
}

type JView = 'home' | 'reflections' | 'prayers' | 'history' | 'walkthrough' | 'journey' | 'stop' | 'passport' | 'achievements' | 'capsule';
/** Daily Faith → Journey: the streak plus your reflections, saved prayers, past journeys, Walk Through the Bible, your passport and achievements. */
export function JourneyTab({ active = true, onToday, onOpenPost, version = 0, onChanged }: { active?: boolean; onToday: () => void; onOpenPost: (id: string) => void; version?: number; onChanged?: () => void }) {
  const { stores, posts } = useLibrary();
  const pending = session.pendingJourneyId;
  const pendingStop = pending && session.pendingStopId ? journeyById(pending)?.stops.findIndex((s) => stopId(s) === session.pendingStopId) : -1;
  const [view, setView] = useState<JView>(pending ? (pendingStop !== undefined && pendingStop >= 0 ? 'stop' : 'journey') : 'home');
  const [journeyId, setJourneyId] = useState<string | null>(pending);
  const [stopIndex, setStopIndex] = useState(pendingStop && pendingStop >= 0 ? pendingStop : 0);
  const [bump, setBump] = useState(0);
  useEffect(() => { session.pendingJourneyId = null; session.pendingStopId = null; }, []);
  useBackHandler(active && view !== 'home', () => (view === 'stop' ? setView('journey') : setView('home')));
  const [streak, setStreak] = useState({ current: 0, doneToday: false, total: 0 });
  const [counts, setCounts] = useState({ reflections: 0, prayers: 0, history: 0, capsules: 0 });
  const [stamps, setStamps] = useState(0);
  // `null` means "not loaded yet" — SanctuaryScene relies on this to tell a real achievement just being
  // earned apart from the real count simply finishing its first fetch (see SanctuaryScene.tsx's doc comment).
  const [earned, setEarned] = useState<number | null>(null);
  const [continueJourneyId, setContinueJourneyId] = useState<string | null>(null);
  useEffect(() => {
    if (!stores || view !== 'home') return;
    let alive = true;
    Promise.all([stores.library.listDays(365), stores.library.listReflections(), stores.library.savedPrayers(), loadPilgrimage(stores.repo), stores.library.listCapsules()]).then(([dy, rf, sp, pil, tc]) => {
      if (!alive) return;
      setStreak(dayStreak(dy, localDate()));
      setCounts({ reflections: rf.length, prayers: sp.length, history: dy.filter((d) => d.completedAt).length, capsules: tc.length });
      setStamps(Object.keys(pil.firstExploredAt).length);
      setEarned(computeAchievements(pil, dy).filter((a) => a.earned).length);
      const inProgress = PUBLISHED_JOURNEYS.find((j) => pil.progress[j.id] && !journeyCompletion(pil, j).finished);
      setContinueJourneyId(inProgress?.id ?? null);
    }).catch(() => {});
    return () => { alive = false; };
  }, [stores, view, version, bump]);
  const name = (id: string) => {
    if (isReadingId(id)) return id.slice(REF_PREFIX.length);
    const heartCard = heartReflectionCard(id);
    if (heartCard) return `For Your Heart · ${heartCard.title}`;
    return posts.find((p) => p.pack.id === id)?.pack.name ?? LOCATIONS[id]?.name ?? id;
  };
  const back = () => setView('home');
  const openJourney = (id: string) => { setJourneyId(id); setView('journey'); };
  const openStop = (i: number) => { setStopIndex(i); setView('stop'); };
  const reduced = useReducedMotion();
  const dims = useWindowDimensions();
  if (view !== 'home' && !stores) return <Empty text="Opening your library…" />;
  if (view === 'reflections' && stores) return <SubCtx.Provider value={{ label: 'Journey', bare: false }}><ProtectedGate><Reflections stores={stores} name={name} posts={posts} onOpenPost={onOpenPost} back={back} /></ProtectedGate></SubCtx.Provider>;
  if (view === 'prayers' && stores) return <SubCtx.Provider value={{ label: 'Journey', bare: false }}><ProtectedGate><SavedPrayers stores={stores} posts={posts} onOpenPost={onOpenPost} back={back} /></ProtectedGate></SubCtx.Provider>;
  if (view === 'history' && stores) return <SubCtx.Provider value={{ label: 'Journey', bare: false }}><DailyHistory stores={stores} name={name} back={back} /></SubCtx.Provider>;
  {/* Round 4: a coordinated fade (FadeIn) on the two sub-views this tab itself controls when leaving Home --
      the "walkthrough" list and the "journey" detail it opens into -- so stepping from a Spiritual Companion
      milestone into Biblical Journeys reads as one motion rather than an abrupt swap. "stop" is left untouched:
      WalkThrough.tsx already gives it its own cinematic opening transition, which this must not duplicate. */}
  if (view === 'walkthrough' && stores) return <SubCtx.Provider value={{ label: 'Journey', bare: false }}><Sub title="Walk Through the Bible" back={back}><FadeIn k="walkthrough"><JourneyList stores={stores} posts={posts} onOpenJourney={openJourney} /></FadeIn></Sub></SubCtx.Provider>;
  if (view === 'journey' && stores && journeyId) return <Page><Column><FadeIn k={journeyId}><JourneyDetail stores={stores} posts={posts} journeyId={journeyId} onOpenStop={openStop} back={() => setView('walkthrough')} /></FadeIn></Column></Page>;
  if (view === 'stop' && stores && journeyId) return <Page><Column><StopView stores={stores} posts={posts} journeyId={journeyId} stopIndex={stopIndex} onOpenPost={onOpenPost} onChangeStop={setStopIndex} onComplete={() => { setBump((n) => n + 1); onChanged?.(); }} back={() => setView('journey')} /></Column></Page>;
  if (view === 'passport' && stores) return <SubCtx.Provider value={{ label: 'Journey', bare: false }}><Sub title="My Biblical Passport" back={back}><Passport stores={stores} posts={posts} onOpenPost={onOpenPost} /></Sub></SubCtx.Provider>;
  if (view === 'achievements' && stores) return <SubCtx.Provider value={{ label: 'Journey', bare: false }}><Sub title="Achievements" back={back}><Achievements stores={stores} /></Sub></SubCtx.Provider>;
  if (view === 'capsule' && stores) return <SubCtx.Provider value={{ label: 'Journey', bare: false }}><Sub title="Spiritual Time Capsule" back={back}><ProtectedGate><CapsuleHome stores={stores} /></ProtectedGate></Sub></SubCtx.Provider>;
  const continueJourneyTitle = continueJourneyId ? (journeyById(continueJourneyId)?.title ?? null) : null;
  const phase = ritualPhase();
  const sceneWidth = Math.min(dims.width - space.lg * 2, 640);
  const sceneHeight = Math.max(320, Math.round(Math.min(sceneWidth * 0.82, 460)));
  return (
    <Page>
      <Column>
        <FadeIn style={st.sanctuaryWrap}>
          <SanctuaryScene
            phase={phase}
            reduced={reduced}
            width={sceneWidth}
            height={sceneHeight}
            streak={streak}
            counts={counts}
            stamps={stamps}
            earned={earned}
            continueJourneyTitle={continueJourneyTitle}
            onDailyFaith={onToday}
            onScripture={() => (continueJourneyId ? openJourney(continueJourneyId) : setView('walkthrough'))}
            onPrayers={() => setView('prayers')}
            onReflections={() => setView('reflections')}
            onHistory={() => setView('history')}
            onPassport={() => setView('passport')}
            onAchievements={() => setView('achievements')}
            onCapsule={() => setView('capsule')}
          />
        </FadeIn>
        <FadeIn delay={60}>
          <Text style={st.sanctuaryHint} accessibilityRole="header">
            {streak.total === 0
              ? 'Welcome. Tap the shrine to begin this together.'
              : streak.doneToday
                ? `You visited the shrine today. ${streak.current} ${streak.current === 1 ? 'day' : 'days'} walking together.`
                : 'Welcome back — your sanctuary remembers where you left off.'}
          </Text>
        </FadeIn>
      </Column>
    </Page>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  shelfGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  menuT: { color: colors.text, fontSize: type.bodyLg, fontWeight: '600' },
  menuD: { color: colors.textDim, fontSize: type.small, lineHeight: 19, marginTop: 3 },
  prayer: { color: colors.text, fontFamily: serif, fontSize: type.bodyLg, lineHeight: 25, marginTop: space.sm },
  back: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.md, paddingTop: space.sm, paddingBottom: 2 },
  group: { backgroundColor: colors.surface, borderRadius: radius.lg, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md, paddingHorizontal: space.lg, minHeight: 64 },
  itemSep: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  private: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start', backgroundColor: colors.oliveSoft, borderRadius: radius.lg, padding: space.lg, marginTop: space.sm },
  privateT: { color: colors.olive, fontWeight: '700', fontSize: type.body },
  privateD: { color: colors.text, fontSize: type.small, lineHeight: 19, marginTop: space.xs },
  menuIcon: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: colors.surfaceHi, alignItems: 'center', justifyContent: 'center' },
  backT: { color: colors.gold, fontSize: type.bodyLg, fontWeight: '700' },
  input: { backgroundColor: colors.surfaceHi, color: colors.text, borderRadius: radius.md, padding: space.md, minHeight: 80, marginVertical: space.sm, fontSize: type.bodyLg, textAlignVertical: 'top' },
  journalLead: { color: colors.textDim, fontSize: type.small, fontStyle: 'italic', marginBottom: space.sm },
  journalInput: { backgroundColor: colors.surfaceHi, color: colors.text, fontFamily: serif, borderRadius: radius.md, padding: space.lg, minHeight: 120, marginVertical: space.sm, fontSize: type.bodyLg, lineHeight: 25, textAlignVertical: 'top' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  sw: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sanctuaryWrap: { alignItems: 'center', marginBottom: space.md },
  sanctuaryHint: { color: colors.textDim, fontSize: type.small, textAlign: 'center', marginBottom: space.lg },
}));
