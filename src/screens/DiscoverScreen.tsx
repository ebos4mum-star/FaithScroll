import { useBackHandler } from '../state/back';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import type { Post } from '../types';
import { getStores } from '../db/open';
import { POSTS } from '../data/posts';
import { buildFacets, postsFor, searchCatalog, FACET_LABEL, FACET_ORDER, type FacetKind } from '../discover';
import { usableCoverImage } from '../content/coverImage';
import { BottomSheet, Button, Card, Cover, Eyebrow, Pill, ScreenTitle, Section, StateCard, k } from '../ui/kit';
import { Icon } from '../ui/Icon';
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

  if (footprints) {
    return <FootprintsHome onBack={() => setFootprints(false)} onOpenScripture={(ref) => { setFootprints(false); const p = parseRef(ref); if (p) setPassage(p); }} />;
  }
  if (lifeTimes) {
    return <LifeHome onBack={() => setLifeTimes(false)} onOpenScripture={(ref) => { setLifeTimes(false); const p = parseRef(ref); if (p) setPassage(p); }} />;
  }
  if (heritageWorld) {
    return <HeritageHome onBack={() => setHeritageWorld(false)} onOpenScripture={(ref) => { setHeritageWorld(false); const p = parseRef(ref); if (p) setPassage(p); }} />;
  }
  if (geoMap) {
    return <GeoMapScreen onBack={() => setGeoMap(false)} onOpenScripture={(ref) => { setGeoMap(false); const p = parseRef(ref); if (p) setPassage(p); }} />;
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: space.xxl }} keyboardShouldPersistTaps="handled" onScroll={navScroll.onScroll} onScrollEndDrag={navScroll.onScrollEndDrag} onMomentumScrollEnd={navScroll.onMomentumScrollEnd} scrollEventThrottle={navScroll.scrollEventThrottle}>
        <ScreenTitle title="Discover" subtitle="Explore the Bible by place, person, Scripture and theme" />
        <View style={st.searchWrap}>
          <Icon name="search" size={18} color={colors.textDim} />
          <TextInput value={q} onChangeText={(t) => { setQ(t); setValue(null); }} placeholder="Search places, people, Scripture, topics…" placeholderTextColor={colors.textFaint} style={st.search} accessibilityLabel="Search Discover" autoCorrect={false} />
        </View>

        {!passage && !q.trim() && (
          <Pressable onPress={() => setFootprints(true)} accessibilityRole="button" accessibilityLabel="Open Footprints of History: authentic photographs, artifacts, manuscripts and maps" style={st.footprintsCta}>
            <Icon name="history" size={20} color={colors.onGold} />
            <View style={{ flex: 1 }}>
              <Text style={st.footprintsCtaTitle}>Footprints of History</Text>
              <Text style={st.footprintsCtaBody}>Authentic photographs, artifacts, manuscripts and maps</Text>
            </View>
            <Icon name="next" size={18} color={colors.onGold} />
          </Pressable>
        )}

        {!passage && !q.trim() && (
          <Pressable onPress={() => setLifeTimes(true)} accessibilityRole="button" accessibilityLabel="Open Life in Bible Times: what everyday life looked like" style={st.lifeCta}>
            <Icon name="scripture" size={20} color={colors.gold} />
            <View style={{ flex: 1 }}>
              <Text style={st.lifeCtaTitle}>Life in Bible Times</Text>
              <Text style={st.lifeCtaBody}>Marriage, food, work, worship and 16 more everyday topics</Text>
            </View>
            <Icon name="next" size={18} color={colors.gold} />
          </Pressable>
        )}

        {!passage && !q.trim() && (
          <Pressable onPress={() => setHeritageWorld(true)} accessibilityRole="button" accessibilityLabel="Open Christianity Around the World" style={st.heritageCta}>
            <Icon name="globe" size={20} color={colors.gold} />
            <View style={{ flex: 1 }}>
              <Text style={st.heritageCtaTitle}>Christianity Around the World</Text>
              <Text style={st.heritageCtaBody}>How the church spread across Africa, Asia, Europe and the Americas</Text>
            </View>
            <Icon name="next" size={18} color={colors.gold} />
          </Pressable>
        )}

        {!passage && !q.trim() && (
          <Pressable onPress={() => setGeoMap(true)} accessibilityRole="button" accessibilityLabel="Open Interactive Bible Geography: a map of real biblical places" style={st.geoCta}>
            <Icon name="pin" size={20} color={colors.gold} />
            <View style={{ flex: 1 }}>
              <Text style={st.geoCtaTitle}>Interactive Bible Geography</Text>
              <Text style={st.geoCtaBody}>A map of real places, confirmed, traditional and disputed alike</Text>
            </View>
            <Icon name="next" size={18} color={colors.gold} />
          </Pressable>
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
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.facetRow} accessibilityRole="tablist">
              {FACET_ORDER.map((f) => (
                <Pressable key={f} onPress={() => { setKind(f); setValue(null); }} style={[st.facet, kind === f && st.facetOn]} accessibilityRole="tab" accessibilityLabel={FACET_LABEL[f]} accessibilityState={{ selected: kind === f }} aria-selected={kind === f}>
                  <Text style={[st.facetText, kind === f && st.facetTextOn]}>{FACET_LABEL[f]}</Text>
                </Pressable>
              ))}
            </ScrollView>
            {shown ? (
              <Section title={`${FACET_LABEL[kind]} › ${value}`}>
                <Pill label="← All " onPress={() => setValue(null)} a11y="Back to all values" />
                {[...new Map(shown.map((p) => [p.pack.id, p])).values()].slice(0, 3).map((p) => (
                  <Pressable key={p.pack.id} onPress={() => setSheet({ post: p, kind: 'heritage' })} accessibilityRole="button" accessibilityLabel={`Read the story of ${p.pack.name}`} style={st.storyCta}>
                    <Icon name="heritage" size={18} color={colors.onGold} />
                    <Text style={st.storyCtaText}>Read the story of {p.pack.name}</Text>
                    <Icon name="next" size={14} color={colors.onGold} />
                  </Pressable>
                ))}
                {shown.map((p) => <PostRow key={p.id} post={p} watched={watchedIds.has(p.id)} viewedOnly={viewedOnlyIds.has(p.id)} onPress={() => onOpenPost(p.id)} />)}
              </Section>
            ) : (
              <>
              <Section title={`Collections · ${FACET_LABEL[kind]}`}>
                <View style={st.grid}>
                  {facets[kind].map((f) => (
                    <View key={f.value} style={{ width: `${100 / cols}%`, padding: space.xs }}>
                      <Cover image={usableCoverImage(posts.find((x) => f.postIds.includes(x.id) && usableCoverImage(x.pack))?.pack)} title={f.value} eyebrow={kind === 'location' ? posts.find((x) => f.postIds.includes(x.id))?.pack.region : undefined} meta={`${f.postIds.length} ${f.postIds.length === 1 ? 'story' : 'stories'}`} height={cols >= 3 ? 150 : 136}
                        a11y={`${f.value}, ${f.postIds.length} ${f.postIds.length === 1 ? 'story' : 'stories'}`}
                        onPress={() => { const bp = kind === 'scripture' ? parseRef(f.value) : null; if (bp) setPassage(bp); else setValue(f.value); }} />
                    </View>
                  ))}
                </View>
                {!facets[kind].length && kind !== 'scripture' && <StateCard icon="discover" title="Nothing here yet" text="New stories arrive with catalog updates." />}
              </Section>
              {kind === 'scripture' && <BibleBooks onPick={(book) => setPassage({ book })} />}
              </>
            )}
            <Section title="Stories to explore">
              <View style={st.grid}>
                {stories.map((p, i) => (
                  <View key={p.pack.id} style={{ width: i === 0 || cols === 2 ? '100%' : `${100 / cols}%`, padding: space.xs }}>
                    <Pressable onPress={() => setSheet({ post: p, kind: 'heritage' })} accessibilityRole="button" accessibilityLabel={`Read the story of ${p.pack.name}`} style={({ pressed }) => [st.story, pressed && { opacity: 0.85 }]}>
                      <Eyebrow>{p.pack.category}</Eyebrow>
                      <Text style={st.storyTitle}>{p.pack.name}</Text>
                      <Text style={st.storyText} numberOfLines={3}>{p.pack.story[0]}</Text>
                      <View style={st.moreRow}><Text style={st.more}>Read the story, Scripture and prayer</Text><Icon name="next" size={14} color={colors.gold} /></View>
                    </Pressable>
                  </View>
                ))}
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
  storyCta: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.gold, borderRadius: radius.pill, minHeight: 48, paddingHorizontal: space.lg, marginVertical: space.sm },
  footprintsCta: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.gold, borderRadius: radius.lg, minHeight: 64, paddingHorizontal: space.lg, paddingVertical: space.md, marginBottom: space.lg },
  footprintsCtaTitle: { color: colors.onGold, fontWeight: '700', fontSize: type.body },
  footprintsCtaBody: { color: colors.onGold, fontSize: type.caption, marginTop: 2, opacity: 0.85 },
  lifeCta: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.surfaceHi, borderRadius: radius.lg, minHeight: 64, paddingHorizontal: space.lg, paddingVertical: space.md, marginBottom: space.lg },
  lifeCtaTitle: { color: colors.text, fontWeight: '700', fontSize: type.body },
  lifeCtaBody: { color: colors.textDim, fontSize: type.caption, marginTop: 2 },
  heritageCta: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.surfaceHi, borderRadius: radius.lg, minHeight: 64, paddingHorizontal: space.lg, paddingVertical: space.md, marginBottom: space.lg },
  heritageCtaTitle: { color: colors.text, fontWeight: '700', fontSize: type.body },
  heritageCtaBody: { color: colors.textDim, fontSize: type.caption, marginTop: 2 },
  geoCta: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.surfaceHi, borderRadius: radius.lg, minHeight: 64, paddingHorizontal: space.lg, paddingVertical: space.md, marginBottom: space.lg },
  geoCtaTitle: { color: colors.text, fontWeight: '700', fontSize: type.body },
  geoCtaBody: { color: colors.textDim, fontSize: type.caption, marginTop: 2 },
  storyCtaText: { flex: 1, color: colors.onGold, fontWeight: '700', fontSize: type.body },
  searchWrap: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.surfaceHi, borderRadius: radius.pill, paddingHorizontal: space.lg, marginBottom: space.md },
  search: { flex: 1, color: colors.text, paddingVertical: space.md, fontSize: type.bodyLg, minHeight: 48, outlineStyle: 'none' } as object,
  facetRow: { gap: space.lg, paddingVertical: space.xs, paddingRight: space.lg },
  facet: { minHeight: 44, justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  facetOn: { borderBottomColor: colors.gold },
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
