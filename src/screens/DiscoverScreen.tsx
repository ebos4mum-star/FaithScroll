import { useBackHandler } from '../state/back';
import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Animated, AppState, Easing, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import type { Post, HistoricalAsset } from '../types';
import { getStores } from '../db/open';
import { POSTS } from '../data/posts';
import { buildFacets, destinationPhoto, postsFor, searchCatalog, FACET_LABEL, FACET_ORDER, type FacetKind, type FacetValue } from '../discover';
import { usableCoverImage } from '../content/coverImage';
import { BottomSheet, Button, Cover, Eyebrow, Pill, Section, StateCard } from '../ui/kit';
import { AssetImage, AttributionLine } from '../footprints/AssetImage';
import { Icon } from '../ui/Icon';
import { FadeIn, PressableScale, useReducedMotion, useSlidingIndicator } from '../ui/motion';
import { colors, lazyStyles, serif, radius, space, type } from '../theme';
import { InfoSheet, type SheetKind } from '../feed/Sheets';
import { ScriptureExplorer } from '../scripture/Explorer';
import { BibleBooks } from '../scripture/BibleBooks';
import { formatRef, parseRef, type Passage } from '../scripture/ref';
import { NoteSheet } from '../notes/NoteSheet';
import type { Repository } from '../db/repository';
import { withoutHeld } from '../catalog/holds';
import { useCommunity } from '../community/context';
import { FootprintsHome } from '../footprints/FootprintsHome';
import { useCollapsibleNavScroll } from '../nav/scrollNav';
import { AssetDetail } from '../footprints/AssetDetail';
import { LifeHome } from '../life/LifeHome';
import { HeritageHome } from '../heritage/HeritageHome';
import { GeoMapScreen } from '../geo/GeoMapScreen';

const FORMAT = { video: 'Video', short: 'Short', reel: 'Reel', photo: 'Photo', carousel: 'Slideshow' } as const;

/** Pauses ambient (non-gesture-driven) decorative motion -- the hero's slow light sweep, the exploration
 *  tiles' loops -- the moment the app backgrounds, same `AppState` pattern reimplemented locally, un-exported,
 *  in `CapsuleArt.tsx`, `PlusArt.tsx` and `OnboardingFlow.tsx`. */
function useAppIsActive(): boolean {
  const activeRef = useRef(AppState.currentState === 'active');
  const [, bump] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { activeRef.current = s === 'active'; bump(); });
    return () => sub.remove();
  }, []);
  return activeRef.current;
}

/** A quiet spring entrance (opacity + a slight scale/rise) for content that replaces itself in place -- the
 *  destination-detail surface opening (brief §1C) and the collections grid re-rendering for a new facet kind
 *  (§1E) -- keyed so React remounts, and therefore re-triggers, it on every genuine change. Instant under
 *  Reduce Motion. */
function ExpandIn({ children, k }: { children: React.ReactNode; k: string }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) { v.setValue(1); return; }
    v.setValue(0);
    Animated.spring(v, { toValue: 1, friction: 9, tension: 60, useNativeDriver: true }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, reduced]);
  return (
    <Animated.View key={k} style={{ opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }}>
      {children}
    </Animated.View>
  );
}

export function DiscoverScreen({ onOpenPost, initial, onInitialConsumed, active = true, onOpenJourney }: { onOpenPost: (postId: string) => void; initial?: { reference: string; nonce: number } | null; onInitialConsumed?: () => void; active?: boolean; onOpenJourney?: (journeyId: string, eventId?: string) => void }) {
  const [passage, setPassage] = useState<Passage | null>(() => (initial ? parseRef(initial.reference) : null));
  const [noteFor, setNoteFor] = useState<{ reference: string; post?: Post | null } | null>(null);
  const [footprints, setFootprints] = useState(false);
  const [lifeTimes, setLifeTimes] = useState(false);
  const [heritageWorld, setHeritageWorld] = useState(false);
  const [geoMap, setGeoMap] = useState(false);
  const [openAsset, setOpenAsset] = useState<HistoricalAsset | null>(null);
  const { community } = useCommunity();
  const navScroll = useCollapsibleNavScroll();
  const reducedMotion = useReducedMotion();
  const appActive = useAppIsActive();
  const heroScrollY = useRef(new Animated.Value(0)).current;
  // `navScroll` is a fresh object every render (`useCollapsibleNavScroll()` doesn't memoize it), so its own
  // `onScroll` is captured via a ref read at call time, not as a `listener` dependency -- avoiding a new
  // `Animated.event` (and so a new native-side scroll subscription) on every render.
  const navScrollOnScrollRef = useRef(navScroll.onScroll);
  navScrollOnScrollRef.current = navScroll.onScroll;
  // A native-driven `Animated.event` must be given to the ScrollView as the whole `onScroll` prop (via its own
  // `listener` option for the extra JS-side logic) rather than invoked manually from inside a separate plain
  // callback -- calling it that way was the actual source of a real, reproducible "Object is not a function"
  // crash caught on-device this round (confirmed via a temporary stack-trace capture: it threw inside RN's own
  // `_handleScroll`, which does not expect `onScroll` to be a plain wrapper function when a native-driven event
  // is involved).
  const onScroll = useRef(Animated.event([{ nativeEvent: { contentOffset: { y: heroScrollY } } }], {
    useNativeDriver: true,
    listener: (e: NativeSyntheticEvent<NativeScrollEvent>) => navScrollOnScrollRef.current(e),
  })).current;
  const [centerDest, setCenterDest] = useState(0);
  const [repo, setRepo] = useState<Repository | null>(null);
  useEffect(() => { getStores().then((s) => setRepo(s.repo)).catch(() => {}); }, []);
  // Audit PR-02: the request is applied once and then cleared, so it can never replay over the person's own searching.
  useEffect(() => { if (initial) { const p = parseRef(initial.reference); if (p) setPassage(p); onInitialConsumed?.(); } }, [initial?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps
  useBackHandler(active && !!passage, () => setPassage(null));
  useBackHandler(active && footprints && !passage, () => setFootprints(false));
  useBackHandler(active && lifeTimes && !passage, () => setLifeTimes(false));
  useBackHandler(active && heritageWorld && !passage, () => setHeritageWorld(false));
  useBackHandler(active && geoMap && !passage, () => setGeoMap(false));
  const [posts, setPosts] = useState<Post[]>(POSTS);
  const [kind, setKind] = useState<FacetKind>('location');
  const [value, setValue] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [sheet, setSheet] = useState<{ post: Post; kind: SheetKind } | null>(null);
  const [watchedIds, setWatchedIds] = useState<Set<string>>(new Set());
  const [viewedOnlyIds, setViewedOnlyIds] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!active) return;
    getStores().then((s) => s.library.viewStats()).then((v) => {
      const records = Object.values(v);
      // "Watched" requires confirmed_ms: real dwell time earned while the provider's own player reported a
      // genuine playback status, never just screen-dwell time (total_ms), which a post stuck on a provider
      // error card the whole time would also accumulate. A post opened but never confirmed playing (e.g. a
      // provider rate-limit or embedding failure) is "Viewed" instead, never "Watched".
      setWatchedIds(new Set(records.filter((r) => r.confirmedMs >= 8000).map((r) => r.postId)));
      setViewedOnlyIds(new Set(records.filter((r) => r.confirmedMs < 8000 && r.totalMs >= 8000).map((r) => r.postId)));
    }).catch(() => {});
  }, [active]);
  useEffect(() => { getStores().then((s) => s.repo.loadPosts()).then((ps) => withoutHeld(ps, community)).then(setPosts).catch(() => {}); }, [community]);
  const facets = useMemo(() => buildFacets(posts), [posts]);
  const search = useMemo(() => searchCatalog(posts, q), [posts, q]);
  const shown = value ? postsFor(posts, kind, value) : null;
  const asPassage = useMemo(() => (q.trim().length >= 2 ? parseRef(q) : null), [q]);
  const { width } = useWindowDimensions();
  const cols = width >= 1000 ? 4 : width >= 640 ? 3 : 2;
  const stories = useMemo(() => [...new Map(posts.map((p) => [p.pack.id, p])).values()], [posts]);
  // Up to 8 location facets that have a real, rights-checked Footprints of History photograph -- the
  // "Featured Destinations" strip. Ranked by story count like the rest of Discover, not by any new weighting.
  const featured = useMemo(() => facets.location
    .map((f) => ({ f, photo: destinationPhoto(f.packIds) }))
    .filter((x): x is { f: (typeof facets.location)[number]; photo: NonNullable<ReturnType<typeof destinationPhoto>> } => !!x.photo)
    .slice(0, 8), [facets]);
  const valuePhoto = useMemo(() => {
    if (kind !== 'location' || !value) return null;
    const f = facets.location.find((x) => x.value === value);
    return f ? destinationPhoto(f.packIds) : null;
  }, [kind, value, facets]);

  if (footprints) {
    return <FootprintsHome onBack={() => setFootprints(false)} onOpenScripture={(ref) => { setFootprints(false); const p = parseRef(ref); if (p) setPassage(p); }} onOpenJourney={onOpenJourney} />;
  }
  if (lifeTimes) {
    return <LifeHome onBack={() => setLifeTimes(false)} onOpenScripture={(ref) => { setLifeTimes(false); const p = parseRef(ref); if (p) setPassage(p); }} />;
  }
  if (heritageWorld) {
    return <HeritageHome onBack={() => setHeritageWorld(false)} onOpenScripture={(ref) => { setHeritageWorld(false); const p = parseRef(ref); if (p) setPassage(p); }} />;
  }
  if (geoMap) {
    return <GeoMapScreen onBack={() => setGeoMap(false)} onOpenScripture={(ref) => { setGeoMap(false); const p = parseRef(ref); if (p) setPassage(p); }} onOpenJourney={onOpenJourney} />;
  }

  return (
    <View style={{ flex: 1 }}>
      <Animated.ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: space.xxl }} keyboardShouldPersistTaps="handled" onScroll={onScroll} onScrollEndDrag={navScroll.onScrollEndDrag} onMomentumScrollEnd={navScroll.onMomentumScrollEnd} scrollEventThrottle={navScroll.scrollEventThrottle}>
        {!passage && !q.trim() && featured.length > 0 ? (
          <DiscoverHero destination={featured[Math.min(centerDest, featured.length - 1)]} scrollY={heroScrollY} reduced={reducedMotion} running={appActive && active} />
        ) : (
          <FadeIn k="discover-hero">
            <Text style={st.heroEyebrow}>DISCOVER</Text>
            <Text style={st.heroTitle}>Walk the Land of Scripture</Text>
            <Text style={st.heroSubtitle}>Real places, real history, real faith — explored one story at a time.</Text>
          </FadeIn>
        )}
        <View style={st.searchWrap}>
          <Icon name="search" size={18} color={colors.textDim} />
          <TextInput value={q} onChangeText={(t) => { setQ(t); setValue(null); }} placeholder="Search places, people, Scripture, topics…" placeholderTextColor={colors.textFaint} style={st.search} accessibilityLabel="Search Discover" autoCorrect={false} />
        </View>

        {!passage && !q.trim() && featured.length > 0 && (
          <View style={{ marginTop: space.lg }}>
            <Text style={st.sectionLabel}>Featured Destinations</Text>
            <DestinationCarousel items={featured} width={width - space.lg * 2} reduced={reducedMotion} onCenterChange={setCenterDest} onOpen={(v) => { setKind('location'); setValue(v); }} />
          </View>
        )}

        {!passage && !q.trim() && (
          <View style={{ marginTop: space.lg }}>
            <Text style={st.sectionLabel}>Explore</Text>
            <View style={st.exploreGrid}>
              {[
                { key: 'footprints', icon: 'history' as const, decor: 'layers' as const, title: 'Footprints of History', body: 'Authentic photographs, artifacts, manuscripts and maps', bg: colors.gold, fg: colors.onGold, fgDim: colors.onGold, onPress: () => setFootprints(true), a11y: 'Open Footprints of History: authentic photographs, artifacts, manuscripts and maps' },
                { key: 'life', icon: 'scripture' as const, decor: 'reveal' as const, title: 'Life in Bible Times', body: 'Marriage, food, work, worship and 16 more everyday topics', bg: colors.oliveSoft, fg: colors.text, fgDim: colors.olive, onPress: () => setLifeTimes(true), a11y: 'Open Life in Bible Times: what everyday life looked like' },
                { key: 'heritage', icon: 'globe' as const, decor: 'spin' as const, title: 'Christianity Around the World', body: 'How the church spread across Africa, Asia, Europe and the Americas', bg: colors.bannerBg, fg: colors.text, fgDim: colors.dawn, onPress: () => setHeritageWorld(true), a11y: 'Open Christianity Around the World' },
                { key: 'geo', icon: 'pin' as const, decor: 'rings' as const, title: 'Interactive Bible Geography', body: 'A map of real places, confirmed, traditional and disputed alike', bg: colors.surfaceHi, fg: colors.text, fgDim: colors.gold, onPress: () => setGeoMap(true), a11y: 'Open Interactive Bible Geography: a map of real biblical places' },
              ].map(({ key, ...t }, i) => (
                <FadeIn key={key} delay={i * 50} style={{ width: '50%', padding: space.xs }}>
                  <ExploreTile {...t} running={appActive && active && !reducedMotion} />
                </FadeIn>
              ))}
            </View>
          </View>
        )}

        {passage ? (
          <ScriptureExplorer passage={passage} posts={posts} onOpenPost={onOpenPost} onPassage={setPassage} onNote={(p) => setNoteFor({ reference: formatRef(p) })} onBack={() => setPassage(null)} />
        ) : q.trim().length >= 2 ? (
          <Section title={`Results for “${q.trim()}”`}>
            {asPassage && <Pill icon="scripture" label={`Experience ${formatRef(asPassage)}`} on onPress={() => { setPassage(asPassage); setQ(''); }} />}
            {search.facets.slice(0, 12).map((f) => (
              <Pill key={f.kind + f.value} label={`${f.value} · ${FACET_LABEL[f.kind]}`} onPress={() => { setKind(f.kind); setQ(''); const bp = f.kind === 'scripture' ? parseRef(f.value) : null; if (bp) setPassage(bp); else setValue(f.value); }} />
            ))}
            {search.posts.map((p) => <PostRow key={p.id} post={p} watched={watchedIds.has(p.id)} viewedOnly={viewedOnlyIds.has(p.id)} onPress={() => onOpenPost(p.id)} />)}
            {!search.facets.length && !search.posts.length && (
              <View style={{ alignItems: 'center', gap: space.sm }}>
                <StateCard icon="search" title="Still searching?" text="Try another biblical place, person or Scripture reference." />
                <Button label="Browse topics" kind="ghost" onPress={() => { setQ(''); setKind('topic'); setValue(null); }} />
              </View>
            )}
          </Section>
        ) : (
          <>
            <FacetTabs kind={kind} onKind={(f) => { setKind(f); setValue(null); }} />
            {shown ? (
              <ExpandIn k={`${kind}:${value}`}>
              <Section title={`${FACET_LABEL[kind]} › ${value}`}>
                {valuePhoto && (
                  <View style={{ marginBottom: space.md }}>
                    <AssetImage uri={valuePhoto.url} alt={valuePhoto.alt} height={160} />
                    <AttributionLine text={valuePhoto.credit} />
                  </View>
                )}
                <Pill label="← All " onPress={() => setValue(null)} a11y="Back to all values" />
                {[...new Map(shown.map((p) => [p.pack.id, p])).values()].slice(0, 3).map((p) => (
                  <PressableScale key={p.pack.id} onPress={() => setSheet({ post: p, kind: 'heritage' })} accessibilityRole="button" accessibilityLabel={`Read the story of ${p.pack.name}`} style={st.storyCta}>
                    <Icon name="heritage" size={18} color={colors.onGold} />
                    <Text style={st.storyCtaText}>Read the story of {p.pack.name}</Text>
                    <Icon name="next" size={14} color={colors.onGold} />
                  </PressableScale>
                ))}
                {shown.map((p) => <PostRow key={p.id} post={p} watched={watchedIds.has(p.id)} viewedOnly={viewedOnlyIds.has(p.id)} onPress={() => onOpenPost(p.id)} />)}
              </Section>
              </ExpandIn>
            ) : (
              <ExpandIn k={`collections:${kind}`}>
              <>
              <Section title={`Collections · ${FACET_LABEL[kind]}`}>
                <View style={st.grid}>
                  {facets[kind].map((f, i) => {
                    const photo = kind === 'location' ? destinationPhoto(f.packIds) : null;
                    return (
                      <FadeIn key={f.value} delay={Math.min(i, 8) * 40} style={{ width: `${100 / cols}%`, padding: space.xs }}>
                        <Cover image={photo ?? usableCoverImage(posts.find((x) => f.postIds.includes(x.id) && usableCoverImage(x.pack))?.pack)} title={f.value} eyebrow={kind === 'location' ? posts.find((x) => f.postIds.includes(x.id))?.pack.region : undefined} meta={`${f.postIds.length} ${f.postIds.length === 1 ? 'story' : 'stories'}`} height={cols >= 3 ? 150 : 136}
                          a11y={`${f.value}, ${f.postIds.length} ${f.postIds.length === 1 ? 'story' : 'stories'}`}
                          onPress={() => { const bp = kind === 'scripture' ? parseRef(f.value) : null; if (bp) setPassage(bp); else setValue(f.value); }} />
                      </FadeIn>
                    );
                  })}
                </View>
                {!facets[kind].length && kind !== 'scripture' && <StateCard icon="discover" title="Nothing here yet" text="New stories arrive with catalog updates." />}
              </Section>
              {kind === 'scripture' && <BibleBooks onPick={(book) => setPassage({ book })} />}
              </>
              </ExpandIn>
            )}
            <Section title="Stories to explore">
              <View style={st.grid}>
                {stories.map((p, i) => {
                  const photo = destinationPhoto([p.pack.id]);
                  return (
                    <FadeIn key={p.pack.id} delay={Math.min(i, 8) * 40} style={{ width: i === 0 || cols === 2 ? '100%' : `${100 / cols}%`, padding: space.xs }}>
                      <PressableScale onPress={() => setSheet({ post: p, kind: 'heritage' })} accessibilityRole="button" accessibilityLabel={`Read the story of ${p.pack.name}`} style={st.story}>
                        {photo && <AssetImage uri={photo.url} alt={photo.alt} height={120} />}
                        <View style={photo ? { marginTop: space.sm } : undefined}>
                          <Eyebrow>{p.pack.category}</Eyebrow>
                          <Text style={st.storyTitle}>{p.pack.name}</Text>
                          <Text style={st.storyText} numberOfLines={3}>{p.pack.story[0]}</Text>
                          <View style={st.moreRow}><Text style={st.more}>Read the story, Scripture and prayer</Text><Icon name="next" size={14} color={colors.gold} /></View>
                        </View>
                      </PressableScale>
                    </FadeIn>
                  );
                })}
              </View>
            </Section>
          </>
        )}
      </Animated.ScrollView>
      <NoteSheet post={null} passage={noteFor} repo={repo} onClose={() => setNoteFor(null)} onChanged={() => {}} />
      <InfoSheet allPosts={posts} onOpenPost={onOpenPost} onPassageNote={(reference, post) => { setSheet(null); setNoteFor({ reference, post }); }} post={sheet?.post ?? null} kind={sheet?.kind ?? 'heritage'} onClose={() => setSheet(null)} onKind={(kd) => setSheet((s) => (s ? { ...s, kind: kd } : s))} onNote={() => { const id = sheet?.post.id; setSheet(null); if (id) onOpenPost(id); }} onOpenJourney={onOpenJourney} onOpenHistoricalAsset={(a) => setOpenAsset(a)} />
      <BottomSheet visible={!!openAsset} onClose={() => setOpenAsset(null)} title={openAsset?.title ?? ''} tall>
        {openAsset && <AssetDetail asset={openAsset} onOpenScripture={(ref) => { setOpenAsset(null); setSheet(null); const p = parseRef(ref); if (p) setPassage(p); }} />}
      </BottomSheet>
    </View>
  );
}

const HERO_H = 260;

/**
 * A cinematic photographic banner (brief §1A) using the destination currently centered in the carousel below
 * it -- so one gesture (browsing the carousel) drives two coordinated effects, rather than a separate
 * auto-rotation competing for the same attention. Cross-fades between destinations' photos (never fabricated
 * scenery -- always the same rights-cleared `destinationPhoto` the rest of Discover already uses), parallaxes
 * and compresses as the outer page scrolls (hero compression, §1F), and carries one gentle, paused-when-
 * inactive light sweep. A literal animated `height` is deliberately avoided (the native animated module
 * rejects it, the same class of bug fixed twice already in this project) -- the container's height is fixed
 * and the *perceived* compression comes entirely from the photo's own scale/translate and the text's fade.
 */
function DiscoverHero({ destination, scrollY, reduced, running }: { destination: { f: FacetValue; photo: { url: string; alt: string; credit: string } }; scrollY: Animated.Value; reduced: boolean; running: boolean }) {
  const cross = useRef(new Animated.Value(1)).current;
  const prevPhoto = useRef(destination.photo.url);
  const [prevUrl, setPrevUrl] = useState<string | null>(null);
  useEffect(() => {
    if (destination.photo.url === prevPhoto.current) return;
    setPrevUrl(prevPhoto.current);
    prevPhoto.current = destination.photo.url;
    cross.setValue(0);
    if (reduced) { cross.setValue(1); return; }
    Animated.timing(cross, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [destination.photo.url, cross, reduced]);

  // One-shot entrance on first mount (coordinated headline reveal, §1A), independent of the scroll-linked fade below.
  const entrance = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => { Animated.timing(entrance, { toValue: 1, duration: reduced ? 0 : 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }, [entrance, reduced]);

  // Memoized on the stable `scrollY`/`entrance` refs and `reduced`, never on `destination` (which changes on
  // every carousel scroll frame): recreating this composed Animated node graph (`multiply`/`add` over nested
  // interpolations) on every one of those re-renders was the source of a real, intermittent "Object is not a
  // function" runtime error caught on-device -- rebuilding and re-attaching it that often raced with React
  // Native's own native-driver bookkeeping. Building it once and reusing it fixed the crash outright.
  const { photoScale, photoY, textOpacity, textY } = useMemo(() => ({
    photoScale: scrollY.interpolate({ inputRange: [-120, 0, HERO_H], outputRange: [1.25, 1, 1.12], extrapolate: 'clamp' }),
    photoY: scrollY.interpolate({ inputRange: [0, HERO_H], outputRange: [0, HERO_H * 0.3], extrapolate: 'clamp' }),
    textOpacity: Animated.multiply(entrance, scrollY.interpolate({ inputRange: [0, 90], outputRange: [1, 0], extrapolate: 'clamp' })),
    textY: Animated.add(entrance.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }), scrollY.interpolate({ inputRange: [0, 90], outputRange: [0, -16], extrapolate: 'clamp' })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [scrollY, entrance]);

  const glow = useRef(new Animated.Value(0.6)).current;
  useEffect(() => {
    if (!running) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 3400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0.6, duration: 3400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [running, glow]);

  return (
    <View style={st.heroWrap}>
      {prevUrl && <Image source={{ uri: prevUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" accessible={false} />}
      <Animated.Image source={{ uri: destination.photo.url }} style={[StyleSheet.absoluteFill, { opacity: cross, transform: [{ scale: photoScale }, { translateY: photoY }] }]} resizeMode="cover" accessibilityLabel={destination.photo.alt} />
      <Animated.View pointerEvents="none" style={[st.heroGlow, { opacity: glow }]} />
      <View style={st.heroShade} pointerEvents="none" />
      <Animated.View style={[st.heroText, { opacity: textOpacity, transform: [{ translateY: textY }] }]}>
        <Text style={st.heroEyebrowOnPhoto}>DISCOVER</Text>
        <Text style={st.heroTitleOnPhoto}>Walk the Land of Scripture</Text>
        <Text style={st.heroDestOnPhoto}>{destination.f.value}</Text>
      </Animated.View>
    </View>
  );
}

const CARD_W = 216;
const CARD_GAP = 16;
const SNAP = CARD_W + CARD_GAP;

/** One carousel card, its three scroll-linked interpolations memoized on `[scrollX, index, reduced]` -- the
 *  same fix as `DiscoverHero`'s, applied per-card here: left un-memoized, every one of these was rebuilt on
 *  every parent re-render the carousel's own scroll listener triggers, which was the source of the "Object is
 *  not a function" runtime error caught during this round's on-device verification. `React.memo` additionally
 *  skips re-rendering a card at all when none of its own props actually changed. */
const CarouselCard = React.memo(function CarouselCard({ f, photo, index, scrollX, reduced, onOpen }: { f: FacetValue; photo: { url: string; alt: string; credit: string }; index: number; scrollX: Animated.Value; reduced: boolean; onOpen: (value: string) => void }) {
  const { scale, rotateY, opacity } = useMemo(() => {
    const center = index * SNAP;
    const inputRange = [center - SNAP, center, center + SNAP];
    return reduced
      ? { scale: 1, rotateY: '0deg', opacity: 1 }
      : {
          scale: scrollX.interpolate({ inputRange, outputRange: [0.86, 1, 0.86], extrapolate: 'clamp' }),
          rotateY: scrollX.interpolate({ inputRange, outputRange: ['14deg', '0deg', '-14deg'], extrapolate: 'clamp' }),
          opacity: scrollX.interpolate({ inputRange, outputRange: [0.55, 1, 0.55], extrapolate: 'clamp' }),
        };
  }, [scrollX, index, reduced]);
  const onPress = useCallback(() => onOpen(f.value), [onOpen, f.value]);
  return (
    <Animated.View style={{ width: CARD_W, opacity, transform: [{ perspective: 800 }, { scale }, { rotateY }] }}>
      <Cover image={photo} title={f.value} eyebrow="Featured" meta={`${f.postIds.length} ${f.postIds.length === 1 ? 'story' : 'stories'}`} height={190}
        a11y={`${f.value}, featured destination, ${f.postIds.length} ${f.postIds.length === 1 ? 'story' : 'stories'}`}
        onPress={onPress} />
    </Animated.View>
  );
});

/**
 * A center-focused, gesture-responsive destination carousel (brief §1B): native momentum + snap provide the
 * settling ("spring-based settling" read as native deceleration + snap, rather than a bespoke spring-physics
 * scroll loop -- no new gesture/animation dependency, per the brief's own "avoid unnecessary dependencies").
 * Every card continuously scales, tilts (a perspective `rotateY`, the same technique as the Plus membership
 * card's gesture tilt) and dims as it leaves center, so the whole row reads as one continuous, depth-layered
 * motion rather than a row of independent static cards.
 */
function DestinationCarousel({ items, width, reduced, onCenterChange, onOpen }: { items: { f: FacetValue; photo: { url: string; alt: string; credit: string } }[]; width: number; reduced: boolean; onCenterChange: (i: number) => void; onOpen: (value: string) => void }) {
  const scrollX = useRef(new Animated.Value(0)).current;
  // Measured, not computed from the window width: this row sits inside a `Section`/padded ancestor whose own
  // horizontal insets are not all visible to this component, and a geometry mismatch between the computed and
  // actual rendered width was caught on-device as exactly this -- the carousel visually settled on one
  // destination while the Hero above it, reading the same numeric index, showed a different one, because the
  // assumed `inset` did not match where the ScrollView's snap points actually landed.
  const [measuredWidth, setMeasuredWidth] = useState(width);
  const inset = Math.max(0, (measuredWidth - CARD_W) / 2);
  const onCenterChangeRef = useRef(onCenterChange);
  onCenterChangeRef.current = onCenterChange;
  // Only reports a change (and so only re-renders the parent, which re-paints the Hero) when the rounded
  // index actually moves, rather than on every one of this scroll handler's many per-second callbacks while
  // dragging -- the brief's own "no unnecessary per-frame React updates" (§4), and the fix for a crash this
  // round caught on-device (see `DiscoverHero`'s comment) that excessive re-rendering during a drag triggered.
  const lastIndex = useRef(0);
  const onScroll = useRef(Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
    useNativeDriver: true,
    listener: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const i = Math.max(0, Math.min(items.length - 1, Math.round(e.nativeEvent.contentOffset.x / SNAP)));
      if (i !== lastIndex.current) { lastIndex.current = i; onCenterChangeRef.current(i); }
    },
  })).current;

  return (
    <View onLayout={(e) => setMeasuredWidth(e.nativeEvent.layout.width)}>
      <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} decelerationRate="fast" snapToInterval={SNAP} snapToAlignment="start" onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingHorizontal: inset, paddingBottom: space.xs, gap: CARD_GAP }}>
        {items.map(({ f, photo }, i) => (
          <CarouselCard key={f.value} f={f} photo={photo} index={i} scrollX={scrollX} reduced={reduced} onOpen={onOpen} />
        ))}
      </Animated.ScrollView>
      <View style={st.carouselDots} pointerEvents="none">
        {items.map((it, i) => {
          const center = i * SNAP;
          const inputRange = [center - SNAP, center, center + SNAP];
          const dScale = reduced ? 1 : scrollX.interpolate({ inputRange, outputRange: [1, 2.6, 1], extrapolate: 'clamp' });
          const dOpacity = reduced ? 0.5 : scrollX.interpolate({ inputRange, outputRange: [0.4, 1, 0.4], extrapolate: 'clamp' });
          return <Animated.View key={it.f.value} style={[st.carouselDot, { opacity: dOpacity, transform: [{ scaleX: dScale }] }]} />;
        })}
      </View>
    </View>
  );
}

/** Each exploration category's own small, distinctive decorative treatment (brief §1D), scoped to exactly the
 *  four categories that actually exist in Discover's own Explore grid (Biblical Journeys, For Your Heart, Time
 *  Capsule and Passport live in Daily Faith, a different tab, not here -- the brief's own "only use categories
 *  that actually exist within Discover" rules them out). Purely decorative, paused together whenever `running`
 *  is false (inactive screen, backgrounded app, or Reduce Motion). */
function ExploreTile({ icon, decor, title, body, bg, fg, fgDim, onPress, a11y, running }: { icon: React.ComponentProps<typeof Icon>['name']; decor: 'layers' | 'reveal' | 'spin' | 'rings'; title: string; body: string; bg: string; fg: string; fgDim: string; onPress: () => void; a11y: string; running: boolean }) {
  const spin = useRef(new Animated.Value(0)).current;
  const ring = useRef(new Animated.Value(0)).current;
  const reveal = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (decor === 'spin' && running) {
      const loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 9000, easing: Easing.linear, useNativeDriver: true }));
      loop.start();
      return () => loop.stop();
    }
  }, [decor, running, spin]);
  useEffect(() => {
    if (decor === 'rings' && running) {
      const loop = Animated.loop(Animated.timing(ring, { toValue: 1, duration: 2600, easing: Easing.out(Easing.cubic), useNativeDriver: true }));
      loop.start();
      return () => loop.stop();
    }
  }, [decor, running, ring]);
  const spinDeg = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const ringScale = ring.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1.6] });
  const ringOpacity = ring.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] });
  return (
    <PressableScale
      onPress={onPress}
      onPressIn={() => { if (decor === 'reveal') { reveal.setValue(0); Animated.timing(reveal, { toValue: 1, duration: 420, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(); } }}
      accessibilityRole="button" accessibilityLabel={a11y} style={[st.tile, { backgroundColor: bg }]}
    >
      <View style={st.tileIconWrap}>
        {decor === 'rings' && running && <Animated.View pointerEvents="none" style={[st.tileRing, { borderColor: fgDim, opacity: ringOpacity, transform: [{ scale: ringScale }] }]} />}
        {decor === 'layers' && <View pointerEvents="none" style={[st.tileLayer, { backgroundColor: fgDim, opacity: 0.18 }]} />}
        {decor === 'reveal' && <Animated.View pointerEvents="none" style={[st.tileReveal, { backgroundColor: fgDim, opacity: reveal.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.22, 0] }), transform: [{ scale: reveal.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.8] }) }] }]} />}
        <Animated.View style={decor === 'spin' ? { transform: [{ rotate: spinDeg }] } : undefined}>
          <Icon name={icon} size={22} color={fgDim} />
        </Animated.View>
      </View>
      <Text style={[st.tileTitle, { color: fg }]}>{title}</Text>
      <Text style={[st.tileBody, { color: fg, opacity: 0.8 }]} numberOfLines={3}>{body}</Text>
    </PressableScale>
  );
}

/** The Locations/Characters/Scripture/… facet row, with a gold indicator that glides to the selected facet
 *  instead of snapping -- the same shared primitive the Heritage/Scripture/Prayer sheet's tabs use. */
function FacetTabs({ kind, onKind }: { kind: FacetKind; onKind: (f: FacetKind) => void }) {
  const { indicatorX, indicatorW, ready, onLayoutFor } = useSlidingIndicator(kind, FACET_ORDER.length);
  return (
    // The horizontal ScrollView's own `style` height doesn't reliably establish the row's height in this
    // column layout; wrapping it in a plain `View` that does guarantees the tab row never collapses.
    <View style={st.facetScrollWrap}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.facetRow} accessibilityRole="tablist">
        {ready && <Animated.View pointerEvents="none" style={[st.facetIndicator, { width: indicatorW, transform: [{ translateX: indicatorX }] }]} />}
        {FACET_ORDER.map((f) => (
          <Pressable key={f} onPress={() => onKind(f)} onLayout={onLayoutFor(f)} style={st.facet} accessibilityRole="tab" accessibilityLabel={FACET_LABEL[f]} accessibilityState={{ selected: kind === f }} aria-selected={kind === f}>
            <Text style={[st.facetText, kind === f && st.facetTextOn]}>{FACET_LABEL[f]}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function PostRow({ post, onPress, watched, viewedOnly }: { post: Post; onPress: () => void; watched?: boolean; viewedOnly?: boolean }) {
  // "Watched" means the provider's own player confirmed real playback; "Viewed" means the post was opened
  // and on screen a while but playback was never confirmed (often a provider limitation, e.g. a blocked or
  // rate-limited embed) -- never shown as "Watched", so a failed post is never mistaken for a played one.
  const badge = watched ? 'Watched · ' : viewedOnly ? 'Viewed · ' : '';
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Open ${post.title} in Home`} style={({ pressed }) => [st.row, pressed && { opacity: 0.85 }]}>
      <View style={{ flex: 1 }}>
        <Eyebrow tone="dim">{badge}{FORMAT[post.media.format]} · {post.sourcePlatform}{post.biblicalLocation ? ` · ${post.biblicalLocation}` : ''}</Eyebrow>
        <Text style={st.rowTitle} numberOfLines={2}>{post.title}</Text>
      </View>
      <Icon name="next" size={18} color={colors.textDim} />
    </Pressable>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  heroEyebrow: { color: colors.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 2.2, textTransform: 'uppercase' },
  heroTitle: { color: colors.text, fontFamily: serif, fontSize: type.display, lineHeight: type.display + 6, fontWeight: '700', marginTop: space.xs },
  heroSubtitle: { color: colors.textDim, fontSize: type.body, lineHeight: 21, marginTop: space.xs, maxWidth: 480 },
  heroWrap: { height: HERO_H, borderRadius: radius.lg, overflow: 'hidden', marginHorizontal: -space.lg, marginTop: -space.lg },
  heroGlow: { position: 'absolute', top: '-20%', left: '-10%', width: '70%', height: '70%', borderRadius: 999, backgroundColor: 'rgba(255,230,180,0.25)' },
  heroShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '65%', backgroundColor: 'rgba(10,8,4,0.55)' },
  heroText: { position: 'absolute', left: space.lg, right: space.lg, bottom: space.lg },
  heroEyebrowOnPhoto: { color: colors.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 2.2, textTransform: 'uppercase' },
  heroTitleOnPhoto: { color: '#FFFFFF', fontFamily: serif, fontSize: type.title, fontWeight: '700', marginTop: space.xs },
  heroDestOnPhoto: { color: 'rgba(255,255,255,0.85)', fontSize: type.body, marginTop: 2 },
  carouselDots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: space.sm, marginTop: space.sm, height: 6 },
  carouselDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold },
  sectionLabel: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '700', marginBottom: space.sm },
  exploreGrid: { flexDirection: 'row', flexWrap: 'wrap', margin: -space.xs },
  tileIconWrap: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  tileRing: { position: 'absolute', width: 36, height: 36, borderRadius: radius.lg, borderWidth: 1.5 },
  tileLayer: { position: 'absolute', width: 26, height: 26, borderRadius: 6, transform: [{ translateX: 5 }, { translateY: -4 }] },
  tileReveal: { position: 'absolute', width: 20, height: 20, borderRadius: 10 },
  tile: { borderRadius: radius.lg, minHeight: 132, padding: space.lg, justifyContent: 'space-between' },
  tileTitle: { fontWeight: '700', fontSize: type.body, marginTop: space.md },
  tileBody: { fontSize: type.caption, marginTop: 2, lineHeight: 16 },
  storyCta: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.gold, borderRadius: radius.pill, minHeight: 48, paddingHorizontal: space.lg, marginVertical: space.sm },
  storyCtaText: { flex: 1, color: colors.onGold, fontWeight: '700', fontSize: type.body },
  searchWrap: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.surfaceHi, borderRadius: radius.pill, paddingHorizontal: space.lg, marginTop: space.lg, marginBottom: space.md },
  search: { flex: 1, color: colors.text, paddingVertical: space.md, fontSize: type.bodyLg, minHeight: 48, outlineStyle: 'none' } as object,
  facetScrollWrap: { height: 44, marginTop: space.lg },
  facetRow: { gap: space.lg, paddingVertical: space.xs, paddingRight: space.lg },
  facet: { minHeight: 44, justifyContent: 'center' },
  facetIndicator: { position: 'absolute', left: 0, bottom: 0, height: 2, backgroundColor: colors.gold },
  facetText: { color: colors.textDim, fontSize: type.bodyLg, fontWeight: '600' },
  facetTextOn: { color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -space.xs },
  story: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.xl, height: '100%' },
  storyTitle: { color: colors.text, fontFamily: serif, fontSize: type.title, lineHeight: 28, marginTop: space.xs },
  storyText: { color: colors.textDim, fontFamily: serif, fontSize: type.body, lineHeight: 22, marginTop: space.sm },
  moreRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginTop: space.md },
  more: { color: colors.gold, fontSize: type.small, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.lg, marginBottom: space.sm },
  rowTitle: { color: colors.text, fontFamily: serif, fontSize: type.bodyLg, fontWeight: '600', marginTop: space.xs },
}));
