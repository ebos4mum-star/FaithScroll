import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import type { Post } from '../types';
import { getStores, type Stores } from '../db/open';
import { POSTS } from '../data/posts';
import { withoutHeld } from '../catalog/holds';
import { useCommunity } from '../community/context';
import { loadPrefs, savePrefs, type Prefs, DEFAULT_PREFS } from '../state/prefs';
import { dayStreak } from '../daily/streak';
import { buildJourney, buildReadingJourney, isComplete, isReadingId, JOURNEY_STEPS, localDate, pickJourneyPack, pickReadingRef, READING_PRAYER_STEPS, READING_STEP_LABEL, REF_PREFIX, STEP_LABEL, type JourneyStep } from '../daily/journey';
import { applyReminder, expoReminderAdapter, parseTime } from '../daily/reminders';
import type { DayProgress, ReflectionRecord } from '../db/library';
import { EmbedPlayer } from '../media/EmbedPlayer';
import { NativeVideo } from '../media/NativeVideo';
import { BackBar, Button, Card, Empty, Eyebrow, Page, ScreenTitle, Section, Skeleton, StateCard } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { PassageReader } from '../scripture/PassageReader';
import { Column, Para, PrayerBlock, PubSection, ReflectionPanel } from '../feed/Publication';
import { FadeIn, PressableScale, haptic, useReducedMotion } from '../ui/motion';
import { colors, lazyStyles, serif, space, type, radius } from '../theme';
import { PUBLISHED_JOURNEYS, journeyById } from '../pilgrimage/journeys';
import { journeyCompletion, loadPilgrimage } from '../pilgrimage/progress';
import { FeaturedHeart, ExploreTopics, TopicLanding, EncouragementDeck, GuidedExperience, MultiDayJourney } from '../heart/HeartScreens';
import { session } from '../state/session';

type HeartView = 'none' | 'explore' | 'topic' | 'deck' | 'guided' | 'journey';

export function DailyFaithScreen({ active, muted, onMutedChange, onOpenPost, onChanged, onOpenScripture, onOpenPrayer, onOpenJourney, onDiscover, onReturnToSaved }: { active: boolean; muted: boolean; onMutedChange: (m: boolean) => void; onOpenPost: (id: string) => void; onChanged: () => void; onOpenScripture?: (reference: string) => void; onOpenPrayer?: () => void; onOpenJourney?: (journeyId: string) => void; onDiscover?: () => void; onReturnToSaved?: () => void }) {
  const { community } = useCommunity();
  const { width } = useWindowDimensions();
  const [stores, setStores] = useState<Stores | null>(null);
  const [posts, setPosts] = useState<Post[]>(POSTS);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [day, setDay] = useState<DayProgress | null>(null);
  const [history, setHistory] = useState<DayProgress[]>([]);
  const [reflections, setReflections] = useState<ReflectionRecord[]>([]);
  const [step, setStep] = useState<JourneyStep>('scripture');
  const [text, setText] = useState('');
  const [time, setTime] = useState('');
  const [remMsg, setRemMsg] = useState<string | null>(null);
  const today = localDate();
  const [loadErr, setLoadErr] = useState(false);
  const [ownPrayer, setOwnPrayer] = useState('');
  const [ownPrayerSaved, setOwnPrayerSaved] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [prayerSaved, setPrayerSaved] = useState(false);
  const [editing, setEditing] = useState(false);
  const resume = session.heartResume;
  const [heartView, setHeartView] = useState<HeartView>(resume ? 'deck' : 'none');
  const [heartTopicId, setHeartTopicId] = useState<string | null>(resume?.topicId ?? null);
  const [heartStartCardId, setHeartStartCardId] = useState<string | undefined>(resume?.cardId ?? undefined);
  const [continueJourneyId, setContinueJourneyId] = useState<string | null>(null);
  useEffect(() => { if (session.heartResume) session.heartResume = null; }, []);

  const refresh = useCallback(async (s: Stores) => {
    const [d, h, r] = await Promise.all([s.library.getDay(today), s.library.listDays(), s.library.listReflections()]);
    setDay(d); setHistory(h); setReflections(r);
  }, [today]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const s = await getStores();
      const [p, pr] = await Promise.all([s.repo.loadPosts().then((ps) => withoutHeld(ps, community)), loadPrefs(s.repo)]);
      if (!alive) return;
      setStores(s); setPosts(p); setPrefs(pr); setTime(pr.reminder ?? '');
      let d = await s.library.getDay(today);
      if (!d) {
        const past = (await s.library.listDays()).map((x) => x.packId);
        // With no published story the day uses a reading from the plan, so Five Minutes with God never depends on the catalog.
        d = await s.library.startDay(today, p.length === 0 ? REF_PREFIX + pickReadingRef(today, past) : pickJourneyPack(today, p, pr.interests, past).id);
      }
      await refresh(s);
      const first = JOURNEY_STEPS.find((x) => !d!.steps[x]);
      if (first) setStep(first);
      setLoadErr(false);
    })().catch(() => { if (alive) setLoadErr(true); });
    return () => { alive = false; };
  }, [today, refresh, attempt]);
  useEffect(() => { if (!stores || !day) return; void stores.library.savedPrayers().then((l) => setPrayerSaved(l.some((x) => x.packId === day.packId))).catch(() => {}); }, [stores, day]);
  useEffect(() => {
    if (!stores) return;
    let alive = true;
    loadPilgrimage(stores.repo).then((pil) => {
      if (!alive) return;
      const inProgress = PUBLISHED_JOURNEYS.find((j) => pil.progress[j.id] && !journeyCompletion(pil, j).finished);
      setContinueJourneyId(inProgress?.id ?? null);
    }).catch(() => {});
    return () => { alive = false; };
  }, [stores, heartView]);
  const openHeartTopic = (id: string, cardId?: string) => { setHeartTopicId(id); setHeartStartCardId(cardId); setHeartView('topic'); };
  const togglePrayer = async () => {
    if (!stores || !day) return;
    if (prayerSaved) await stores.library.unsavePrayer(day.packId); else await stores.library.savePrayer(day.packId);
    setPrayerSaved(!prayerSaved);
  };

  const journey = useMemo(() => {
    if (!day) return null;
    if (isReadingId(day.packId)) return buildReadingJourney(today, day.packId.slice(REF_PREFIX.length));
    const pack = posts.find((p) => p.pack.id === day.packId)?.pack;
    // The story this day started with is no longer published: keep the day going with a reading instead of leaving it stuck.
    return pack ? buildJourney(today, pack, posts) : buildReadingJourney(today, pickReadingRef(today, history.map((h) => h.packId)));
  }, [day, posts, today, history]);

  const finish = async (s: JourneyStep) => {
    if (!stores || !day) return;
    haptic(s === 'reflect' ? 'success' : 'tap');
    const upd = await stores.library.setStep(today, s, true);
    if (upd && isComplete(upd.steps)) await stores.library.completeDay(today);
    await refresh(stores);
    const next = JOURNEY_STEPS[JOURNEY_STEPS.indexOf(s) + 1];
    if (next) setStep(next);
    onChanged();
  };
  const todays = reflections.find((r) => r.kind === 'daily' && r.refDate === today) ?? null;
  const saveReflection = async () => {
    if (!stores || !journey || !text.trim()) return;
    if (todays) { await stores.library.updateReflection(todays.uid, text); setText(''); setEditing(false); await refresh(stores); return; }
    await stores.library.createReflection({ kind: 'daily', refDate: today, packId: journey.pack?.id ?? REF_PREFIX + journey.scripture.reference, prompt: journey.reflectionPrompt, body: text });
    setText('');
    await finish('reflect');
  };
  const setReminder = async (value: string | null) => {
    if (!stores) return;
    const res = await applyReminder(expoReminderAdapter(), value).catch(() => ({ ok: false, reason: 'Reminders are not available in this build.' }));
    if (res.ok) { await savePrefs(stores.repo, { reminder: value }); setPrefs((p) => ({ ...p, reminder: value })); setRemMsg(value ? `Daily reminder set for ${value}.` : 'Reminder turned off.'); }
    else setRemMsg(res.reason ?? 'Could not set the reminder.');
  };

  if (heartView !== 'none' && !stores) return <Empty text="Opening your library…" />;
  if (heartView === 'explore' && stores) return <Page><BackBar label="Today" onPress={() => setHeartView('none')} /><ExploreTopics stores={stores} onOpenTopic={(id) => { setHeartTopicId(id); setHeartStartCardId(undefined); setHeartView('topic'); }} back={() => setHeartView('none')} /></Page>;
  if (heartView === 'topic' && stores && heartTopicId) return <Page><BackBar label="For Your Heart" onPress={() => setHeartView('explore')} /><TopicLanding stores={stores} posts={posts} topicId={heartTopicId} onBegin={(cardId) => { setHeartStartCardId(cardId); setHeartView('deck'); }} onGuided={(cardId) => { setHeartStartCardId(cardId); setHeartView('guided'); }} onMultiDay={() => setHeartView('journey')} onOpenTopic={(id) => openHeartTopic(id)} back={() => setHeartView('explore')} /></Page>;
  if (heartView === 'journey' && stores && heartTopicId) return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <MultiDayJourney stores={stores} topicId={heartTopicId} onReadChapter={(ref) => onOpenScripture?.(ref)} back={() => setHeartView('topic')} />
    </View>
  );
  if (heartView === 'guided' && stores && heartTopicId) return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <GuidedExperience
        stores={stores} topicId={heartTopicId} startCardId={heartStartCardId}
        onReadChapter={(ref) => onOpenScripture?.(ref)}
        back={() => setHeartView('topic')}
      />
    </View>
  );
  if (heartView === 'deck' && stores && heartTopicId) return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <EncouragementDeck
        stores={stores} posts={posts} topicId={heartTopicId} startCardId={heartStartCardId}
        onWatch={onOpenPost}
        onOpenJourney={(journeyId) => { session.pendingJourneyId = journeyId; onOpenJourney?.(journeyId); }}
        onReadChapter={(ref) => onOpenScripture?.(ref)}
        back={() => {
          if (session.heartReturnTo === 'saved') { session.heartReturnTo = null; onReturnToSaved?.(); return; }
          setHeartView('topic');
        }}
      />
    </View>
  );
  if (loadErr && (!journey || !day)) return <Page><Column><ScreenTitle title="Five Minutes with God" subtitle="Today’s journey could not be prepared" /><StateCard icon="daily" title="Your library did not open" text="Nothing was lost. Try again; if it keeps happening, close and reopen FaithScroll." action={{ label: 'Try again', onPress: () => { setLoadErr(false); setAttempt((n) => n + 1); } }} /></Column></Page>;
  if (!journey || !day) return <Page><Column><ScreenTitle title="Five Minutes with God" subtitle="Preparing today’s journey…" /><Skeleton height={14} width="40%" /><Skeleton height={28} width="70%" style={{ marginTop: space.md }} /><Skeleton height={14} style={{ marginTop: space.lg }} /><Skeleton height={14} style={{ marginTop: space.sm }} /><Skeleton height={14} width="85%" style={{ marginTop: space.sm }} /></Column></Page>;
  const p = journey.pack;
  const labels = p ? STEP_LABEL : READING_STEP_LABEL;
  const journeyName = (id: string) => (isReadingId(id) ? id.slice(REF_PREFIX.length) : posts.find((x) => x.pack.id === id)?.pack.name ?? id);
  const saveOwnPrayer = async () => {
    if (!stores || !ownPrayer.trim()) return;
    await stores.library.createReflection({ kind: 'free', packId: journey.pack?.id ?? REF_PREFIX + journey.scripture.reference, prompt: `Prayer · ${journey.scripture.reference}`, body: ownPrayer });
    setOwnPrayer(''); setOwnPrayerSaved(true); await refresh(stores);
  };
  const done = isComplete(day.steps);
  const mediaH = Math.round(Math.min(width * 1.05, 440));

  const streak = dayStreak(history, today);
  const streakText = streak.current > 0 ? `${streak.current} ${streak.current === 1 ? 'day' : 'days'} in a row.` : 'A new streak begins today.';
  const doneCount = JOURNEY_STEPS.filter((s) => day.steps[s]).length;
  const idx = JOURNEY_STEPS.indexOf(step);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const niceDate = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const phase: RitualPhase = hour < 5 ? 'night' : hour < 11 ? 'morning' : hour < 17 ? 'afternoon' : hour < 21 ? 'evening' : 'night';

  return (
    <Page>
      <Column>
      <FadeIn k={`${doneCount}${done}`} style={st.welcome}>
        <WelcomeFlourish />
        <View style={st.welcomeRow}>
          <RitualBadge phase={phase} />
          <View style={{ flex: 1 }}>
            <Eyebrow>Five Minutes with God</Eyebrow>
            <Text style={st.greet} accessibilityRole="header">{doneCount === 0 ? greeting : done ? 'Thank you for this time' : 'Welcome back'}</Text>
            <Text style={st.date}>{niceDate}</Text>
          </View>
          {done && <CompletionSeal today={today} />}
        </View>
        <Text style={st.sub}>{done ? `You finished today’s journey: ${p ? p.name : journey.scripture.reference}. ${streakText} Return whenever you can; missing a day never loses anything.` : `Five quiet minutes with ${p ? p.name : journey.scripture.reference}. Scripture, a short watch, a teaching, a prayer and one question to carry with you.`}</Text>
        {streak.current > 0 && (
          <View style={st.streakChip}>
            <Icon name="sparkle" size={13} color={colors.gold} />
            <Text style={st.streakChipT}>{streak.current} {streak.current === 1 ? 'day' : 'days'} in a row</Text>
          </View>
        )}
      </FadeIn>
      <RitualProgress doneCount={doneCount} total={JOURNEY_STEPS.length} />
      {stores && <FeaturedHeart stores={stores} onOpenTopic={(id) => openHeartTopic(id)} onExploreAll={() => setHeartView('explore')} />}
      <View style={st.rail} accessibilityRole="tablist">
        {JOURNEY_STEPS.map((s, i) => {
          const on = step === s; const isDone = !!day.steps[s];
          return (
            <PressableScale key={s} onPress={() => setStep(s)} accessibilityRole="tab" accessibilityLabel={isDone ? `${labels[s]}, done` : labels[s]} accessibilityState={{ selected: on }} aria-selected={on} style={st.railItem} hitSlop={4} haptic={null}>
              <View style={[st.bar, (isDone || on) && { backgroundColor: isDone ? colors.olive : colors.gold }]} />
              <View style={st.railLabelRow}>
                {isDone ? <FadeIn k="done" duration={220} rise={3}><Icon name="check" size={12} color={colors.olive} /></FadeIn> : <Text style={[st.railNum, on && { color: colors.gold }]}>{i + 1}</Text>}
                <Text style={[st.railLabel, on && { color: colors.text, fontWeight: '700' }]} numberOfLines={1}>{labels[s]}</Text>
              </View>
            </PressableScale>
          );
        })}
      </View>

      <FadeIn k={step} style={st.stage}>
        {step === 'scripture' && (
          <PubSection title={journey.scripture.reference} first>
            {journey.scripture.summary ? <Para lede>{journey.scripture.summary}</Para> : null}
            <PassageReader reference={journey.scripture.reference} />
            {onOpenScripture && <Button label="Experience this Scripture" kind="ghost" onPress={() => onOpenScripture(journey.scripture.reference)} />}
          </PubSection>
        )}
        {step === 'watch' && !p && (
          <PubSection title="Pause" first>
            <Para lede>Read the passage once more, slowly, perhaps aloud. Then be quiet for a minute and let one word or phrase come to the front.</Para>
            <PassageReader reference={journey.scripture.reference} />
          </PubSection>
        )}
        {step === 'watch' && !!p && (
          <PubSection title="Watch" first>
            {journey.post ? (
              <>
                <View style={{ height: mediaH, backgroundColor: colors.mediaBg, alignItems: 'center', overflow: 'hidden', borderRadius: radius.lg }}>
                  {journey.post.video ? (
                    <NativeVideo video={journey.post.video} width={Math.min(width - 32, 560)} height={mediaH} active={active && step === 'watch'} muted={muted} onMutedChange={onMutedChange} onStatus={() => {}} onMetric={() => {}} />
                  ) : (
                    <EmbedPlayer media={journey.post.media} width={Math.min(width - 32, 560)} height={mediaH} active={active && step === 'watch'} muted={muted} onMutedChange={onMutedChange} onStatus={() => {}} onMetric={() => {}} />
                  )}
                </View>
                <Text style={st.note}>{journey.post.title} · {journey.post.sourcePlatform}{journey.post.video ? '' : ' (third-party embed)'}</Text>
                <Button label="Open in Home feed" kind="ghost" onPress={() => onOpenPost(journey.post!.id)} />
              </>
            ) : <Para>No media available for this journey.</Para>}
          </PubSection>
        )}
        {step === 'teaching' && !p && (
          <PubSection title="In context" first>
            <Para lede>Read the verses before and after to see where this passage sits. Who is speaking? To whom? What has just happened?</Para>
            <PassageReader reference={journey.scripture.reference} startInChapter />
          </PubSection>
        )}
        {step === 'teaching' && !!p && (
          <PubSection title={p.name} first>
            {p.story.slice(0, 2).map((para, i) => <Para key={i} lede={i === 0}>{para}</Para>)}
            <Para>{p.spiritual}</Para>
          </PubSection>
        )}
        {step === 'prayer' && !p && (
          <PubSection title="Pray" first>
            {READING_PRAYER_STEPS.map((t, i) => <Para key={i} lede={i === 0}>{t}</Para>)}
            <TextInput value={ownPrayer} onChangeText={(t) => { setOwnPrayer(t); setOwnPrayerSaved(false); }} multiline placeholder="Write your own prayer (optional). Saved only on this device." placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Your prayer" />
            <View style={st.steps}>
              <Button label={ownPrayerSaved ? 'Saved to your reflections' : 'Keep this prayer'} kind={ownPrayerSaved ? 'ghost' : 'primary'} onPress={() => void saveOwnPrayer()} disabled={!ownPrayer.trim()} />
              {onOpenPrayer && <Button label="My Prayers" kind="ghost" onPress={onOpenPrayer} />}
            </View>
          </PubSection>
        )}
        {step === 'prayer' && !!p && (
          <>
            <PrayerBlock title="Pray" text={p.prayer} anchors={p.prayerAnchors} />
            <View style={st.steps}>
              <Button label={prayerSaved ? 'Saved to My Prayers' : 'Keep this prayer'} kind={prayerSaved ? 'ghost' : 'primary'} onPress={() => void togglePrayer()} />
              {onOpenPrayer && <Button label="My Prayers" kind="ghost" onPress={onOpenPrayer} />}
            </View>
          </>
        )}
        {step === 'reflect' && (
          <>
            <ReflectionPanel intro={journey.reflectionPrompt} />
            {todays && !editing ? (
              <Card>
                <Text style={st.note}>Your reflection today (saved on this device)</Text>
                <Text style={st.body}>“{todays.body}”</Text>
                <Button label="Edit" kind="ghost" onPress={() => { setText(todays.body); setEditing(true); }} />
              </Card>
            ) : (
              <>
                <TextInput value={text} onChangeText={setText} multiline placeholder="Write privately. Saved only on this device." placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Your reflection" />
                <Button label={todays ? 'Save changes' : 'Save reflection & finish'} onPress={saveReflection} disabled={!text.trim()} />
              </>
            )}
            {done && (
              <View style={st.steps}>
                {onDiscover && <Button label="Explore more places" kind="ghost" onPress={onDiscover} />}
                {onOpenPrayer && <Button label="Go to prayer" kind="ghost" onPress={onOpenPrayer} />}
              </View>
            )}
          </>
        )}
        <View style={st.nav}>
          {step !== 'reflect' && <Button label={day.steps[step] ? 'Next ›' : 'Done — next step ›'} onPress={() => (day.steps[step] ? setStep(JOURNEY_STEPS[idx + 1]) : finish(step))} />}
          {step === 'reflect' && !day.steps.reflect && <Button label="Skip reflection" kind="ghost" onPress={() => finish('reflect')} />}
        </View>
      </FadeIn>

      {continueJourneyId && onOpenJourney && (
        <PressableScale onPress={() => onOpenJourney(continueJourneyId)} accessibilityRole="button" style={st.continueJourney} haptic={null}>
          <Text style={st.continueJourneyT}>Continue Your Journey: {journeyById(continueJourneyId)?.title}</Text>
          <Icon name="next" size={16} color={colors.gold} />
        </PressableScale>
      )}

      {Platform.OS !== 'web' ? <Section title="Daily reminder (optional)">
        <Card>
          <Text style={st.note}>A single local notification on this device. No server, no account.</Text>
          <TextInput value={time} onChangeText={setTime} placeholder="HH:MM, e.g. 07:30" placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Reminder time" keyboardType="numbers-and-punctuation" />
          <View style={st.steps}>
            <Button label="Set reminder" onPress={() => (parseTime(time) ? setReminder(time.trim()) : setRemMsg('Use a 24-hour time like 07:30.'))} />
            {prefs.reminder && <Button label="Turn off" kind="ghost" onPress={() => setReminder(null)} />}
          </View>
          {remMsg && <Text style={st.note}>{remMsg}</Text>}
        </Card>
      </Section> : (
        <Section title="Daily reminder"><Card><Text style={st.note}>Scheduled reminders are available in the iOS and Android apps. In a browser, add FaithScroll to your home screen or bookmark this page to keep your daily time.</Text></Card></Section>
      )}

      <Section title="Previous journeys">
        {history.filter((h) => h.date !== today).length === 0 && <StateCard icon="daily" title="Every journey begins somewhere." text="Your past journeys and reflections will appear here as you complete them." />}
        {history.filter((h) => h.date !== today).map((h, i) => {
          const r = reflections.find((x) => x.refDate === h.date);
          return (
            <FadeIn key={h.date} delay={Math.min(i, 6) * 40}>
              <Card>
                <Text style={st.h}>{h.date} · {journeyName(h.packId)}</Text>
                <Text style={st.note}>{h.completedAt ? 'Completed' : `${Object.values(h.steps).filter(Boolean).length}/5 steps`}</Text>
                {r ? <Text style={st.body}>“{r.body}”</Text> : null}
              </Card>
            </FadeIn>
          );
        })}
      </Section>
      </Column>
    </Page>
  );
}

/** A very small, low-key decorative flourish near the welcome card (Animation 2.0 § "Daily Faith" — "layered
 *  decorative landscape artwork"), in the same botanical-linework spirit as For Your Heart's TopicArt, built fresh
 *  here with a couple of strokes rather than importing those private primitives. It only fades in once with the
 *  rest of the welcome card (no independent loop), and sits behind -- never over -- the greeting text. */
function WelcomeFlourish() {
  return (
    <View style={st.flourish} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 56 56">
        <Path d="M6,52 Q20,32 15,8" stroke={colors.olive} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.4} />
        <Path d="M15,8 C19,4 23,4 25,10 C23,14 19,14 15,8 Z" stroke={colors.olive} strokeWidth={1.6} fill={colors.olive} opacity={0.28} />
        <Path d="M11,26 C15,22 19,22 21,28 C19,32 15,32 11,26 Z" stroke={colors.olive} strokeWidth={1.6} fill={colors.olive} opacity={0.22} />
      </Svg>
    </View>
  );
}

/** Dates whose completion reveal has already played this app session (module scope, resets on relaunch) --
 *  purely so the seal's pop/burst plays once per genuine completion and never replays on every re-render or
 *  remount of an already-completed day. This is a session-only animation guard, not persisted state. */
const sealedDates = new Set<string>();
/** Meaningful completion reveal (Animation 2.0 § "Daily Faith"): the existing checkmark seal gets a spring
 *  pop-in plus a one-shot subtle ray-burst, instead of a plain fade, the moment today's journey is first found
 *  complete. Instant (no burst) under Reduce Motion. */
function CompletionSeal({ today }: { today: string }) {
  const reduced = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const burst = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (sealedDates.has(today) || reduced) { scale.setValue(1); burst.setValue(0); return; }
    sealedDates.add(today);
    scale.setValue(0.4);
    Animated.spring(scale, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }).start();
    Animated.timing(burst, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [today, reduced, scale, burst]);
  return (
    <View style={st.sealWrap}>
      <Animated.View pointerEvents="none" style={[st.sealBurst, { opacity: burst.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 0.55, 0] }), transform: [{ scale: burst.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.7] }) }] }]} />
      <Animated.View style={[st.seal, { transform: [{ scale }] }]}>
        <Icon name="check" size={18} color={colors.onGold} />
      </Animated.View>
    </View>
  );
}

type RitualPhase = 'morning' | 'afternoon' | 'evening' | 'night';
const RITUAL_PHASE: Record<RitualPhase, { icon: 'daily' | 'sun' | 'moon'; bg: string; fg: string }> = {
  morning: { icon: 'daily', bg: colors.oliveSoft, fg: colors.olive },
  afternoon: { icon: 'sun', bg: colors.bannerBg, fg: colors.gold },
  evening: { icon: 'moon', bg: colors.sky, fg: colors.dawn },
  night: { icon: 'moon', bg: colors.sky, fg: colors.textFaint },
};
/** Morning/afternoon/evening/night ambient treatment (Animation 2.0 § "Daily Faith" — "animated morning, afternoon,
 *  evening and night environments"): a quiet, abstract/symbolic decorative layer behind the existing tonal badge
 *  -- a few sunrise rays, a soft warm wash, or a crescent-and-stars motif -- never photographic, always in the
 *  established warm palette. A single one-shot fade+scale entrance plays when the phase changes; no continuous
 *  loop sits behind the greeting text that follows it. */
function RitualBadge({ phase }: { phase: RitualPhase }) {
  const { icon, bg, fg } = RITUAL_PHASE[phase];
  return (
    <FadeIn k={phase} style={[st.ritualBadge, { backgroundColor: bg }]}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width="100%" height="100%" viewBox="0 0 48 48">
          {phase === 'morning' && Array.from({ length: 6 }, (_, i) => {
            const a = (i * 60 * Math.PI) / 180;
            const r1 = 16, r2 = 22;
            return <Line key={i} x1={24 + Math.cos(a) * r1} y1={24 + Math.sin(a) * r1} x2={24 + Math.cos(a) * r2} y2={24 + Math.sin(a) * r2} stroke={fg} strokeWidth={1.4} strokeLinecap="round" opacity={0.4} />;
          })}
          {phase === 'afternoon' && (
            <>
              <Circle cx={24} cy={24} r={20} fill={fg} opacity={0.08} />
              <Circle cx={24} cy={24} r={13} fill={fg} opacity={0.1} />
            </>
          )}
          {(phase === 'evening' || phase === 'night') && (
            <>
              <Path d={`M30,14 A10,10 0 1 0 30,34 A7.5,7.5 0 1 1 30,14 Z`} fill={fg} opacity={0.5} />
              <Circle cx={15} cy={16} r={1.1} fill={fg} opacity={phase === 'night' ? 0.6 : 0.4} />
              <Circle cx={13} cy={30} r={0.9} fill={fg} opacity={phase === 'night' ? 0.5 : 0.3} />
              {phase === 'night' && <Circle cx={20} cy={36} r={0.8} fill={fg} opacity={0.45} />}
            </>
          )}
        </Svg>
      </View>
      <Icon name={icon} size={22} color={fg} />
    </FadeIn>
  );
}

/** Animated "actual progress" (§ requirement): the ritual's own progress bar, distinct from the step rail's per-tab
 *  bars. Adds a per-step tick mark on the track and a brief highlight pulse exactly when `doneCount` genuinely
 *  increases (never on an unrelated re-render), without ever showing more than the real step count. */
function RitualProgress({ doneCount, total }: { doneCount: number; total: number }) {
  const v = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const reduced = useReducedMotion();
  const prevDone = useRef(doneCount);
  useEffect(() => {
    const frac = total > 0 ? doneCount / total : 0;
    if (reduced) { v.setValue(frac); } else {
      Animated.timing(v, { toValue: frac, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    }
    if (doneCount > prevDone.current && !reduced) {
      pulse.setValue(0);
      Animated.timing(pulse, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    }
    prevDone.current = doneCount;
  }, [doneCount, total, reduced, v, pulse]);
  return (
    <View style={st.progressTrack} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: total, now: doneCount }}>
      <Animated.View style={[st.progressFill, { width: v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}>
        <Animated.View pointerEvents="none" style={[st.progressHighlight, { opacity: pulse.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 0.6, 0] }) }]} />
      </Animated.View>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {Array.from({ length: total - 1 }, (_, i) => (
          <View key={i} style={[st.progressTick, { left: `${((i + 1) / total) * 100}%` }]} />
        ))}
      </View>
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  steps: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  welcome: { marginTop: space.md, marginBottom: space.lg, position: 'relative' },
  flourish: { position: 'absolute', top: 0, right: 0, width: 56, height: 56 },
  welcomeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  ritualBadge: { width: 48, height: 48, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  seal: { width: 32, height: 32, borderRadius: radius.pill, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
  sealWrap: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  sealBurst: { position: 'absolute', width: 56, height: 56, borderRadius: radius.pill, backgroundColor: colors.gold, top: -12, left: -12 },
  progressHighlight: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.dawn },
  progressTick: { position: 'absolute', top: 0, width: 1, height: 4, backgroundColor: colors.bg, opacity: 0.6 },
  streakChip: { flexDirection: 'row', alignItems: 'center', gap: space.xs, alignSelf: 'flex-start', backgroundColor: colors.bannerBg, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: 6, marginTop: space.md },
  streakChipT: { color: colors.gold, fontSize: type.small, fontWeight: '700' },
  progressTrack: { height: 4, borderRadius: 2, backgroundColor: colors.line, overflow: 'hidden', marginBottom: space.xl },
  progressFill: { height: 4, borderRadius: 2, backgroundColor: colors.gold },
  greet: { color: colors.text, fontFamily: serif, fontSize: type.display, lineHeight: 38, fontWeight: '600', letterSpacing: -0.3, marginTop: space.xs },
  date: { color: colors.olive, fontSize: type.small, fontWeight: '600', marginTop: space.xs },
  sub: { color: colors.textDim, fontFamily: serif, fontSize: type.bodyLg, lineHeight: 25, marginTop: space.sm },
  continueJourney: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.surface, borderRadius: radius.lg, paddingVertical: space.sm, paddingHorizontal: space.md, marginTop: space.lg },
  continueJourneyT: { color: colors.text, fontWeight: '700', fontSize: type.small, flexShrink: 1 },
  rail: { flexDirection: 'row', gap: space.sm },
  railItem: { flex: 1, minHeight: 44, justifyContent: 'center' },
  bar: { height: 3, borderRadius: 2, backgroundColor: colors.line, marginBottom: space.sm },
  railLabelRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  railNum: { color: colors.textFaint, fontSize: type.caption, fontWeight: '700' },
  railLabel: { color: colors.textDim, fontSize: type.caption, flexShrink: 1 },
  stage: { marginTop: space.lg, minHeight: 280 },
  nav: { flexDirection: 'row', justifyContent: 'center', marginTop: space.xl },
  h: { color: colors.text, fontFamily: serif, fontSize: type.title, marginTop: space.xs, lineHeight: 28 },
  body: { color: colors.text, fontSize: type.bodyLg, lineHeight: 24, marginTop: space.sm },
  note: { color: colors.textDim, fontSize: type.small, lineHeight: 19, marginTop: space.sm },
  input: { backgroundColor: colors.surface, color: colors.text, borderRadius: radius.lg, padding: space.lg, minHeight: 120, marginVertical: space.md, fontFamily: serif, fontSize: type.bodyLg, lineHeight: 26, textAlignVertical: 'top' },
}));
