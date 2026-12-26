import { useBackHandler } from '../state/back';
import React, { useEffect, useMemo, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import type { Post } from '../types';
import { getStores } from '../db/open';
import { POSTS } from '../data/posts';
import { buildFacets, destinationPhoto, postsFor, searchCatalog, FACET_LABEL, FACET_ORDER, type FacetKind } from '../discover';
import { usableCoverImage } from '../content/coverImage';
import { BottomSheet, Button, Cover, Eyebrow, Pill, Section, StateCard } from '../ui/kit';
import { AssetImage, AttributionLine } from '../footprints/AssetImage';
import { Icon } from '../ui/Icon';
import { FadeIn, PressableScale, useSlidingIndicator } from '../ui/motion';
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
import type { HistoricalAsset } from '../types';
import { LifeHome } from '../life/LifeHome';
import { HeritageHome } from '../heritage/HeritageHome';
import { GeoMapScreen } from '../geo/GeoMapScreen';

const FORMAT = { video: 'Video', short: 'Short', reel: 'Reel', photo: 'Photo', carousel: 'Slideshow' } as const;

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
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: space.xxl }} keyboardShouldPersistTaps="handled" onScroll={navScroll.onScroll} onScrollEndDrag={navScroll.onScrollEndDrag} onMomentumScrollEnd={navScroll.onMomentumScrollEnd} scrollEventThrottle={navScroll.scrollEventThrottle}>
        <FadeIn k="discover-hero">
          <Text style={st.heroEyebrow}>DISCOVER</Text>
          <Text style={st.heroTitle}>Walk the Land of Scripture</Text>
          <Text style={st.heroSubtitle}>Real places, real history, real faith — explored one story at a time.</Text>
        </FadeIn>
        <View style={st.searchWrap}>
          <Icon name="search" size={18} color={colors.textDim} />
          <TextInput value={q} onChangeText={(t) => { setQ(t); setValue(null); }} placeholder="Search places, people, Scripture, topics…" placeholderTextColor={colors.textFaint} style={st.search} accessibilityLabel="Search Discover" autoCorrect={false} />
        </View>

        {!passage && !q.trim() && featured.length > 0 && (
          <View style={{ marginTop: space.lg }}>
            <Text style={st.sectionLabel}>Featured Destinations</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.md, paddingRight: space.lg, paddingBottom: space.xs }}>
              {featured.map(({ f, photo }, i) => (
                <FadeIn key={f.value} k={f.value} delay={i * 70} style={{ width: 216 }}>
                  <Cover image={photo} title={f.value} eyebrow="Featured" meta={`${f.postIds.length} ${f.postIds.length === 1 ? 'story' : 'stories'}`} height={190}
                    a11y={`${f.value}, featured destination, ${f.postIds.length} ${f.postIds.length === 1 ? 'story' : 'stories'}`}
                    onPress={() => { setKind('location'); setValue(f.value); }} />
                </FadeIn>
              ))}
            </ScrollView>
          </View>
        )}

        {!passage && !q.trim() && (
          <View style={{ marginTop: space.lg }}>
            <Text style={st.sectionLabel}>Explore</Text>
            <View style={st.exploreGrid}>
              {[
                { key: 'footprints', icon: 'history' as const, title: 'Footprints of History', body: 'Authentic photographs, artifacts, manuscripts and maps', bg: colors.gold, fg: colors.onGold, fgDim: colors.onGold, onPress: () => setFootprints(true), a11y: 'Open Footprints of History: authentic photographs, artifacts, manuscripts and maps' },
                { key: 'life', icon: 'scripture' as const, title: 'Life in Bible Times', body: 'Marriage, food, work, worship and 16 more everyday topics', bg: colors.oliveSoft, fg: colors.text, fgDim: colors.olive, onPress: () => setLifeTimes(true), a11y: 'Open Life in Bible Times: what everyday life looked like' },
                { key: 'heritage', icon: 'globe' as const, title: 'Christianity Around the World', body: 'How the church spread across Africa, Asia, Europe and the Americas', bg: colors.bannerBg, fg: colors.text, fgDim: colors.dawn, onPress: () => setHeritageWorld(true), a11y: 'Open Christianity Around the World' },
                { key: 'geo', icon: 'pin' as const, title: 'Interactive Bible Geography', body: 'A map of real places, confirmed, traditional and disputed alike', bg: colors.surfaceHi, fg: colors.text, fgDim: colors.gold, onPress: () => setGeoMap(true), a11y: 'Open Interactive Bible Geography: a map of real biblical places' },
              ].map((t, i) => (
                <FadeIn key={t.key} delay={i * 50} style={{ width: '50%', padding: space.xs }}>
                  <PressableScale onPress={t.onPress} accessibilityRole="button" accessibilityLabel={t.a11y} style={[st.tile, { backgroundColor: t.bg }]}>
                    <Icon name={t.icon} size={22} color={t.fgDim} />
                    <Text style={[st.tileTitle, { color: t.fg }]}>{t.title}</Text>
                    <Text style={[st.tileBody, { color: t.fg, opacity: 0.8 }]} numberOfLines={3}>{t.body}</Text>
                  </PressableScale>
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
            ) : (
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
      </ScrollView>
      <NoteSheet post={null} passage={noteFor} repo={repo} onClose={() => setNoteFor(null)} onChanged={() => {}} />
      <InfoSheet allPosts={posts} onOpenPost={onOpenPost} onPassageNote={(reference, post) => { setSheet(null); setNoteFor({ reference, post }); }} post={sheet?.post ?? null} kind={sheet?.kind ?? 'heritage'} onClose={() => setSheet(null)} onKind={(kd) => setSheet((s) => (s ? { ...s, kind: kd } : s))} onNote={() => { const id = sheet?.post.id; setSheet(null); if (id) onOpenPost(id); }} onOpenJourney={onOpenJourney} onOpenHistoricalAsset={(a) => setOpenAsset(a)} />
      <BottomSheet visible={!!openAsset} onClose={() => setOpenAsset(null)} title={openAsset?.title ?? ''} tall>
        {openAsset && <AssetDetail asset={openAsset} onOpenScripture={(ref) => { setOpenAsset(null); setSheet(null); const p = parseRef(ref); if (p) setPassage(p); }} />}
      </BottomSheet>
    </View>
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
  sectionLabel: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '700', marginBottom: space.sm },
  exploreGrid: { flexDirection: 'row', flexWrap: 'wrap', margin: -space.xs },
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
