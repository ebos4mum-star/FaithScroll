import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Post } from '../types';
import type { Stores } from '../db/open';
import { LOCATIONS } from '../data/locations';
import { localDate } from '../daily/journey';
import { dayStreak } from '../daily/streak';
import { TRIVIA } from '../data/trivia';
import { JOURNEYS, PUBLISHED_JOURNEYS, journeyById, journeysForEvent, journeyStopViews, stopAvailable, stopId, type JourneyDef, type JourneyStop } from './journeys';
import { completeStop, computeAchievements, journeyCompletion, loadPilgrimage, loadSeenAchievements, markAchievementsSeen, startJourney, type PilgrimageState } from './progress';
import { eventById } from './events';
import { ClaimBlock, Para, PrayerBlock, PubSection, ScriptureEntry } from '../feed/Publication';
import { BottomSheet, Button, Cover, Empty } from '../ui/kit';
import { usableCoverImage } from '../content/coverImage';
import { Icon } from '../ui/Icon';
import { colors, getScheme, lazyStyles, radius, serif, space, type } from '../theme';
import { NoteSheet } from '../notes/NoteSheet';
import { FadeIn, PressableScale, useReducedMotion } from '../ui/motion';
import { useAppIsActive } from '../worldkit/scenery';
import { assetsForGeo, GEO_PLACES, topicsForGeo, type GeoCertainty } from '../geo/registry';
import { CERTAINTY_COLOR, CERTAINTY_ICON, CERTAINTY_LABEL } from '../geo/Map';
import { AssetDetail } from '../footprints/AssetDetail';
import { TopicDetail } from '../life/TopicDetail';
import type { HistoricalAsset } from '../types';
import type { LifeTopic } from '../life/topics';
import { AdventureScene, type AdventureStop } from './world/AdventureScene';
import { CompletionScene } from './world/CompletionScene';
import { JourneyCover } from './world/JourneyCover';
import { JourneyPortal } from './world/JourneyPortal';
import { AchievementMedallion, PassportCoverArt, PassportPageArt } from './world/PassportScene';

const STATUS_LABEL = { documented: 'Documented location', traditional: 'Traditional site', disputed: 'Disputed identification', unknown: 'Location uncertain' } as const;
const STATUS_NOTE = {
  documented: 'The modern site is essentially uncontested.', traditional: 'A long church or pilgrim tradition names this site; it is not independently provable.',
  disputed: 'Scholars propose more than one possible site; no identification is settled.', unknown: 'No specific modern site is confidently identified.',
} as const;

/** One optional, low-key knowledge question for the Remember section — never graded, never required to complete the stop. */
function RememberCheck({ packId }: { packId: string }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const q = TRIVIA.find((t) => t.packId === packId);
  if (!q) return null;
  const answered = chosen !== null;
  return (
    <View>
      <Text style={s.rememberQ}>{q.question}</Text>
      {q.options.map((o, i) => {
        const right = answered && i === q.correctIndex;
        const wrong = answered && i === chosen && i !== q.correctIndex;
        return (
          <Pressable key={i} disabled={answered} accessibilityRole="button" accessibilityLabel={`Answer: ${o}`} accessibilityState={{ selected: chosen === i }}
            onPress={() => setChosen(i)} style={[s.rememberOpt, right && { borderColor: colors.evidence }, wrong && { borderColor: colors.danger }]}>
            <Text style={s.rememberOptText}>{o}</Text>
          </Pressable>
        );
      })}
      {answered && (
        <View accessibilityLiveRegion="polite">
          <Text style={s.rememberResult}>{chosen === q.correctIndex ? 'Yes — that is right.' : 'Not quite.'}</Text>
          <Text style={s.rememberExpl}>{q.explanation}</Text>
        </View>
      )}
    </View>
  );
}

// A location's Scripture, history and geography live in LOCATIONS and do not depend on there currently being an
// eligible video post for it (a provider video can be withheld — e.g. not vertical — while the place itself,
// already reviewed and recorded, is still real and worth presenting: see item 4 "withhold... content from Home").
const stopName = (posts: Post[], locationId: string | undefined) => (locationId ? (posts.find((p) => p.pack.id === locationId)?.pack ?? LOCATIONS[locationId])?.name ?? locationId : undefined);
const stopPack = (posts: Post[], locationId: string | undefined) => (locationId ? posts.find((p) => p.pack.id === locationId)?.pack ?? LOCATIONS[locationId] ?? null : null);

/** A journey completion summary (item: "meaningful journey completion experiences that summarize what the user
 * has discovered"): real places visited and their own documented/traditional/disputed classification (never a
 * new determination -- the same `GEO_PLACES` certainty every located stop's own "Explore the place" section and
 * the Interactive Bible Geography map already show), plus how many stops were genuine text-only Scripture study
 * with no real-world site to visit. Counts only -- no new narrative content. */
function journeyDiscoverySummary(journey: JourneyDef, posts: Post[]) {
  const places = new Set<string>();
  const byCertainty: Record<GeoCertainty, number> = { confirmed: 0, traditional: 0, approximate: 0, disputed: 0 };
  let textOnly = 0;
  for (const stop of journey.stops) {
    if (!stop.locationId) { textOnly++; continue; }
    if (places.has(stop.locationId)) continue;
    places.add(stop.locationId);
    const certainty = GEO_PLACES[stop.locationId]?.certainty;
    if (certainty) byCertainty[certainty]++;
  }
  return { placeCount: places.size, byCertainty, textOnly, totalStops: journey.stops.length };
}

/** The first located stop with a fully rights-cleared cover photograph, used as a journey's own cinematic cover
 * -- real, already-authorized photography only (per "use existing rights-checked photography", "no AI-generated
 * historical scenes"). A text-only journey (no stop has a locationId at all, e.g. "Parables of Jesus") has none,
 * and `Cover` already renders a tasteful, clearly-decorative tonal placeholder in that case -- never a fabricated
 * or stock "biblical" photo standing in for a real one. */
function journeyCoverImage(journey: JourneyDef, posts: Post[]) {
  for (const stop of journey.stops) {
    if (!stop.locationId) continue;
    const img = usableCoverImage(stopPack(posts, stop.locationId) ?? undefined);
    if (img) return img;
  }
  return null;
}

/** A single celebratory pop -- the one new animation this round adds (the rest reuse FadeIn/PressableScale) --
 * for "meaningful completion celebrations": a gold seal springs in once, then holds still. Skipped under Reduce
 * Motion (the seal simply appears, same content, no motion), per the shared motion primitives' own convention. */
function CelebrationSeal() {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) return;
    v.setValue(0);
    Animated.spring(v, { toValue: 1, friction: 5, tension: 60, useNativeDriver: true }).start();
  }, [reduced, v]);
  return (
    <Animated.View style={[s.sealWrap, { opacity: v, transform: [{ scale: v }] }]}>
      <Icon name="sparkle" size={28} color={colors.onGold} />
    </Animated.View>
  );
}

/**
 * A genuinely new passport stamp, shown right where it was earned (not only inside Passport itself): a
 * quick "stamp slam" (an oversized, rotated stamp icon springing down to rest) over an expanding, fading
 * gold "ink" blot -- batch 6's own "stamp application with a satisfying physical stamping effect" and
 * "subtle ink-reveal animation". Triggered only from a real, first-time `firstExploredAt` entry (see
 * `StopView`'s own `complete()`) -- never shown speculatively, so it can never announce a stamp that was
 * not actually just earned. Skipped (shown instantly, no animation) under Reduce Motion.
 */
function NewStampReveal({ name, onDone }: { name: string; onDone: () => void }) {
  const reduced = useReducedMotion();
  const slam = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  const ink = useRef(new Animated.Value(0)).current;
  const text = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (!reduced) {
      Animated.spring(slam, { toValue: 1, friction: 5, tension: 70, useNativeDriver: true }).start();
      Animated.timing(ink, { toValue: 1, duration: 520, delay: 60, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
      Animated.timing(text, { toValue: 1, duration: 260, delay: 120, useNativeDriver: true }).start();
    }
    timers.push(setTimeout(onDone, reduced ? 1400 : 2000));
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);
  return (
    <View style={s.stampRevealRow} accessibilityLiveRegion="polite">
      <View style={s.stampRevealIconWrap}>
        <Animated.View pointerEvents="none" style={[s.stampInk, { opacity: ink.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0] }), transform: [{ scale: ink.interpolate({ inputRange: [0, 1], outputRange: [0.3, 2.2] }) }] }]} />
        <Animated.View style={{ transform: [{ scale: slam.interpolate({ inputRange: [0, 1], outputRange: [1.7, 1] }) }, { rotate: slam.interpolate({ inputRange: [0, 1], outputRange: ['-22deg', '0deg'] }) }] }}>
          <View style={s.stampBadge}><Icon name="stamp" size={20} color={colors.onGold} /></View>
        </Animated.View>
      </View>
      <Animated.Text style={[s.stampRevealText, { opacity: text }]}>New passport stamp: {name}</Animated.Text>
    </View>
  );
}

/** Shown once, on a journey's last stop, right after it is completed. */
function JourneyCompletion({ journey, posts }: { journey: JourneyDef; posts: Post[] }) {
  const reduced = useReducedMotion();
  const { placeCount, byCertainty, textOnly } = journeyDiscoverySummary(journey, posts);
  const certaintyParts = (Object.keys(byCertainty) as GeoCertainty[])
    .filter((c) => byCertainty[c] > 0)
    .map((c) => `${byCertainty[c]} ${CERTAINTY_LABEL[c].toLowerCase()}`);
  return (
    <FadeIn style={s.completion}>
      <CompletionScene journeyId={journey.id} scheme={getScheme()} reduced={reduced} />
      <CelebrationSeal />
      <Text style={s.completionTitle}>You have completed every stop in {journey.title}.</Text>
      {placeCount > 0 && (
        <Text style={s.completionLine}>
          Along the way you explored {placeCount} real {placeCount === 1 ? 'place' : 'places'}
          {certaintyParts.length > 0 ? ` (${certaintyParts.join(', ')})` : ''}
          {textOnly > 0 ? `, plus ${textOnly} Scripture-only ${textOnly === 1 ? 'stop' : 'stops'} with no site to visit` : ''}.
        </Text>
      )}
      <Text style={s.completionLine}>Every place and every verse is still here to revisit — see them all in My Biblical Passport, or carry what stayed with you into your own prayer and reflection.</Text>
    </FadeIn>
  );
}

/** "Walk Through the Bible": the published guided journeys, each a cinematic card (real cover photography where a
 * stop has one, a clearly-decorative tonal cover otherwise) with its own progress bar and a Continue/Start action. */
export function JourneyList({ stores, posts, onOpenJourney }: { stores: Stores; posts: Post[]; onOpenJourney: (id: string) => void }) {
  const [state, setState] = useState<PilgrimageState | null>(null);
  const scheme = getScheme();
  const reduced = useReducedMotion();
  useEffect(() => { loadPilgrimage(stores.repo).then(setState).catch(() => {}); }, [stores]);
  if (!state) return <Empty text="Opening your journeys…" />;
  return (
    <View>
      <Text style={s.lede}>Real present-day footage of biblical places, in a meaningful order — Scripture, the place, and the history behind it, one stop at a time. Each journey below opens in its own illustrated world.</Text>
      {PUBLISHED_JOURNEYS.map((j, i) => {
        const { done, total, finished } = journeyCompletion(state, j);
        const started = !!state.progress[j.id];
        const available = j.stops.filter(stopAvailable).length;
        // "Completed" only ever reflects every planned stop, available ones included (item 1 "do not award
        // full-journey completion prematurely") — a journey with stops still "Coming soon" can never show it.
        const stopsLabel = available < total ? `${available} of ${total} stops available` : `${total} stops`;
        const progressFrac = total > 0 ? Math.min(1, done / total) : 0;
        const actionLabel = finished ? 'Revisit journey' : started ? 'Continue journey ›' : 'Start journey ›';
        return (
          <FadeIn key={j.id} delay={Math.min(i, 8) * 45} style={s.journeyCardWrap}>
            <PressableScale onPress={() => onOpenJourney(j.id)} accessibilityRole="button" accessibilityLabel={`${j.title}, ${stopsLabel}, ${actionLabel}`} haptic={null}>
              <JourneyPortal journeyId={j.id} scheme={scheme} title={j.title} eyebrow={j.geographicalOverview.split(/[,.;]/)[0].toUpperCase()} finished={finished} progressFrac={progressFrac} reduced={reduced} height={180} />
              <View style={s.journeyCardBody}>
                <Text style={s.jIntro}>{j.intro}</Text>
                <Text style={s.jMeta}>{stopsLabel} · about {j.estMinutes} min{finished ? ' · Completed' : started ? ` · ${done}/${total} done` : ''}</Text>
                {started && !finished && (
                  <View style={s.progressTrack}><View style={[s.progressFill, { width: `${Math.round(progressFrac * 100)}%` }]} /></View>
                )}
                <Text style={[s.journeyAction, finished && { color: colors.olive }]}>{actionLabel}</Text>
              </View>
            </PressableScale>
          </FadeIn>
        );
      })}
      {JOURNEYS.filter((j) => !j.published).length > 0 && (
        <Text style={s.fine}>More journeys — {JOURNEYS.filter((j) => !j.published).map((j) => j.title).join(', ')} — are being prepared and will appear here once their stops are approved.</Text>
      )}
    </View>
  );
}

/** A single, shared pulsing ring behind the "current" stop's marker -- one Animated loop regardless of how long
 * the journey is (365 stops for "Genesis to Revelation"), since at most one row is ever "current" at a time.
 * Skipped entirely under Reduce Motion, same convention as every other animation in this file. */
function CurrentStopPulse() {
  const reduced = useReducedMotion();
  const appActive = useAppIsActive();
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (reduced || !appActive) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1.4, duration: 700, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(v, { toValue: 1, duration: 700, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [reduced, v, appActive]);
  return <Animated.View pointerEvents="none" style={[s.mapDotRing, reduced ? null : { transform: [{ scale: v }] }]} />;
}

/**
 * One stop marker in the winding path (Round 4 "animated winding journey paths" / "progress illumination based on
 * actual completed stops" / "interactive stop markers"): the dot and the connecting line below it fade from the
 * resting line color to the real "done" olive the moment *that actual stop's* real completion state changes --
 * never on mount, so reopening an already-completed journey never replays the reveal, only a genuine new
 * completion does -- plus a small done-pop on the dot itself. Press feedback now shares the app's own
 * `PressableScale` like every other tappable row in the app, instead of a plain `Pressable`. Extracted to its own
 * component (rather than staying inline in `.map()`) because it needs its own animated/ref state per stop.
 */
function StopMarkerRow({ name, meta, a11yLabel, available, done, current, wind, isLast, onPress }: {
  name: string; meta: string; a11yLabel: string; available: boolean; done: boolean; current: boolean; wind: number; isLast: boolean; onPress: () => void;
}) {
  const reduced = useReducedMotion();
  const wasDone = useRef(done);
  const lit = useRef(new Animated.Value(done ? 1 : 0)).current;
  const pop = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (wasDone.current === done) return;
    wasDone.current = done;
    if (reduced) { lit.setValue(done ? 1 : 0); return; }
    Animated.timing(lit, { toValue: done ? 1 : 0, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    if (done) {
      pop.setValue(1);
      Animated.sequence([
        Animated.timing(pop, { toValue: 1.3, duration: 150, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.spring(pop, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }),
      ]).start();
    }
  }, [done, reduced, lit, pop]);
  const litColor = lit.interpolate({ inputRange: [0, 1], outputRange: [colors.line, colors.olive] });
  const dotColor = !available ? colors.line : current ? colors.gold : litColor;
  return (
    <PressableScale disabled={!available} onPress={onPress} accessibilityRole="button" accessibilityLabel={a11yLabel} style={[s.mapRow, !available && s.mapRowComingSoon]}>
      <View style={[s.mapLine, { transform: [{ translateX: wind }] }]}>
        {current && <CurrentStopPulse />}
        <Animated.View style={[s.mapDot, { backgroundColor: dotColor, transform: [{ scale: pop }] }]} />
        {!isLast && <Animated.View style={[s.mapConnector, { backgroundColor: litColor }]} />}
      </View>
      <View style={{ flex: 1, paddingBottom: space.lg }}>
        <Text style={s.mapStopName}>{name}</Text>
        <Text style={s.mapStopMeta}>{meta}</Text>
      </View>
    </PressableScale>
  );
}

/** One journey: a cinematic intro, an overall progress bar, and a winding, game-like stop path (an illustrative
 * reading order, not a verified historical route — see the disclaimer below, unchanged in meaning from before). */
export function JourneyDetail({ stores, posts, journeyId, onOpenStop, back }: { stores: Stores; posts: Post[]; journeyId: string; onOpenStop: (index: number) => void; back: () => void }) {
  const journey = journeyById(journeyId);
  const [state, setState] = useState<PilgrimageState | null>(null);
  const reduced = useReducedMotion();
  const scheme = getScheme();
  useEffect(() => { if (journey) void startJourney(stores.repo, journey.id).then(setState); }, [stores, journey?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!journey) return <Empty text="This journey could not be opened." />;
  const completed = new Set(state?.progress[journey.id]?.completedStopIds ?? []);
  // Item 1 — "current stop" only ever looks among available stops: an unreviewed "Coming soon" stop is never the
  // one a user is steered toward next, even though it keeps its real place in the list below.
  const views = journeyStopViews(journey);
  const firstUpcoming = views.findIndex((v) => v.available && !completed.has(stopId(v.stop)));
  const total = journey.stops.length;
  const progressFrac = total > 0 ? Math.min(1, completed.size / total) : 0;
  const finished = state ? journeyCompletion(state, journey).finished : false;
  // Computed once and shared by both the illustrated adventure-path hero (a real-data-only windowed view,
  // AdventureScene.tsx) and the complete, authoritative stop list below it (StopMarkerRow) — the same real
  // name/availability/done state, never derived twice or differently between the two.
  const rows = views.map(({ stop: st_, index: i, available }) => {
    const done = completed.has(stopId(st_));
    const current = i === firstUpcoming;
    // When a stop is one specific sub-event (not just "the whole location"), show ITS title/reference —
    // otherwise every sub-event at the same place would look identical in this list (same name, same verse).
    const ev = eventById(stopId(st_));
    const locName = stopName(posts, st_.locationId);
    const name = !locName ? ev?.title ?? stopId(st_) : (ev && ev.id !== st_.locationId ? `${locName}: ${ev.title}` : locName);
    const ref = ev?.scriptureRefs[0] ?? stopPack(posts, st_.locationId)?.scripture[0]?.reference ?? '';
    // Item 1 — a planned-but-unreviewed stop is shown, in its real chronological place, as "Coming soon" and
    // is not opened: "do not expose unreviewed content in production" (production only; a dev build has no
    // unavailable stops at all, so this never fires there).
    const status = !available ? 'Coming soon' : done ? 'Completed' : current ? 'Current' : '';
    return { key: `${stopId(st_)}-${i}`, index: i, name, ref, status, available, done, current };
  });
  const adventureStops: AdventureStop[] = rows.map((r) => ({
    key: r.key, index: r.index, name: r.name, done: r.done, available: r.available,
    a11yLabel: `${r.name}, stop ${r.index + 1}${r.status ? `, ${r.status.toLowerCase()}` : ''}`,
  }));
  return (
    <View>
      <Pressable onPress={back} accessibilityRole="button" accessibilityLabel="Back to Walk Through the Bible" style={s.backRow}><Icon name="back" size={18} color={colors.text} /><Text style={s.backText}>Walk Through the Bible</Text></Pressable>
      <FadeIn>
        <JourneyCover journeyId={journey.id} scheme={scheme} title={journey.title} eyebrow={journey.geographicalOverview.split(/[,.;]/)[0].toUpperCase()} finished={finished} height={200} style={{ marginBottom: space.md }} />
      </FadeIn>
      <Text style={s.jIntro}>{journey.intro}</Text>
      <Text style={s.jMeta}>{journey.geographicalOverview}</Text>
      {completed.size > 0 && (
        <View style={s.introProgress}>
          <View style={s.progressTrack}><View style={[s.progressFill, { width: `${Math.round(progressFrac * 100)}%` }]} /></View>
          <Text style={s.progressLabel}>{completed.size} of {total} stops completed</Text>
        </View>
      )}

      <View style={s.adventureWrap}>
        <AdventureScene journeyId={journey.id} scheme={scheme} reduced={reduced} finished={finished} stops={adventureStops} onSelect={onOpenStop} />
      </View>

      <Text style={s.mapNote}>Stops shown in a meaningful reading order, not a verified historical route.</Text>
      <View style={s.map}>
        {rows.map((r) => {
          // A gentle sine-wave horizontal drift per row -- a cheap, purely cosmetic way to make the straight
          // stop list read as a winding trail rather than a rigid timeline, with no per-row animation cost.
          const wind = Math.round(Math.sin(r.index * 0.55) * 9);
          return (
            <StopMarkerRow
              key={r.key}
              name={r.name}
              meta={`${r.available ? r.ref : ''}${r.status ? ` · ${r.status}` : ''}`}
              a11yLabel={`${r.name}, stop ${r.index + 1}${r.status ? `, ${r.status.toLowerCase()}` : ''}`}
              available={r.available}
              done={r.done}
              current={r.current}
              wind={wind}
              isLast={r.index === journey.stops.length - 1}
              onPress={() => onOpenStop(r.index)}
            />
          );
        })}
      </View>
    </View>
  );
}

/** One stop: the real place, its Scripture, history and an optional reflection, with Complete and Next actions. */
export function StopView({ stores, posts, journeyId, stopIndex, onOpenPost, onChangeStop, onComplete, back }: {
  stores: Stores; posts: Post[]; journeyId: string; stopIndex: number; onOpenPost: (id: string) => void; onChangeStop: (i: number) => void; onComplete: () => void; back: () => void;
}) {
  const journey = journeyById(journeyId);
  const [state, setState] = useState<PilgrimageState | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [openAsset, setOpenAsset] = useState<HistoricalAsset | null>(null);
  const [openTopic, setOpenTopic] = useState<LifeTopic | null>(null);
  const [justStamped, setJustStamped] = useState<string | null>(null);
  useEffect(() => { loadPilgrimage(stores.repo).then(setState).catch(() => {}); }, [stores]);
  if (!journey) return <Empty text="This journey could not be opened." />;
  const stop = journey.stops[stopIndex];
  if (!stop) return <Empty text="This stop could not be opened." />;
  // Item 1 — defense in depth: the stop map never links here for an unavailable stop, but a direct navigation
  // (e.g. a restored deep link) must not expose unreviewed content in production either.
  if (!stopAvailable(stop)) return <Empty text="This lesson is still being prepared and will appear here once it's reviewed." />;
  const post = stop.locationId ? posts.find((p) => p.pack.id === stop.locationId) ?? null : null;
  const pack = post?.pack ?? (stop.locationId ? LOCATIONS[stop.locationId] ?? null : null);
  const done = !!state?.progress[journey.id]?.completedStopIds.includes(stopId(stop));
  const isLast = stopIndex === journey.stops.length - 1;
  const complete = async () => {
    // A real first-time stamp only -- compared against the state already loaded before this call, never
    // assumed, so "New passport stamp" can never show for a location that was already explored.
    const wasStamped = !!(stop.locationId && state?.firstExploredAt[stop.locationId]);
    await completeStop(stores, journey.id, stop);
    setState(await loadPilgrimage(stores.repo));
    if (stop.locationId && !wasStamped) setJustStamped(pack?.name ?? stop.locationId);
    onComplete();
  };
  const event = eventById(stopId(stop));
  if (!pack && !event) return <Empty text="This stop could not be opened." />;
  const otherJourneys = journeysForEvent(stopId(stop)).filter((j) => j.id !== journey.id);
  // When a stop points at one specific sub-event rather than the whole location, narrow Scripture to that event's
  // own reference instead of showing every scripture entry at the location (§8 "unified lesson experience").
  // A text-only lesson (item 6) has no pack at all, so its Scripture comes straight from the canonical event
  // itself — its own references and original summary — never from a LocationPack that doesn't exist.
  const scripture: { reference: string; summary: string; passage?: NonNullable<Post['pack']['scripture'][number]['passage']> }[] = pack
    ? (event && event.id !== stop.locationId ? pack.scripture.filter((r) => event.scriptureRefs.includes(r.reference)) : pack.scripture)
    : (event?.scriptureRefs.map((reference, i) => ({ reference, summary: i === 0 ? event.summary ?? '' : '' })) ?? []);
  const title = event && event.id !== stop.locationId ? event.title : pack?.name ?? event?.title ?? 'This lesson';
  const primaryRef = scripture[0]?.reference ?? event?.scriptureRefs[0];
  // Cross-feature connections (docs/32 "enhance existing journeys"): resolved through the one shared geo
  // registry a located stop's own pack id already is a key into -- never a new, invented mapping per stop.
  const geoAssets = pack ? assetsForGeo(pack.id) : [];
  const geoTopics = pack ? topicsForGeo(pack.id) : [];
  const geoCertainty = pack ? GEO_PLACES[pack.id]?.certainty : undefined;
  // The same four-category language and color Interactive Bible Geography's own map uses (src/geo/Map.tsx) --
  // `identificationStatus` (documented/traditional/disputed/unknown) is this pack's own, older field for the
  // same idea GEO_PLACES.certainty expresses; mapped here only for a consistent marker, never re-determined.
  const markerCertainty: GeoCertainty | undefined = geoCertainty ?? (pack?.identificationStatus
    ? ({ documented: 'confirmed', traditional: 'traditional', disputed: 'disputed', unknown: 'approximate' } as const)[pack.identificationStatus]
    : undefined);
  return (
    <FadeIn k={`${journeyId}-${stopIndex}`}>
      <Pressable onPress={back} accessibilityRole="button" accessibilityLabel={`Back to ${journey.title}`} style={s.backRow}><Icon name="back" size={18} color={colors.text} /><Text style={s.backText}>{journey.title}</Text></Pressable>
      <Text style={s.stopEyebrow}>STOP {stopIndex + 1} OF {journey.stops.length}{event?.era ? ` · ${event.era.title.toUpperCase()}` : ''}</Text>
      <Text style={s.jTitle}>{title}</Text>
      {markerCertainty && pack?.identificationStatus && (
        <View style={s.markerBadge}>
          <Icon name={CERTAINTY_ICON[markerCertainty]} size={13} color={CERTAINTY_COLOR[markerCertainty]} />
          <Text style={[s.statusLine, { color: CERTAINTY_COLOR[markerCertainty] }]}>{STATUS_LABEL[pack.identificationStatus]}</Text>
        </View>
      )}
      {!pack && <Text style={s.statusNote}>This lesson has no real-world location: Scripture and reflection only, as the passage itself describes.</Text>}
      {pack && !post && <Text style={s.statusNote}>This stop does not yet have an eligible vertical video — Scripture and history below.</Text>}
      {post && (
        <Cover title={pack!.name} image={usableCoverImage(pack!)} eyebrow="SEE THE PLACE" a11y={`Watch the reel: ${pack!.name}`} onPress={() => onOpenPost(post.id)} style={{ marginTop: space.sm }} />
      )}
      {post && <Button label="Watch the real place" kind="ghost" onPress={() => onOpenPost(post.id)} />}
      <PubSection title="Scripture" first>
        {scripture.map((r) => <ScriptureEntry key={r.reference} reference={r.reference} summary={r.summary} passage={r.passage} />)}
      </PubSection>
      {pack && <PubSection title="The story">{pack.story.slice(0, 2).map((p, i) => <Para key={i} lede={i === 0}>{p}</Para>)}</PubSection>}
      {pack && <PubSection title="Historical context"><ClaimBlock claims={pack.historicalContext} /></PubSection>}
      {/* A text-only lesson (item 6) has no LocationPack to supply this from, so missing video footage never
          blocks it either — straight from the canonical event's own original writing, same as Scripture/Reflect. */}
      {!pack && event?.historicalContext && <PubSection title="Historical context"><Para>{event.historicalContext}</Para></PubSection>}
      {!pack && event?.geography && <PubSection title="Geography"><Para>{event.geography}</Para></PubSection>}
      {pack && (
        <PubSection title="Explore the place">
          <View style={s.exploreRow}>
            {pack.modernName && pack.modernName !== pack.name && <Text style={s.modernName}>Known today as {pack.modernName}</Text>}
            {pack.coordinates && (
              <Pressable onPress={() => void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${pack.coordinates!.lat},${pack.coordinates!.lng}`)} accessibilityRole="link" accessibilityLabel={`Open ${pack.name} in Maps`} style={s.mapLink}>
                <Icon name="pin" size={14} color={colors.gold} /><Text style={s.mapLinkText}>Open in Maps</Text>
              </Pressable>
            )}
            {pack.identificationStatus && <Text style={s.statusNote}>{STATUS_NOTE[pack.identificationStatus]}</Text>}
          </View>
          {!!pack.interestingFacts?.length && pack.interestingFacts.map((a, i) => (
            <View key={i} style={s.bullet}><View style={s.dot} /><Text style={s.bulletText}>{a}</Text></View>
          ))}
          {otherJourneys.length > 0 && <Text style={s.fine}>Also part of: {otherJourneys.map((j) => j.title).join(', ')}.</Text>}
          {geoCertainty && (
            <View style={s.markerBadge}>
              <Icon name={CERTAINTY_ICON[geoCertainty]} size={12} color={CERTAINTY_COLOR[geoCertainty]} />
              <Text style={s.fine}>Also pinned on Interactive Bible Geography, marked {CERTAINTY_LABEL[geoCertainty].toLowerCase()}.</Text>
            </View>
          )}
        </PubSection>
      )}
      {geoAssets.length > 0 && (
        <PubSection title="Footprints of History here">
          {geoAssets.map((a) => (
            <Pressable key={a.id} onPress={() => setOpenAsset(a)} accessibilityRole="button" accessibilityLabel={`Open historical asset: ${a.title}`} style={s.crossLinkRow}>
              <Icon name="pin" size={14} color={colors.gold} /><Text style={s.crossLinkText}>{a.title}</Text>
            </Pressable>
          ))}
        </PubSection>
      )}
      {geoTopics.length > 0 && (
        <PubSection title="Life in Bible Times here">
          {geoTopics.map((t) => (
            <Pressable key={t.id} onPress={() => setOpenTopic(t)} accessibilityRole="button" accessibilityLabel={`Open Life in Bible Times topic: ${t.title}`} style={s.crossLinkRow}>
              <Icon name={t.icon} size={14} color={colors.gold} /><Text style={s.crossLinkText}>{t.title}</Text>
            </Pressable>
          ))}
        </PubSection>
      )}
      {(pack?.reflection || (!pack && event?.reflection)) && <PubSection title="Reflect"><Para italic>{pack?.reflection ?? event?.reflection}</Para></PubSection>}
      {pack && (
        <PubSection title="Remember">
          <Para>{pack.spiritual}</Para>
          <RememberCheck packId={pack.id} />
        </PubSection>
      )}
      {!pack && event && TRIVIA.some((t) => t.packId === event.id) && (
        <PubSection title="Remember"><RememberCheck packId={event.id} /></PubSection>
      )}
      {pack && <PrayerBlock title={`A prayer for ${pack.name}`} text={pack.prayer} anchors={pack.prayerAnchors} />}
      <Button label="Study notes" kind="ghost" onPress={() => setNoteOpen(true)} />
      {noteOpen && primaryRef && (
        <NoteSheet post={null} passage={{ reference: primaryRef, post }} repo={stores.repo} onClose={() => setNoteOpen(false)} onChanged={() => {}} />
      )}
      <BottomSheet visible={!!openAsset} onClose={() => setOpenAsset(null)} title={openAsset?.title ?? ''} tall>
        {openAsset && <AssetDetail asset={openAsset} />}
      </BottomSheet>
      <BottomSheet visible={!!openTopic} onClose={() => setOpenTopic(null)} title={openTopic?.title ?? ''} tall>
        {openTopic && <TopicDetail topic={openTopic} />}
      </BottomSheet>
      {justStamped && <NewStampReveal name={justStamped} onDone={() => setJustStamped(null)} />}
      <View style={s.stopActions}>
        {!done && <Button label="Complete stop" onPress={() => void complete()} />}
        {done && !isLast && <Button label="Next destination ›" onPress={() => onChangeStop(stopIndex + 1)} />}
        {done && isLast && <JourneyCompletion journey={journey} posts={posts} />}
        {stopIndex > 0 && <Button label="‹ Previous stop" kind="ghost" onPress={() => onChangeStop(stopIndex - 1)} />}
      </View>
    </FadeIn>
  );
}

/** My Biblical Passport: one stamp per unique location explored across every journey. A record of virtual exploration, not physical travel. */
/**
 * The passport's own leather-like cover, shown once each time the screen is opened, flipping away (a
 * perspective `rotateY`, center-pivoted -- RN has no per-platform transform-origin support, so this is a
 * convincing open rather than a hinge-perfect one) to reveal the stamp grid beneath -- batch 6's own
 * "passport cover opening" and "page-reveal transition", distinct from every other screen's shared
 * fade-in. Instant (no cover at all) under Reduce Motion.
 */
function PassportCoverReveal({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const scheme = getScheme();
  const open = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  const [showCover, setShowCover] = useState(!reduced);
  useEffect(() => {
    if (reduced) { open.setValue(1); setShowCover(false); return; }
    const a = Animated.timing(open, { toValue: 1, duration: 620, delay: 150, easing: Easing.inOut(Easing.cubic), useNativeDriver: true });
    a.start(({ finished }) => { if (finished) setShowCover(false); });
    return () => a.stop();
  }, [reduced, open]);
  const rotateY = open.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-115deg'] });
  const coverOpacity = open.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] });
  // The revealed page itself also settles in with a small rise + fade (rather than only a flat opacity
  // fade), so the cover's open feels like it is turning onto a real page underneath, not just unmasking it.
  const contentOpacity = open.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 0.3, 1] });
  const contentRise = open.interpolate({ inputRange: [0, 1], outputRange: [reduced ? 0 : 14, 0] });
  return (
    <View>
      <Animated.View style={{ opacity: contentOpacity, transform: [{ translateY: contentRise }] }}>{children}</Animated.View>
      {showCover && (
        <Animated.View pointerEvents="none" style={[s.passportCover, { opacity: coverOpacity, transform: [{ perspective: 900 }, { rotateY }] }]}>
          <PassportCoverArt scheme={scheme} />
          <View style={s.passportCoverBadge}><Icon name="stamp" size={26} color={colors.gold} /></View>
          <Text style={s.passportCoverTitle}>My Biblical{'\n'}Passport</Text>
        </Animated.View>
      )}
    </View>
  );
}

export function Passport({ stores, posts, onOpenPost }: { stores: Stores; posts: Post[]; onOpenPost: (id: string) => void }) {
  const reduced = useReducedMotion();
  const [state, setState] = useState<PilgrimageState | null>(null);
  useEffect(() => { loadPilgrimage(stores.repo).then(setState).catch(() => {}); }, [stores]);
  const total = PUBLISHED_JOURNEYS.flatMap((j) => j.stops.map((s) => s.locationId)).filter((v, i, a) => a.indexOf(v) === i).length;
  const stamped = state ? Object.entries(state.firstExploredAt).sort((a, b) => a[1] - b[1]) : [];
  const frac = total > 0 ? Math.min(1, stamped.length / total) : 0;
  // Batch 6's own "animated real collection progress": the existing stamped/total counts, fading in via a
  // genuine `Animated.timing` fill (not a static width%, the convention most of the app's own progress bars
  // still use) -- real data, just finally animated to match.
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!state) return;
    if (reduced) { progress.setValue(frac); return; }
    Animated.timing(progress, { toValue: frac, duration: 700, delay: 550, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, frac, reduced]);
  if (!state) return <Empty text="Opening your passport…" />;
  return (
    <PassportCoverReveal>
      {/* The stamp page: a real parchment backdrop (`PassportPageArt`) behind the exact same real
          stamped/total data as before -- decoration only, never a new count or source of truth. */}
      <View style={s.passportPage}>
        <PassportPageArt />
        <Text style={s.lede}>A record of the real places you have virtually explored — not a record of physical travel.</Text>
        <Text style={s.jMeta}>{stamped.length} of {total} locations explored</Text>
        <View style={s.progressTrack}>
          <Animated.View style={[s.progressFill, { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
        </View>
        {!stamped.length && <Empty text="Complete a stop in Walk Through the Bible to earn your first stamp." />}
        <View style={s.stampGrid}>
          {stamped.map(([id, at], i) => {
            const pack = stopPack(posts, id);
            const post = posts.find((p) => p.pack.id === id);
            if (!pack) return null;
            return (
              <FadeIn key={id} delay={Math.min(i, 12) * 30} style={s.stampItem}>
                <PressableScale onPress={() => post && onOpenPost(post.id)} accessibilityRole="button" accessibilityLabel={`${pack.name}, explored ${new Date(at).toLocaleDateString()}`} haptic={null}>
                  <Cover title={pack.name} image={usableCoverImage(pack)} height={92} meta={new Date(at).toLocaleDateString()} />
                  <View pointerEvents="none" style={s.stampSeal}><Icon name="check" size={11} color={colors.onGold} /></View>
                </PressableScale>
              </FadeIn>
            );
          })}
        </View>
      </View>
    </PassportCoverReveal>
  );
}

/** Achievements: permanent once earned, no leaderboards or XP. */
/**
 * A newly-earned achievement's one-time "reveal": the badge pops in with a spring scale+rotate (rather
 * than just appearing already-settled like every other row) and a small "NEW" tag -- batch 6's own
 * "earned achievement reveals". `seen`/`markAchievementsSeen` (src/pilgrimage/progress.ts) are purely a
 * view-state record of which reveals have already played; they never decide what counts as earned --
 * `computeAchievements` alone does that, always from real, durable progress, so this can never show a
 * reveal for something not actually earned ("never award fake stamps or achievements").
 */
function AchievementReveal({ id, title, description }: { id: string; title: string; description: string }) {
  const reduced = useReducedMotion();
  const scheme = getScheme();
  const v = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) { v.setValue(1); return; }
    Animated.spring(v, { toValue: 1, friction: 5, tension: 60, useNativeDriver: true }).start();
  }, [reduced, v]);
  return (
    <>
      <Animated.View style={[s.achBadge, s.achBadgeOn, { transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-35deg', '0deg'] }) }] }]}>
        <AchievementMedallion id={id} earned scheme={scheme} />
      </Animated.View>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
          <Text style={s.achTitle}>{title}</Text>
          <Text style={s.achNew}>NEW</Text>
        </View>
        <Text style={s.achDesc}>{description}</Text>
      </View>
    </>
  );
}

export function Achievements({ stores }: { stores: Stores }) {
  const scheme = getScheme();
  const [rows, setRows] = useState<ReturnType<typeof computeAchievements> | null>(null);
  const [seenBefore, setSeenBefore] = useState<Set<string> | null>(null);
  useEffect(() => {
    (async () => {
      const [state, days, seen] = await Promise.all([loadPilgrimage(stores.repo), stores.library.listDays(1000), loadSeenAchievements(stores.repo)]);
      const computed = computeAchievements(state, days);
      setRows(computed);
      setSeenBefore(seen);
      const newlyEarned = computed.filter((a) => a.earned && !seen.has(a.id)).map((a) => a.id);
      if (newlyEarned.length) await markAchievementsSeen(stores.repo, newlyEarned);
    })().catch(() => {});
  }, [stores]);
  if (!rows || !seenBefore) return <Empty text="Opening your achievements…" />;
  return (
    <View style={s.group}>
      {rows.map((a, i) => {
        const isNewReveal = a.earned && !seenBefore.has(a.id);
        return (
          <FadeIn key={a.id} delay={i * 30} style={[s.achRow, i > 0 && s.achSep]}>
            {/* One real accessible label per milestone -- its real name, real description and real earned
                state -- so a screen reader hears the same fact the gold/muted medallion finish shows sighted
                users, instead of relying on color alone. */}
            <View accessible accessibilityLabel={`${a.title}. ${a.description} ${a.earned ? 'Earned.' : 'Not yet earned.'}`} style={s.achRowInner}>
              {isNewReveal ? <AchievementReveal id={a.id} title={a.title} description={a.description} /> : (
                <>
                  <View style={[s.achBadge, a.earned && s.achBadgeOn]}><AchievementMedallion id={a.id} earned={a.earned} scheme={scheme} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.achTitle, !a.earned && { color: colors.textDim }]}>{a.title}</Text>
                    <Text style={s.achDesc}>{a.description}</Text>
                  </View>
                </>
              )}
            </View>
          </FadeIn>
        );
      })}
    </View>
  );
}

export { dayStreak, localDate };

const s = lazyStyles(() => StyleSheet.create({
  lede: { color: colors.textDim, fontSize: type.body, lineHeight: 21, marginBottom: space.md },
  jTitle: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '600' },
  jIntro: { color: colors.textDim, fontSize: type.small, lineHeight: 19, marginTop: space.xs },
  jMeta: { color: colors.gold, fontSize: type.caption, fontWeight: '700', marginTop: space.sm, marginBottom: space.sm },
  fine: { color: colors.textFaint, fontSize: type.caption, lineHeight: 17, marginTop: space.md },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginBottom: space.md, minHeight: 32 },
  backText: { color: colors.text, fontWeight: '700', fontSize: type.small },
  mapNote: { color: colors.textFaint, fontSize: type.caption, marginTop: space.sm, marginBottom: space.sm, fontStyle: 'italic' },
  map: { marginTop: space.sm },
  mapRow: { flexDirection: 'row' },
  mapRowComingSoon: { opacity: 0.5 },
  mapLine: { alignItems: 'center', width: 24 },
  mapDot: { width: 14, height: 14, borderRadius: 7 },
  mapDotDone: { backgroundColor: colors.olive },
  mapDotCurrent: { backgroundColor: colors.gold },
  mapDotUpcoming: { backgroundColor: colors.line },
  mapDotRing: { position: 'absolute', top: -5, width: 24, height: 24, borderRadius: space.md, borderWidth: 2, borderColor: colors.gold },
  mapConnector: { width: 2, flex: 1, backgroundColor: colors.line, marginTop: 2 },
  journeyCardWrap: { marginBottom: space.lg },
  journeyCardBody: { backgroundColor: colors.surface, borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg, padding: space.lg, marginTop: -space.xs },
  journeyAction: { color: colors.gold, fontWeight: '700', fontSize: type.small, marginTop: space.sm },
  adventureWrap: { marginTop: space.md, marginBottom: space.sm },
  progressTrack: { height: 5, borderRadius: radius.pill, backgroundColor: colors.line, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.gold },
  progressLabel: { color: colors.textDim, fontSize: type.caption, marginTop: space.xs },
  introProgress: { marginBottom: space.sm },
  markerBadge: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginTop: 2 },
  sealWrap: { alignSelf: 'flex-start', width: 48, height: 48, borderRadius: radius.pill, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center', marginBottom: space.xs },
  stampRevealRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.lg, marginBottom: space.sm },
  stampRevealIconWrap: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  stampInk: { position: 'absolute', width: 44, height: 44, borderRadius: radius.pill, backgroundColor: colors.gold },
  stampBadge: { width: 36, height: 36, borderRadius: radius.pill, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
  stampRevealText: { flex: 1, color: colors.text, fontWeight: '700', fontSize: type.body },
  stampSeal: { position: 'absolute', top: -4, right: -4, width: 20, height: 20, borderRadius: radius.pill, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.bg },
  mapStopName: { color: colors.text, fontWeight: '700', fontSize: type.body },
  mapStopMeta: { color: colors.textDim, fontSize: type.caption, marginTop: 1 },
  stopEyebrow: { color: colors.gold, fontSize: type.caption, fontWeight: '800', letterSpacing: 1.1, textTransform: 'uppercase' },
  statusLine: { color: colors.textDim, fontSize: type.small, fontStyle: 'italic', marginTop: 2 },
  exploreRow: { gap: space.xs, marginBottom: space.sm },
  modernName: { color: colors.textDim, fontSize: type.small, fontStyle: 'italic' },
  mapLink: { flexDirection: 'row', alignItems: 'center', gap: space.xs, alignSelf: 'flex-start' },
  mapLinkText: { color: colors.gold, fontWeight: '700', fontSize: type.small },
  crossLinkRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingVertical: space.xs },
  crossLinkText: { color: colors.text, fontSize: type.small, textDecorationLine: 'underline' },
  statusNote: { color: colors.textFaint, fontSize: type.caption, lineHeight: 17 },
  bullet: { flexDirection: 'row', gap: space.md, marginBottom: space.md, alignItems: 'flex-start' },
  bulletText: { flex: 1, color: colors.text, fontSize: type.body, lineHeight: 21 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.olive, marginTop: space.sm },
  rememberQ: { color: colors.text, fontWeight: '700', fontSize: type.body, marginBottom: space.sm },
  rememberOpt: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, paddingHorizontal: space.md, paddingVertical: space.sm, marginBottom: space.xs },
  rememberOptText: { color: colors.text, fontSize: type.small },
  rememberResult: { color: colors.text, fontWeight: '700', fontSize: type.small, marginTop: space.xs },
  rememberExpl: { color: colors.textDim, fontSize: type.small, lineHeight: 19, marginTop: 2 },
  stopActions: { marginTop: space.lg, gap: space.sm, alignItems: 'flex-start' },
  completion: { gap: space.sm },
  completionTitle: { color: colors.text, fontWeight: '700', fontSize: type.body },
  completionLine: { color: colors.textDim, fontSize: type.small, lineHeight: 19 },
  stampGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  passportCover: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.oliveSoft, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', gap: space.sm, backfaceVisibility: 'hidden', overflow: 'hidden' },
  passportCoverBadge: { width: 56, height: 56, borderRadius: radius.pill, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  passportCoverTitle: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '700', textAlign: 'center' },
  stampItem: { width: '31%' },
  passportPage: { borderRadius: radius.lg, overflow: 'hidden', padding: space.lg },
  group: { backgroundColor: colors.surface, borderRadius: radius.lg, overflow: 'hidden' },
  achRow: { paddingVertical: space.md, paddingHorizontal: space.lg },
  achRowInner: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  achSep: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  achBadge: { width: 36, height: 36, borderRadius: radius.lg, backgroundColor: colors.surfaceHi, alignItems: 'center', justifyContent: 'center' },
  achBadgeOn: { backgroundColor: colors.gold },
  achTitle: { color: colors.text, fontWeight: '700', fontSize: type.body },
  achDesc: { color: colors.textDim, fontSize: type.caption, marginTop: 2 },
  achNew: { color: colors.onGold, backgroundColor: colors.gold, fontSize: type.caption, fontWeight: '800', letterSpacing: 0.6, borderRadius: radius.sm, paddingHorizontal: space.xs },
}));
