import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import type { Post } from '../types';
import type { Stores } from '../db/open';
import { parseRef } from '../scripture/ref';
import { getPassage, asLicensedPassage, WEB_ATTRIBUTION } from '../scripture/bible';
import { loadReaderState, saveBookmarks } from '../scripture/readerState';
import { copyVerses, shareVerses } from '../scripture/verseShare';
import { LocationPreview } from '../scripture/LocationPreview';
import { NoteSheet } from '../notes/NoteSheet';
import { Alert } from '../ui/alert';
import { TOPICS, CATEGORIES, CATEGORY_TOKEN, topicById, DEFAULT_FEATURED, type Topic } from './topics';
import { FadeIn, PressableScale, useReducedMotion } from '../ui/motion';
import { cardsForTopic, cardById, CARDS, customizableTopics, type EncouragementCard } from './cards';
import { searchTopics } from './search';
import { loadHeart, featuredTopics, isSaved, toggleFavoriteTopic, toggleSavedCard, recordOpened, finishMoment, setFeaturedTopics, clearEncouragementHistory, clearSavedEncouragement, heartReflectionPackId, type HeartState, type SavedEncouragement } from './state';
import type { ReflectionRecord, MultiDayProgress } from '../db/library';
import { multiDayDays, hasMultiDayJourney, nextUnstartedDay, isMultiDayComplete, article } from './multiDay';
import { journeyById } from '../pilgrimage/journeys';
import { localDate, hash } from '../daily/journey';
import { session } from '../state/session';
import { loadPrefs, savePrefs } from '../state/prefs';
import { applyReminder, expoReminderAdapter, parseTime, HEART_REMINDER_ID } from '../daily/reminders';
import { PRAYER_CATEGORIES } from '../prayer/contracts';
import { Button, Card, Empty, Pill, ScreenTitle, Section, StateCard } from '../ui/kit';
import { Icon, type IconName } from '../ui/Icon';
import { AnimatedTopicArt, TOPIC_ART_IDS } from './TopicArt';
import { ScriptureCard, exportAndShareCard, cardSize, type CardFormat, type CardShape } from './shareCard';
import type Svg from 'react-native-svg';
import { colors, getScheme, lazyStyles, radius, serif, space, type } from '../theme';
import { EnvironmentScene } from './world/EnvironmentScene';
import { TopicTile } from './world/TopicTile';
import { familyForCategory, familyPalette } from './world/families';

/** Topic illustration in its circular field, tinted with the topic's own category color (§ "distinctive visual
 *  character per category"). Falls back to the plain Lucide glyph only for an id without original art (should
 *  not happen for the 42 shipped topics). */
export function TopicBadge({ icon, topicId, size = 44 }: { icon: IconName; topicId?: string; size?: number }) {
  const hasArt = topicId && TOPIC_ART_IDS.includes(topicId);
  const cat = topicId ? topicById(topicId)?.category : undefined;
  const tint = cat ? colors[CATEGORY_TOKEN[cat]] : colors.gold;
  return (
    <View style={[s.badge, { width: size, height: size, borderRadius: size / 2, borderColor: tint }]}>
      {hasArt ? (
        <View style={{ width: size * 0.78, height: size * 0.78 }}>
          <AnimatedTopicArt topicId={topicId as string} />
        </View>
      ) : (
        <Icon name={icon} size={Math.round(size * 0.5)} color={tint} />
      )}
    </View>
  );
}

/** Small spring-pop micro-pattern (same idiom as src/scripture/ScriptureScroll.tsx's BookmarkRibbon/HueDot): pops an
 *  icon briefly the moment a real boolean prop transitions from false to true (a save/favorite being gained), never
 *  on the reverse "lost" transition. Shared by every save/favorite toggle in For Your Heart. */
function usePopOnTrue(active: boolean) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(1)).current;
  const prev = useRef(active);
  useEffect(() => {
    if (active && !prev.current && !reduced) {
      v.setValue(1);
      Animated.sequence([
        Animated.spring(v, { toValue: 1.3, friction: 4, tension: 160, useNativeDriver: true }),
        Animated.spring(v, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }),
      ]).start();
    }
    prev.current = active;
  }, [active, reduced, v]);
  return v;
}

/** Shared animated progress rail for EncouragementDeck and GuidedExperience: a smooth width/color glide between
 *  dots instead of an instant style swap, built on the same `s.progressRail`/`s.progressDot` styling both already
 *  shared (a signal they should share the animation too). One dedicated subcomponent per dot so each has its own
 *  animated value, per the house rule against hooks inside a `.map()` callback body. */
function AnimatedProgressRail({ count, index }: { count: number; index: number }) {
  return (
    <View style={s.progressRail}>
      {Array.from({ length: count }, (_, i) => <AnimatedProgressDot key={i} on={i === index} />)}
    </View>
  );
}
function AnimatedProgressDot({ on }: { on: boolean }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) { v.setValue(on ? 1 : 0); return; }
    Animated.timing(v, { toValue: on ? 1 : 0, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [on, reduced, v]);
  return <Animated.View style={[s.progressDot, { width: v.interpolate({ inputRange: [0, 1], outputRange: [6, 16] }), backgroundColor: v.interpolate({ inputRange: [0, 1], outputRange: [colors.line, colors.gold] }) }]} />;
}

/** The "Save" action icon in EncouragementDeck, popping with `usePopOnTrue` the moment a card is newly saved. */
function SavedIconPop({ saved }: { saved: boolean }) {
  const scale = usePopOnTrue(saved);
  return <Animated.View style={{ transform: [{ scale }] }}><Icon name="heritage" size={18} color={saved ? colors.gold : colors.textDim} filled={saved} /></Animated.View>;
}

/** Interactive card-stack transition for EncouragementDeck (Animation 2.0 § "For Your Heart" — "interactive
 *  encouragement-card stacks"): the incoming card enters from the direction implied by Previous vs Next, instead
 *  of every card fading in the same way. No swipe gesture is added here -- Previous/Next stay the only navigation,
 *  as the existing comment in EncouragementDeck explains (a swipe would fight the ScrollView's own responder). */
function DeckCardReveal({ children, k, direction, style }: { children: React.ReactNode; k: string; direction: 1 | -1; style?: object }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) { v.setValue(1); return; }
    v.setValue(0);
    const a = Animated.timing(v, { toValue: 1, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [k, reduced, v]);
  return (
    <Animated.View style={[{ opacity: v, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [direction * 24, 0] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }] }, style]}>
      {children}
    </Animated.View>
  );
}

/** "What do you need from Scripture today?" — one compassionate line, rotating daily (so it never feels static). */
const ROTATING_SUBS = [
  'What do you need from Scripture today?',
  'Scripture for every season of life.',
  'Find encouragement for whatever you are facing.',
  'Take a moment for your heart.',
  'Whatever today brings, find a moment in God’s Word.',
  'What is weighing on your heart?',
];
/** Deterministic per-local-day pick (not UTC epoch days), so it turns over at local midnight like every other Daily Faith pick. */
const dayIndex = (mod: number, salt = '') => hash(localDate() + salt) % mod;

/** Best-fit guess for a topic's prayer category (My Prayers), shared by EncouragementDeck and GuidedExperience
 * -- the person can change it later from My Prayers like any other request. */
const prayerCategoryFor = (topicId: string): string => ({ grief: 'Grief', healing: 'Healing', peace: 'Peace', gratitude: 'Gratitude', family: 'Family', marriage: 'Family', wisdom: 'Guidance', decisions: 'Guidance', uncertainty: 'Guidance' } as Record<string, string>)[topicId] ?? 'Other';

/** Deterministic pick of one approved card per local calendar day, so "today's encouragement" is the same all day and for everyone who opens it today, without a server. */
export function todaysCard(): EncouragementCard | null {
  if (CARDS.length === 0) return null;
  return CARDS[dayIndex(CARDS.length, 'today-card')];
}

/** The compact "For Your Heart" section for Daily Faith → Today (§3): six featured topics, two rows of three. */
export function FeaturedHeart({ stores, onOpenTopic, onExploreAll }: { stores: Stores; onOpenTopic: (id: string, cardId?: string) => void; onExploreAll: () => void }) {
  const [state, setState] = useState<HeartState | null>(null);
  useEffect(() => { let alive = true; loadHeart(stores.repo).then((h) => alive && setState(h)).catch(() => {}); return () => { alive = false; }; }, [stores]);
  const featured = featuredTopics(state ?? { favoriteTopicIds: [], featuredTopicIds: [], savedCards: [], lastTopicId: null, lastCardId: null, recentTopicIds: [], lastMomentFinishedOn: null });
  const sub = ROTATING_SUBS[dayIndex(ROTATING_SUBS.length, 'sub')];
  const daily = todaysCard();
  return (
    <View style={s.heartSection}>
      <FadeIn>
        <Text style={s.heartTitle} accessibilityRole="header">For Your Heart</Text>
        <Text style={s.heartSub}>{sub}</Text>
      </FadeIn>
      {daily && (() => { const dt = topicById(daily.topicIds[0]); const tint = dt ? colors[CATEGORY_TOKEN[dt.category]] : colors.gold; return (
        <FadeIn>
          <PressableScale onPress={() => onOpenTopic(daily.topicIds[0], daily.id)} accessibilityRole="button" style={[s.dailyCard, { borderLeftColor: tint, borderLeftWidth: 3 }]} accessibilityLabel={`Today's encouragement: ${daily.title}`} haptic={null}>
            <Text style={[s.dailyLabel, { color: tint }]}>TODAY'S ENCOURAGEMENT</Text>
            <Text style={s.dailyTitle}>{daily.title}</Text>
            <Text style={s.dailyRef}>{daily.scriptureRef}</Text>
          </PressableScale>
        </FadeIn>
      ); })()}
      {state?.lastTopicId && (
        <FadeIn delay={40}>
          <PressableScale onPress={() => onOpenTopic(state.lastTopicId!)} accessibilityRole="button" style={s.continueRow} haptic={null}>
            <Text style={s.continueText}>Continue: {topicById(state.lastTopicId)?.title ?? state.lastTopicId}</Text>
            <Icon name="next" size={16} color={colors.gold} />
          </PressableScale>
        </FadeIn>
      )}
      <View style={s.grid}>
        {featured.map((id, i) => {
          const t = topicById(id); if (!t) return null;
          return (
            <FadeIn key={id} delay={80 + i * 30} style={s.gridCell}>
              <TopicTile topic={t} onPress={() => onOpenTopic(id)} size={92} />
            </FadeIn>
          );
        })}
      </View>
      <PressableScale onPress={onExploreAll} accessibilityRole="button" style={s.exploreAll} haptic={null}><Text style={s.exploreAllText}>Explore All Topics ›</Text></PressableScale>
    </View>
  );
}

/** §7 — the full 42-topic library: search, favorites, featured, categories, recently explored. */
export function ExploreTopics({ stores, onOpenTopic, back }: { stores: Stores; onOpenTopic: (id: string) => void; back: () => void }) {
  const [state, setState] = useState<HeartState | null>(null);
  const [query, setQuery] = useState('');
  const [customizing, setCustomizing] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reminderTime, setReminderTime] = useState('');
  const [reminderMsg, setReminderMsg] = useState<string | null>(null);
  useEffect(() => { let alive = true; loadHeart(stores.repo).then((h) => alive && setState(h)).catch(() => {}); return () => { alive = false; }; }, [stores]);
  useEffect(() => { let alive = true; loadPrefs(stores.repo).then((p) => alive && setReminderTime(p.heartReminder ?? '')).catch(() => {}); return () => { alive = false; }; }, [stores]);
  const hits = query.trim().length >= 2 ? searchTopics(query) : null;
  const favorites = (state?.favoriteTopicIds ?? []).map(topicById).filter((t): t is Topic => !!t);
  const featured = (state ? featuredTopics(state) : DEFAULT_FEATURED).map(topicById).filter((t): t is Topic => !!t);
  const recent = (state?.recentTopicIds ?? []).map(topicById).filter((t): t is Topic => !!t);
  const toggleFeatured = (id: string) => {
    const current = state ? featuredTopics(state) : DEFAULT_FEATURED;
    const next = current.includes(id) ? current.filter((x) => x !== id) : current.length >= 6 ? current : [...current, id];
    void setFeaturedTopics(stores.repo, next).then(setState);
  };
  const setReminder = async (value: string | null) => {
    const res = await applyReminder(expoReminderAdapter(), value, HEART_REMINDER_ID, 'For Your Heart', 'A moment of Scripture and encouragement is waiting.').catch(() => ({ ok: false, reason: 'Reminders are not available in this build.' }));
    if (res.ok) { await savePrefs(stores.repo, { heartReminder: value }); setReminderMsg(value ? `Encouragement reminder set for ${value}.` : 'Encouragement reminder turned off.'); }
    else setReminderMsg(res.reason ?? 'Could not set the reminder.');
  };
  const row = (t: Topic) => (
    <PressableScale key={t.id} onPress={() => onOpenTopic(t.id)} accessibilityRole="button" style={s.topicRow} haptic={null}>
      <TopicBadge icon={t.icon} topicId={t.id} size={36} />
      <View style={{ flex: 1 }}>
        <Text style={s.topicRowTitle}>{t.title}</Text>
        <Text style={s.topicRowMeta}>{cardsForTopic(t.id).length ? `${cardsForTopic(t.id).length} ${cardsForTopic(t.id).length === 1 ? 'card' : 'cards'}` : 'Being prepared'}</Text>
      </View>
      <Icon name="next" size={16} color={colors.textFaint} />
    </PressableScale>
  );
  // The browsable library reads as a grid of small illustrated scenes, one per topic, keyed to its category's
  // environment family (storybook redesign §"For Your Heart") rather than a plain row — search results stay
  // `row` above for fast scanning once someone has typed something specific.
  const tileMeta = (t: Topic) => (cardsForTopic(t.id).length ? `${cardsForTopic(t.id).length} ${cardsForTopic(t.id).length === 1 ? 'card' : 'cards'}` : 'Soon');
  const tileGrid = (list: Topic[]) => (
    <View style={s.tileGrid}>{list.map((t) => <TopicTile key={t.id} topic={t} onPress={() => onOpenTopic(t.id)} meta={tileMeta(t)} />)}</View>
  );
  const categoryHeading = (cat: (typeof CATEGORIES)[number]) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
      <View style={[s.categoryDot, { backgroundColor: colors[CATEGORY_TOKEN[cat]] }]} />
      <Text style={s.section}>{cat}</Text>
    </View>
  );
  return (
    <View style={{ flex: 1 }}>
      <ScreenTitle title="For Your Heart" subtitle="What do you need from Scripture today?" />
      <View style={s.searchBar}>
        <Icon name="search" size={18} color={colors.textFaint} />
        <TextInput value={query} onChangeText={setQuery} placeholder="Search — try “scared”, “stressed”, “lost my job”" placeholderTextColor={colors.textFaint} style={s.searchInput} accessibilityLabel="Search topics" autoCorrect={false} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        {hits !== null ? (
          <Section title={`Results${hits.length ? '' : ' — none yet'}`}>
            {hits.length === 0 && <Empty text="Try a different word, or browse the categories below." />}
            {hits.map(row)}
          </Section>
        ) : (
          <>
            {favorites.length > 0 && <Section title="Your favorites">{tileGrid(favorites)}</Section>}
            <Section title="Featured today">
              {tileGrid(featured)}
              <Button label={customizing ? 'Done customizing' : 'Customize featured topics'} kind="ghost" onPress={() => setCustomizing((c) => !c)} />
              {customizing && (
                <View style={s.featuredPicker}>
                  <Text style={s.featuredPickerHint}>Choose up to 6 topics to feature on Today. ({featured.length}/6)</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
                    {customizableTopics().map((t) => (
                      <Pill key={t.id} label={t.title} on={featured.some((f) => f.id === t.id)} onPress={() => toggleFeatured(t.id)} />
                    ))}
                  </View>
                </View>
              )}
            </Section>
            {recent.length > 0 && <Section title="Recently explored">{tileGrid(recent)}</Section>}
            {CATEGORIES.map((cat) => (
              <View key={cat} style={{ marginTop: space.lg }}>
                {categoryHeading(cat)}
                {tileGrid(TOPICS.filter((t) => t.category === cat))}
              </View>
            ))}
            <Section title="Settings">
              <Button label={settingsOpen ? 'Hide settings' : 'Reminders & history'} kind="ghost" onPress={() => setSettingsOpen((o) => !o)} />
              {settingsOpen && (
                <View>
                  {Platform.OS !== 'web' ? (
                    <View style={{ marginTop: space.sm }}>
                      <Text style={s.featuredPickerHint}>Optional daily reminder for For Your Heart.</Text>
                      <TextInput value={reminderTime} onChangeText={setReminderTime} placeholder="HH:MM, e.g. 08:00" placeholderTextColor={colors.textFaint} style={s.searchInput} accessibilityLabel="Encouragement reminder time" keyboardType="numbers-and-punctuation" />
                      <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.sm }}>
                        <Button label="Set reminder" onPress={() => (parseTime(reminderTime) ? setReminder(reminderTime.trim()) : setReminderMsg('Use a 24-hour time like 08:00.'))} />
                        <Button label="Turn off" kind="ghost" onPress={() => setReminder(null)} />
                      </View>
                      {reminderMsg && <Text style={s.featuredPickerHint}>{reminderMsg}</Text>}
                    </View>
                  ) : <Text style={s.featuredPickerHint}>Reminders are available in the iOS and Android apps.</Text>}
                  <Button label="Clear encouragement history" kind="ghost" onPress={() => void clearEncouragementHistory(stores.repo).then(setState)} />
                </View>
              )}
            </Section>
          </>
        )}
      </ScrollView>
    </View>
  );
}

/** §8 — the topic landing screen. */
export function TopicLanding({ stores, posts, topicId, onBegin, onGuided, onMultiDay, onOpenTopic, back }: { stores: Stores; posts: Post[]; topicId: string; onBegin: (cardId?: string) => void; onGuided?: (cardId?: string) => void; onMultiDay?: () => void; onOpenTopic: (id: string) => void; back: () => void }) {
  const t = topicById(topicId);
  const [state, setState] = useState<HeartState | null>(null);
  useEffect(() => { let alive = true; loadHeart(stores.repo).then((h) => alive && setState(h)).catch(() => {}); return () => { alive = false; }; }, [stores]);
  if (!t) return <Empty text="That topic could not be found." />;
  const cards = cardsForTopic(t.id);
  const fav = !!state?.favoriteTopicIds.includes(t.id);
  const resumeCardId = state?.lastTopicId === t.id ? state.lastCardId : null;
  const toggleFav = () => void toggleFavoriteTopic(stores.repo, t.id).then(setState);
  const tint = colors[CATEGORY_TOKEN[t.category]];
  const family = familyForCategory(t.category);
  const { width: winW } = useWindowDimensions();
  const bannerW = Math.min(winW - space.xl * 2, 640);
  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
      <View key={topicId} style={s.landing}>
        {/* Coordinated topic-opening transition (Animation 2.0 § "For Your Heart"): the illustrated world
         *  "page" opens first, then the badge, then title, then category/intro, then body, then action buttons
         *  each settle in a beat after the one before, instead of the whole landing fading in as one block.
         *  `key={topicId}` above restarts every FadeIn on topic change, so each topic opens its own chapter. */}
        <FadeIn delay={0} style={s.landingScene}>
          <EnvironmentScene family={family} variant="backdrop" width={bannerW} height={132} showDove style={{ borderRadius: radius.lg }} />
        </FadeIn>
        <FadeIn delay={40}><TopicBadge icon={t.icon} topicId={t.id} size={72} /></FadeIn>
        <FadeIn delay={80}><Text style={s.landingTitle}>{t.title}</Text></FadeIn>
        <FadeIn delay={120}>
          <>
            <Text style={[s.landingCategory, { color: tint }]}>{t.category.toUpperCase()}</Text>
            {t.intro && <Text style={s.landingIntro}>{t.intro}</Text>}
          </>
        </FadeIn>
        <FadeIn delay={160}>
          <>
            <Text style={s.landingBody}>
              {cards.length > 0
                ? 'Some days, our thoughts can feel overwhelming. Scripture offers moments of comfort, reassurance and reflection. Take your time exploring these passages, and remember that you do not have to face difficult moments alone.'
                : 'This topic is being prepared. More Scripture, encouragement and prayer for it are on the way.'}
            </Text>
            <Text style={s.landingCount}>{cards.length} {cards.length === 1 ? 'card' : 'cards'} available</Text>
          </>
        </FadeIn>
        <FadeIn delay={210} style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          <>
            {cards.length > 0 && <Button label={resumeCardId ? 'Continue Reading' : 'Begin My Moment'} onPress={() => onBegin(resumeCardId ?? undefined)} />}
            {cards.length > 0 && onGuided && <Button label="Guided experience" kind="ghost" onPress={() => onGuided(resumeCardId ?? undefined)} />}
            {onMultiDay && hasMultiDayJourney(topicId) && <Button label={`Begin your ${cards.length}-day journey`} kind="ghost" onPress={onMultiDay} />}
            <Button label={fav ? 'Saved to favorites' : 'Save Topic'} kind="ghost" onPress={toggleFav} />
          </>
        </FadeIn>
        {t.relatedTopicIds.length > 0 && (
          <FadeIn delay={250} style={{ marginTop: space.xl, width: '100%' }}>
            <>
              <Text style={s.relatedTitle}>Related topics</Text>
              <View style={s.relatedRow}>
                {t.relatedTopicIds.map((id) => { const r = topicById(id); return r ? <Pill key={id} label={r.title} onPress={() => onOpenTopic(id)} /> : null; })}
              </View>
            </>
          </FadeIn>
        )}
      </View>
    </ScrollView>
  );
}

function ScriptureQuote({ reference }: { reference: string }) {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    const p = parseRef(reference);
    if (!p) { setText(null); return; }
    getPassage(p).then((pt) => { if (alive) setText(pt ? asLicensedPassage(pt).text : null); }).catch(() => alive && setText(null));
    return () => { alive = false; };
  }, [reference]);
  return <Text style={s.quote}>{text ? `“${text}”` : '…'}</Text>;
}

/** §9 — the immersive, vertically swipeable encouragement experience. One topic's cards, swipe up/down between them. */
export function EncouragementDeck({ stores, posts, topicId, startCardId, onWatch, onOpenJourney, onReadChapter, back }: {
  stores: Stores; posts: Post[]; topicId: string; startCardId?: string;
  onWatch: (postId: string) => void; onOpenJourney: (journeyId: string) => void; onReadChapter: (reference: string) => void; back: () => void;
}) {
  const t = topicById(topicId);
  const cards = cardsForTopic(topicId);
  const startIndex = useMemo(() => Math.max(0, cards.findIndex((c) => c.id === startCardId)), [cards, startCardId]);
  const [index, setIndex] = useState(startIndex);
  const [state, setState] = useState<HeartState | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [noteOpen, setNoteOpen] = useState<string | null>(null);
  const [prayerOpen, setPrayerOpen] = useState(false);
  const [prayerText, setPrayerText] = useState('');
  const [quoteText, setQuoteText] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareFormat, setShareFormat] = useState<CardFormat>('scripture');
  const [shareShape, setShareShape] = useState<CardShape>('portrait');
  const [shareBusy, setShareBusy] = useState(false);
  const shareSvgRef = useRef<Svg>(null);
  const directionRef = useRef<1 | -1>(1);
  const { width: winW } = useWindowDimensions();
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(null), 1800); };

  useEffect(() => { let alive = true; loadHeart(stores.repo).then((h) => alive && setState(h)).catch(() => {}); return () => { alive = false; }; }, [stores]);
  const card = cards[index];
  useEffect(() => { if (card) void recordOpened(stores.repo, topicId, card.id); }, [card?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let alive = true;
    setQuoteText(null);
    if (!card) return;
    const p = parseRef(card.scriptureRef);
    if (!p) return;
    getPassage(p).then((pt) => { if (alive) setQuoteText(pt ? asLicensedPassage(pt).text : null); }).catch(() => alive && setQuoteText(null));
    return () => { alive = false; };
  }, [card?.scriptureRef]); // eslint-disable-line react-hooks/exhaustive-deps
  // The exact canonical WEB quotation plus its attribution, for sharing — never paraphrased or hand-transcribed.
  const sharePassage = () => quoteText ? `"${quoteText}" — ${card.scriptureRef} (${WEB_ATTRIBUTION})` : `${card.scriptureRef} (${WEB_ATTRIBUTION})`;

  if (!t || cards.length === 0) return <Empty text="This topic has no cards yet." />;

  // Card-to-card navigation is by explicit Previous/Next controls, not a swipe gesture layered on the ScrollView: a touch
  // handler there would fight the ScrollView's own scroll responder, breaking normal scrolling on long cards.
  const go = (next: number) => { if (next >= 0 && next < cards.length) { directionRef.current = next > index ? 1 : -1; setIndex(next); } };
  const toggleSave = (cardId: string) => void toggleSavedCard(stores.repo, cardId).then(setState);
  const bookmark = async (reference: string) => {
    const rs = await loadReaderState(stores.repo);
    const has = rs.bookmarks.some((b) => b.ref === reference);
    const next = has ? rs.bookmarks.filter((b) => b.ref !== reference) : [...rs.bookmarks, { ref: reference, at: Date.now() }];
    await saveBookmarks(stores.repo, next);
    flash(has ? 'Bookmark removed' : 'Scripture bookmarked');
  };
  const finish = async (c: EncouragementCard) => {
    await finishMoment(stores, topicId, c.id);
    flash('Take this Scripture with you today.');
  };
  // Reuses the existing private prayer list (src/prayer) rather than a second prayer system; the category is a best-fit guess
  // the person can change later from "My Prayers" like any other request.
  const prayerCategory = prayerCategoryFor(topicId);
  const savePrayer = async () => {
    if (!prayerText.trim()) return;
    await stores.wall.create({ body: prayerText.trim(), category: (PRAYER_CATEGORIES as readonly string[]).includes(prayerCategory) ? prayerCategory : 'Other', anonymous: false });
    setPrayerText(''); setPrayerOpen(false);
    flash('Saved to My Prayers.');
  };
  const doShareImage = async () => {
    setShareBusy(true);
    try { await exportAndShareCard(shareSvgRef); } catch { flash('Could not create the image.'); }
    setShareBusy(false);
  };
  // Remembers the exact card before leaving for Scripture, a story reel or a journey, so returning to Daily Faith
  // resumes here instead of the Today screen (session is in-memory and survives the remount DailyHub otherwise causes).
  const remember = () => { session.heartResume = { topicId, cardId: card.id }; };

  const saved = isSaved(state ?? { favoriteTopicIds: [], featuredTopicIds: [], savedCards: [], lastTopicId: null, lastCardId: null, recentTopicIds: [], lastMomentFinishedOn: null }, card.id);
  const post = card.relatedLocationId ? posts.find((p) => p.pack.id === card.relatedLocationId) ?? null : null;
  const journey = card.relatedJourneyId ? journeyById(card.relatedJourneyId) : null;
  const family = familyForCategory(t.category);

  return (
    <View style={{ flex: 1 }}>
      {/* A quiet "storybook chapter" strip in the topic's own world colors — purely decorative, never behind
       *  the reading surface itself, so nothing here ever competes with Scripture, encouragement or prayer
       *  for attention (brief: "do not animate excessively while reading or praying" / "prioritize readability"). */}
      <EnvironmentScene family={family} variant="backdrop" width={winW} height={56} />
      <View style={s.deckBar}>
        <PressableScale haptic={null} onPress={back} accessibilityRole="button" accessibilityLabel={`Back to ${t.title}`} style={s.deckBarBtn}><Icon name="back" size={20} color={colors.text} /></PressableScale>
        <Text style={s.deckBarTitle} numberOfLines={1}>{t.title} · {index + 1}/{cards.length}</Text>
        <View style={s.deckBarBtn} />
      </View>
      <AnimatedProgressRail count={cards.length} index={index} />
      <ScrollView key={card.id} showsVerticalScrollIndicator={false}>
      <DeckCardReveal k={card.id} direction={directionRef.current} style={s.deckCard}>
        <Text style={s.deckTopicLabel}>{t.title.toUpperCase()}</Text>
        <Text style={s.deckTitle}>{card.title}</Text>
        <ScriptureQuote reference={card.scriptureRef} />
        <Text style={s.deckRef}>{card.scriptureRef} · {WEB_ATTRIBUTION}</Text>
        <Text style={s.deckBody}>{card.encouragement}</Text>
        {card.context && <Collapsible title="Biblical context" text={card.context} />}
        {card.prayer && <Collapsible title="Prayer" text={card.prayer} />}
        {card.reflection && <HeartReflection stores={stores} topicId={topicId} card={card} />}
        {post && <LocationPreview match={{ post, reference: card.scriptureRef }} onWatch={() => { remember(); onWatch(post.id); }} />}
        {journey && <PressableScale haptic={null} onPress={() => { remember(); onOpenJourney(journey.id); }} accessibilityRole="button" style={s.journeyLink}><Icon name="daily" size={16} color={colors.gold} /><Text style={s.journeyLinkText}>Continue exploring this biblical story: {journey.title}</Text></PressableScale>}
        <View style={s.deckActions}>
          <PressableScale haptic={null} onPress={() => { remember(); onReadChapter(card.scriptureRef); }} accessibilityRole="button" style={s.deckAct}><Icon name="scripture" size={18} color={colors.textDim} /><Text style={s.deckActT}>Full chapter</Text></PressableScale>
          <PressableScale haptic={null} onPress={() => void bookmark(card.scriptureRef)} accessibilityRole="button" style={s.deckAct}><Icon name="save" size={18} color={colors.textDim} /><Text style={s.deckActT}>Bookmark</Text></PressableScale>
          <PressableScale haptic={null} onPress={() => toggleSave(card.id)} accessibilityRole="button" style={s.deckAct}><SavedIconPop saved={saved} /><Text style={s.deckActT}>{saved ? 'Saved' : 'Save'}</Text></PressableScale>
          <PressableScale haptic={null} onPress={() => void shareVerses(`${card.title}\n\n${sharePassage()}\n\n${card.encouragement}`).then((r) => r === 'copied' && flash('Copied'))} accessibilityRole="button" style={s.deckAct}><Icon name="share" size={18} color={colors.textDim} /><Text style={s.deckActT}>Share</Text></PressableScale>
          <PressableScale haptic={null} onPress={() => setNoteOpen(card.scriptureRef)} accessibilityRole="button" style={s.deckAct}><Icon name="note" size={18} color={colors.textDim} /><Text style={s.deckActT}>Note</Text></PressableScale>
          <PressableScale haptic={null} onPress={() => { setPrayerText((t_) => t_ || card.prayer || ''); setPrayerOpen((o) => !o); }} accessibilityRole="button" style={s.deckAct}><Icon name="prayer" size={18} color={colors.textDim} /><Text style={s.deckActT}>Pray</Text></PressableScale>
          {Platform.OS !== 'web' && <PressableScale haptic={null} onPress={() => { setShareFormat('scripture'); setShareOpen((o) => !o); }} accessibilityRole="button" style={s.deckAct}><Icon name="export" size={18} color={colors.textDim} /><Text style={s.deckActT}>Share image</Text></PressableScale>}
        </View>
        {prayerOpen && (
          <View style={s.prayerComposer}>
            <Text style={s.featuredPickerHint}>Write your own prayer. Saved privately to My Prayers, on this device.</Text>
            <TextInput value={prayerText} onChangeText={setPrayerText} multiline maxLength={1000} placeholder="Lord, help me…" placeholderTextColor={colors.textFaint} style={s.prayerInput} accessibilityLabel="Your prayer" />
            <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
              <Button label="Save prayer" onPress={() => void savePrayer()} />
              <Button label="Cancel" kind="ghost" onPress={() => setPrayerOpen(false)} />
              {Platform.OS !== 'web' && prayerText.trim().length > 0 && (
                <Button label="Share image with this prayer" kind="ghost" onPress={() => { setShareFormat('scripture-prayer'); setShareOpen(true); }} />
              )}
            </View>
          </View>
        )}
        {shareOpen && Platform.OS !== 'web' && (
          <View style={s.prayerComposer}>
            <Text style={s.featuredPickerHint}>A shareable Scripture image, rendered on this device. Your private prayer or reflection is only included when you choose it here.</Text>
            <View style={{ flexDirection: 'row', gap: space.sm, marginBottom: space.sm }}>
              <Pill label="Scripture only" on={shareFormat === 'scripture'} onPress={() => setShareFormat('scripture')} />
              <Pill label="With encouragement" on={shareFormat === 'scripture-encouragement'} onPress={() => setShareFormat('scripture-encouragement')} />
              {prayerText.trim().length > 0 && <Pill label="With my prayer" on={shareFormat === 'scripture-prayer'} onPress={() => setShareFormat('scripture-prayer')} />}
            </View>
            <View style={{ flexDirection: 'row', gap: space.sm, marginBottom: space.md }}>
              <Pill label="Portrait" on={shareShape === 'portrait'} onPress={() => setShareShape('portrait')} />
              <Pill label="Square" on={shareShape === 'square'} onPress={() => setShareShape('square')} />
            </View>
            <View style={s.cardPreview}>
              {(() => {
                const { w: W, h: H } = cardSize(shareShape);
                const previewW = 160;
                const scale = previewW / W;
                return (
                  <View style={{ width: previewW, height: H * scale, overflow: 'hidden' }}>
                    <View style={{ width: W, height: H, transform: [{ scale }], transformOrigin: '0 0' } as object}>
                      <ScriptureCard
                        ref={shareSvgRef}
                        shape={shareShape}
                        format={shareFormat}
                        reference={card.scriptureRef}
                        scripture={quoteText ?? card.scriptureRef}
                        encouragement={card.encouragement}
                        prayer={prayerText}
                      />
                    </View>
                  </View>
                );
              })()}
            </View>
            <View style={{ flexDirection: 'row', gap: space.sm }}>
              <Button label={shareBusy ? 'Preparing…' : 'Share'} onPress={() => void doShareImage()} disabled={shareBusy} />
              <Button label="Close" kind="ghost" onPress={() => setShareOpen(false)} />
            </View>
          </View>
        )}
        <Button label="Finish My Moment" onPress={() => void finish(card)} />
        <Text style={s.deckFootnote}>Take this Scripture with you today.</Text>
        <View style={s.deckNav}>
          <PressableScale haptic={null} onPress={() => go(index - 1)} disabled={index === 0} accessibilityRole="button" accessibilityLabel="Previous card" style={[s.deckNavBtn, index === 0 && { opacity: 0.3 }]}><Icon name="back" size={16} color={colors.text} /><Text style={s.deckNavT}>Previous</Text></PressableScale>
          <PressableScale haptic={null} onPress={() => go(index + 1)} disabled={index === cards.length - 1} accessibilityRole="button" accessibilityLabel="Next card" style={[s.deckNavBtn, index === cards.length - 1 && { opacity: 0.3 }]}><Text style={s.deckNavT}>Next</Text><Icon name="next" size={16} color={colors.text} /></PressableScale>
        </View>
      </DeckCardReveal>
      </ScrollView>
      {msg && <View style={s.toast} pointerEvents="none" accessibilityRole="alert"><Text style={s.toastT}>{msg}</Text></View>}
      <NoteSheet post={null} passage={noteOpen ? { reference: noteOpen } : null} repo={stores.repo} onClose={() => setNoteOpen(null)} onChanged={() => {}} />
    </View>
  );
}

export type GuidedStep = 'scripture' | 'encourage' | 'reflect' | 'pray';
export const GUIDED_STEP_LABEL: Record<GuidedStep, string> = { scripture: 'Scripture', encourage: 'Encouragement', reflect: 'Reflect', pray: 'Pray' };

/**
 * Phase 6 (docs/32 Personal Spiritual Companion): a guided, step-by-step walk through one encouragement
 * card -- Scripture, then encouragement, then (only when the card has one) a private reflection prompt,
 * then prayer -- mirroring Daily Faith's own Five Minutes with God step rail (src/daily/journey.ts
 * JOURNEY_STEPS), the app's one other established "guided experience" pattern, rather than inventing a new
 * one. Purely additive: the existing free-scrolling EncouragementDeck above is untouched and still the
 * default "Begin My Moment" experience -- this is an alternate, opt-in way through the same card data for
 * anyone who wants one deliberate step at a time instead of a long scrolling page.
 *
 * Every private reflection and prayer written here is saved exactly where Daily Faith's own already stores
 * them (on-device library reflections / My Prayers via HeartReflection and stores.wall below) -- never sent
 * anywhere else, never shown to any AI model. This screen contains no chatbot and calls no AI service of
 * any kind.
 */
export function GuidedExperience({ stores, topicId, startCardId, onReadChapter, back, onFinished }: {
  stores: Stores; topicId: string; startCardId?: string; onReadChapter: (reference: string) => void; back: () => void;
  /** Called right after a prayer is saved and the moment is recorded finished. Optional -- only a multi-day
   * journey (src/heart/MultiDayJourney via this same component) needs to know when to advance a day. */
  onFinished?: () => void;
}) {
  const t = topicById(topicId);
  const cards = cardsForTopic(topicId);
  const card = useMemo(() => cards.find((c) => c.id === startCardId) ?? cards[0], [cards, startCardId]);
  const steps = useMemo<GuidedStep[]>(() => ['scripture', 'encourage', ...(card?.reflection ? (['reflect'] as const) : []), 'pray'], [card]);
  const [step, setStep] = useState<GuidedStep>('scripture');
  const [prayerText, setPrayerText] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const { width: winW } = useWindowDimensions();
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(null), 1800); };

  useEffect(() => { if (card) void recordOpened(stores.repo, topicId, card.id); }, [card?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setStep('scripture'); setPrayerText(card?.prayer ?? ''); }, [card?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!t || !card) return <Empty text="This topic has no cards yet." />;

  const family = familyForCategory(t.category);
  const idx = steps.indexOf(step);
  const savePrayer = async () => {
    if (!prayerText.trim()) return;
    const category = prayerCategoryFor(topicId);
    await stores.wall.create({ body: prayerText.trim(), category: (PRAYER_CATEGORIES as readonly string[]).includes(category) ? category : 'Other', anonymous: false });
    await finishMoment(stores, topicId, card.id);
    onFinished?.();
    flash('Saved to My Prayers. Take this Scripture with you today.');
  };

  return (
    <View style={{ flex: 1 }}>
      <EnvironmentScene family={family} variant="backdrop" width={winW} height={56} />
      <View style={s.deckBar}>
        <PressableScale haptic={null} onPress={back} accessibilityRole="button" accessibilityLabel={`Back to ${t.title}`} style={s.deckBarBtn}><Icon name="back" size={20} color={colors.text} /></PressableScale>
        <Text style={s.deckBarTitle} numberOfLines={1}>{t.title} · Guided</Text>
        <View style={s.deckBarBtn} />
      </View>
      <AnimatedProgressRail count={steps.length} index={idx} />
      <ScrollView key={step} showsVerticalScrollIndicator={false}>
      <FadeIn style={s.deckCard}>
        <Text style={s.deckTopicLabel}>{GUIDED_STEP_LABEL[step].toUpperCase()} · {idx + 1}/{steps.length}</Text>
        <Text style={s.deckTitle}>{card.title}</Text>

        {step === 'scripture' && (
          <>
            <ScriptureQuote reference={card.scriptureRef} />
            <Text style={s.deckRef}>{card.scriptureRef} · {WEB_ATTRIBUTION}</Text>
            <PressableScale haptic={null} onPress={() => onReadChapter(card.scriptureRef)} accessibilityRole="button" style={s.deckAct}><Icon name="scripture" size={18} color={colors.textDim} /><Text style={s.deckActT}>Full chapter</Text></PressableScale>
          </>
        )}

        {step === 'encourage' && (
          <>
            <Text style={s.deckBody}>{card.encouragement}</Text>
            {card.context && <Collapsible title="Biblical context" text={card.context} />}
          </>
        )}

        {step === 'reflect' && card.reflection && <HeartReflection stores={stores} topicId={topicId} card={card} />}

        {step === 'pray' && (
          <View style={s.prayerComposer}>
            {card.prayer && <Text style={[s.deckBody, { fontStyle: 'italic' }]}>{card.prayer}</Text>}
            <Text style={s.featuredPickerHint}>Write your own prayer, or keep the one above. Saved privately to My Prayers, on this device.</Text>
            <TextInput value={prayerText} onChangeText={setPrayerText} multiline maxLength={1000} placeholder="Lord, help me…" placeholderTextColor={colors.textFaint} style={s.prayerInput} accessibilityLabel="Your prayer" />
            <Button label="Save prayer and finish" onPress={() => void savePrayer()} disabled={!prayerText.trim()} />
          </View>
        )}

        <View style={s.deckNav}>
          <PressableScale haptic={null} onPress={() => setStep(steps[idx - 1])} disabled={idx === 0} accessibilityRole="button" accessibilityLabel="Previous step" style={[s.deckNavBtn, idx === 0 && { opacity: 0.3 }]}><Icon name="back" size={16} color={colors.text} /><Text style={s.deckNavT}>Previous</Text></PressableScale>
          {idx < steps.length - 1 && <PressableScale haptic={null} onPress={() => setStep(steps[idx + 1])} accessibilityRole="button" accessibilityLabel="Next step" style={s.deckNavBtn}><Text style={s.deckNavT}>Next</Text><Icon name="next" size={16} color={colors.text} /></PressableScale>}
        </View>
      </FadeIn>
      </ScrollView>
      {msg && <View style={s.toast} pointerEvents="none" accessibilityRole="alert"><Text style={s.toastT}>{msg}</Text></View>}
    </View>
  );
}

/**
 * Optional multi-day spiritual experience (Round 3 — see src/heart/multiDay.ts). An overview of a topic's
 * existing cards as numbered days, with self-paced progress stored in heart_multiday_progress; tapping an
 * unlocked day opens the same GuidedExperience used everywhere else in For Your Heart, for that day's card.
 * No new editorial content -- only sequencing and progress over cards that already exist.
 */
export function MultiDayJourney({ stores, topicId, onReadChapter, back }: {
  stores: Stores; topicId: string; onReadChapter: (reference: string) => void; back: () => void;
}) {
  const t = topicById(topicId);
  const days = useMemo(() => multiDayDays(topicId), [topicId]);
  const [progress, setProgress] = useState<MultiDayProgress | null>(null);
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const refresh = () => void stores.library.getMultiDay(topicId).then(setProgress);
  useEffect(() => { refresh(); }, [stores, topicId]); // eslint-disable-line react-hooks/exhaustive-deps
  const { width: winW } = useWindowDimensions();

  if (!t) return <Empty text="That topic could not be found." />;
  if (days.length === 0) return <Empty text="This journey is being prepared." />;

  if (activeDay !== null) {
    const day = days[activeDay];
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <GuidedExperience
          stores={stores} topicId={topicId} startCardId={day.card.id}
          onReadChapter={onReadChapter}
          onFinished={() => { void stores.library.completeMultiDayDay(topicId, day.index).then((p) => { setProgress(p); setActiveDay(null); }); }}
          back={() => setActiveDay(null)}
        />
      </View>
    );
  }

  const done = new Set(progress?.completedDays ?? []);
  const next = nextUnstartedDay(days, progress);
  const complete = isMultiDayComplete(days, progress);
  const family = familyForCategory(t.category);
  const bannerW = Math.min(winW - space.xl * 2, 640);

  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
      <View style={s.landing}>
        <View style={s.landingScene}>
          <EnvironmentScene family={family} variant="backdrop" width={bannerW} height={132} showDove style={{ borderRadius: radius.lg }} />
        </View>
        <TopicBadge icon={t.icon} topicId={t.id} size={72} />
        <Text style={s.landingTitle}>{t.title}</Text>
        <Text style={s.landingBody}>
          {complete
            ? `You have completed all ${days.length} days of this journey. Revisit any day below whenever you like.`
            : `${article(days.length)} ${days.length}-day journey through ${t.title.toLowerCase()}, one step at a time, at your own pace. Come back whenever you are ready for the next day.`}
        </Text>
      </View>
      <Section title={`${done.size} of ${days.length} days complete`}>
        {days.map((d) => {
          const isDone = done.has(d.index);
          const isNext = !isDone && next?.index === d.index;
          const locked = !isDone && !isNext;
          return (
            <PressableScale
              key={d.card.id}
              disabled={locked}
              onPress={() => setActiveDay(d.index)}
              accessibilityRole="button"
              accessibilityLabel={`Day ${d.index + 1}: ${d.card.title}`}
              style={[s.collapsible, { flexDirection: 'row', alignItems: 'center', opacity: locked ? 0.45 : 1 }]}
              haptic={null}
            >
              <Icon name={isDone ? 'check' : locked ? 'hourglass' : 'next'} size={18} color={isDone ? colors.gold : colors.textFaint} />
              <View style={{ marginLeft: space.md, flex: 1 }}>
                <Text style={s.collapsibleTitle}>DAY {d.index + 1}</Text>
                <Text style={[s.collapsibleBody, { fontStyle: 'normal' }]}>{d.card.title}</Text>
              </View>
            </PressableScale>
          );
        })}
      </Section>
      <View style={{ padding: space.lg }}>
        <Button label="Back" kind="ghost" onPress={back} />
      </View>
    </ScrollView>
  );
}

/**
 * §9 reflection — responds to the card's own prompt (not a general Scripture note) and saves through the same
 * personal-reflections store as Daily Faith (kind: 'free'), so it shows up in Profile → Personal reflections too.
 */
function HeartReflection({ stores, topicId, card }: { stores: Stores; topicId: string; card: EncouragementCard }) {
  const packId = heartReflectionPackId(topicId, card.id);
  const [existing, setExisting] = useState<ReflectionRecord | null>(null);
  const [text, setText] = useState('');
  const [savedMsg, setSavedMsg] = useState(false);
  useEffect(() => {
    let alive = true;
    stores.library.listReflections().then((list) => {
      const r = list.find((x) => x.packId === packId) ?? null;
      if (alive) { setExisting(r); setText(r?.body ?? ''); }
    }).catch(() => {});
    return () => { alive = false; };
  }, [stores, packId]);
  const save = async () => {
    if (!text.trim()) return;
    if (existing) await stores.library.updateReflection(existing.uid, text);
    else setExisting(await stores.library.createReflection({ kind: 'free', packId, prompt: card.reflection ?? 'Reflect', body: text }));
    setSavedMsg(true); setTimeout(() => setSavedMsg(false), 1800);
  };
  return (
    <View style={s.collapsible}>
      <Text style={s.collapsibleTitle}>REFLECT</Text>
      <Text style={[s.collapsibleBody, { fontStyle: 'italic' }]}>{card.reflection}</Text>
      <TextInput value={text} onChangeText={setText} multiline maxLength={2000} placeholder="Write your reflection…" placeholderTextColor={colors.textFaint} style={s.prayerInput} accessibilityLabel="Your reflection" />
      <Button label={existing ? 'Update reflection' : 'Save reflection'} kind="ghost" onPress={() => void save()} disabled={!text.trim()} />
      {savedMsg && <Text style={s.featuredPickerHint}>Saved to your personal reflections.</Text>}
    </View>
  );
}

function Collapsible({ title, text, italic }: { title: string; text: string; italic?: boolean }) {
  const [open, setOpen] = useState(true);
  return (
    <View style={s.collapsible}>
      <PressableScale haptic={null} onPress={() => setOpen((o) => !o)} accessibilityRole="button" style={s.collapsibleHead}>
        <Text style={s.collapsibleTitle}>{title}</Text>
        <Icon name={open ? 'back' : 'next'} size={14} color={colors.textFaint} />
      </PressableScale>
      {open && <Text style={[s.collapsibleBody, italic && { fontStyle: 'italic' }]}>{text}</Text>}
    </View>
  );
}

/** §15 — saved encouragement cards, shown as a segment of the existing Saved screen. */
export function SavedEncouragementList({ stores, onOpenCard }: { stores: Stores; onOpenCard: (topicId: string, cardId: string) => void }) {
  const [state, setState] = useState<HeartState | null>(null);
  useEffect(() => { let alive = true; loadHeart(stores.repo).then((h) => alive && setState(h)).catch(() => {}); return () => { alive = false; }; }, [stores]);
  const saved = (state?.savedCards ?? []).map((s_) => ({ s: s_, c: cardById(s_.cardId) })).filter((x): x is { s: SavedEncouragement; c: EncouragementCard } => !!x.c);
  if (!saved.length) return <StateCard icon="save" title="Keep what speaks to you." text="Tap Save under any encouragement card in For Your Heart and it will appear here." />;
  const clearAll = () => Alert.alert('Clear all saved encouragement?', 'This removes every card you saved. It does not affect your favorites or history.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Clear all', style: 'destructive', onPress: () => void clearSavedEncouragement(stores.repo).then(setState) }]);
  // A light "shelf" touch (brief §"saved encouragement"): a thin strip in the topic's own world color across
  // the top of each card, like a spine on a shelf of keepsakes — simple and scannable, never a full scene,
  // since this is a personal list people return to, not a storybook chapter.
  const shelfColor = (topicId: string) => { const topic = topicById(topicId); return topic ? familyPalette(familyForCategory(topic.category), getScheme()).accent : colors.gold; };
  return (
    <>
      {saved.map(({ s: sv, c }) => (
        <PressableScale haptic={null} key={c.id} onPress={() => onOpenCard(c.topicIds[0], c.id)} accessibilityRole="button">
          <Card style={{ borderTopWidth: 3, borderTopColor: shelfColor(c.topicIds[0]) }}>
            <Text style={s.savedTopic}>{topicById(c.topicIds[0])?.title ?? ''}</Text>
            <Text style={s.savedTitle}>{c.title}</Text>
            <Text style={s.savedRef}>{c.scriptureRef}</Text>
            <Text style={s.savedPreview} numberOfLines={2}>{c.encouragement}</Text>
            <Text style={s.savedDate}>Saved {new Date(sv.savedAt).toLocaleDateString()}</Text>
          </Card>
        </PressableScale>
      ))}
      <Button label="Clear all saved encouragement" kind="ghost" onPress={clearAll} />
    </>
  );
}

const s = lazyStyles(() => StyleSheet.create({
  badge: { backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  heartSection: { marginTop: space.xl },
  heartTitle: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '700' },
  heartSub: { color: colors.textDim, fontSize: type.body, marginTop: 2, marginBottom: space.md },
  dailyCard: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.md, marginBottom: space.md },
  dailyLabel: { color: colors.gold, fontSize: type.caption, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  dailyTitle: { color: colors.text, fontFamily: serif, fontSize: type.bodyLg, fontWeight: '700', marginTop: 2 },
  dailyRef: { color: colors.textFaint, fontSize: type.caption, marginTop: 2 },
  continueRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.surface, borderRadius: radius.lg, paddingVertical: space.sm, paddingHorizontal: space.md, marginBottom: space.md },
  continueText: { color: colors.text, fontWeight: '700', fontSize: type.small, flexShrink: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -space.xs },
  gridCell: { width: '33.333%', alignItems: 'center', paddingVertical: space.sm, paddingHorizontal: space.xs, gap: space.xs },
  gridLabel: { color: colors.text, fontSize: type.small, fontWeight: '600', textAlign: 'center' },
  tileGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginBottom: space.sm },
  landingScene: { marginBottom: space.md },
  exploreAll: { alignSelf: 'center', marginTop: space.sm, minHeight: 40, justifyContent: 'center' },
  exploreAllText: { color: colors.gold, fontWeight: '700', fontSize: type.small },
  featuredPicker: { marginTop: space.sm },
  featuredPickerHint: { color: colors.textFaint, fontSize: type.caption, marginBottom: space.xs },
  prayerComposer: { width: '100%', marginTop: space.md },
  prayerInput: { backgroundColor: colors.surfaceHi, color: colors.text, borderRadius: radius.md, padding: space.md, minHeight: 80, marginVertical: space.sm, fontSize: type.bodyLg },
  cardPreview: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceHi, borderRadius: radius.md, paddingVertical: space.lg, marginBottom: space.md, overflow: 'hidden' },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.surface, borderRadius: radius.pill, paddingHorizontal: space.md, minHeight: 44, marginBottom: space.md },
  searchInput: { flex: 1, color: colors.text, fontSize: type.body, paddingVertical: space.sm },
  section: { color: colors.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 1.6, textTransform: 'uppercase', marginBottom: space.sm },
  categoryDot: { width: 8, height: 8, borderRadius: radius.pill },
  topicRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  topicRowTitle: { color: colors.text, fontWeight: '700', fontSize: type.body },
  topicRowMeta: { color: colors.textFaint, fontSize: type.caption, marginTop: 1 },
  landing: { alignItems: 'center', padding: space.xl },
  landingTitle: { color: colors.text, fontFamily: serif, fontSize: type.display, fontWeight: '700', marginTop: space.md },
  landingCategory: { fontSize: type.caption, fontWeight: '800', letterSpacing: 1.2, marginTop: space.xs },
  landingIntro: { color: colors.gold, fontSize: type.bodyLg, fontWeight: '600', marginTop: space.xs, textAlign: 'center' },
  landingBody: { color: colors.textDim, fontSize: type.body, lineHeight: 23, marginTop: space.md, textAlign: 'center' },
  landingCount: { color: colors.textFaint, fontSize: type.caption, marginTop: space.sm, marginBottom: space.lg },
  relatedTitle: { color: colors.textDim, fontSize: type.small, fontWeight: '700', marginBottom: space.sm },
  relatedRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  quote: { color: colors.text, fontFamily: serif, fontSize: 26, lineHeight: 36, fontWeight: '600', marginTop: space.lg, textAlign: 'center' },
  deckBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.sm, minHeight: 52, borderBottomWidth: 1, borderBottomColor: colors.line },
  deckBarBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  deckBarTitle: { flex: 1, color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '600', textAlign: 'center' },
  progressRail: { flexDirection: 'row', justifyContent: 'center', gap: space.xs, paddingVertical: space.sm },
  progressDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.line },
  progressDotOn: { backgroundColor: colors.gold, width: 16 },
  deckCard: { padding: space.xl, alignItems: 'center' },
  deckTopicLabel: { color: colors.gold, fontSize: type.caption, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase', alignSelf: 'flex-start' },
  deckTitle: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '700', marginTop: space.xs, alignSelf: 'flex-start' },
  deckRef: { color: colors.textFaint, fontSize: type.caption, marginTop: space.sm, textAlign: 'center' },
  deckBody: { color: colors.text, fontSize: type.bodyLg, lineHeight: 25, marginTop: space.lg, alignSelf: 'flex-start' },
  collapsible: { marginTop: space.lg, width: '100%' },
  collapsibleHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  collapsibleTitle: { color: colors.textDim, fontSize: type.small, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase' },
  collapsibleBody: { color: colors.text, fontSize: type.body, lineHeight: 23, marginTop: space.sm },
  journeyLink: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.md, marginTop: space.lg, width: '100%' },
  journeyLinkText: { color: colors.text, fontSize: type.small, fontWeight: '600', flexShrink: 1 },
  deckActions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.lg, marginTop: space.xl },
  deckAct: { alignItems: 'center', gap: 2, minWidth: 48 },
  deckActT: { color: colors.textDim, fontSize: 11 },
  deckFootnote: { color: colors.textFaint, fontSize: type.caption, marginTop: space.sm, fontStyle: 'italic' },
  deckNav: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: space.xl },
  deckNavBtn: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: 44, paddingHorizontal: space.sm },
  deckNavT: { color: colors.text, fontWeight: '700', fontSize: type.small },
  toast: { position: 'absolute', bottom: 40, alignSelf: 'center', backgroundColor: colors.bannerBg, borderRadius: 999, paddingHorizontal: space.lg, paddingVertical: space.sm },
  toastT: { color: colors.text, fontSize: type.small },
  savedTopic: { color: colors.gold, fontSize: type.caption, fontWeight: '800', textTransform: 'uppercase' },
  savedTitle: { color: colors.text, fontFamily: serif, fontSize: type.title, marginTop: 2 },
  savedRef: { color: colors.textDim, fontSize: type.small, marginTop: 2 },
  savedPreview: { color: colors.textDim, fontSize: type.small, marginTop: space.xs },
  savedDate: { color: colors.textFaint, fontSize: type.caption, marginTop: space.xs },
}));
