import { useBackHandler } from '../state/back';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Post } from '../types';
import { getStores } from '../db/open';
import { POSTS } from '../data/posts';
import { buildFacets, postsFor, searchCatalog, FACET_LABEL, FACET_ORDER, type FacetKind } from '../discover';
import { Card, Empty, Pill, ScreenTitle, Section, k } from '../ui/kit';
import { colors, lazyStyles, serif, radius, space, type } from '../theme';
import { InfoSheet, type SheetKind } from '../feed/Sheets';
import { ScriptureExplorer } from '../scripture/Explorer';
import { formatRef, parseRef, type Passage } from '../scripture/ref';
import { NoteSheet } from '../notes/NoteSheet';
import type { Repository } from '../db/repository';
import { withoutHeld } from '../catalog/holds';
import { useCommunity } from '../community/context';

const FORMAT = { video: 'Video', short: 'Short', reel: 'Reel', photo: 'Photo', carousel: 'Slideshow' } as const;

export function DiscoverScreen({ onOpenPost, initial, onInitialConsumed, active = true }: { onOpenPost: (postId: string) => void; initial?: { reference: string; nonce: number } | null; onInitialConsumed?: () => void; active?: boolean }) {
  const [passage, setPassage] = useState<Passage | null>(() => (initial ? parseRef(initial.reference) : null));
  const [noteFor, setNoteFor] = useState<{ reference: string; post?: Post | null } | null>(null);
  const { community } = useCommunity();
  const [repo, setRepo] = useState<Repository | null>(null);
  useEffect(() => { getStores().then((s) => setRepo(s.repo)).catch(() => {}); }, []);
  // Audit PR-02: the request is applied once and then cleared, so it can never replay over the person's own searching.
  useEffect(() => { if (initial) { const p = parseRef(initial.reference); if (p) setPassage(p); onInitialConsumed?.(); } }, [initial?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps
  useBackHandler(active && !!passage, () => setPassage(null));
  const [posts, setPosts] = useState<Post[]>(POSTS);
  const [kind, setKind] = useState<FacetKind>('location');
  const [value, setValue] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [sheet, setSheet] = useState<{ post: Post; kind: SheetKind } | null>(null);
  useEffect(() => { getStores().then((s) => s.repo.loadPosts()).then((ps) => withoutHeld(ps, community)).then(setPosts).catch(() => {}); }, [community]);
  const facets = useMemo(() => buildFacets(posts), [posts]);
  const search = useMemo(() => searchCatalog(posts, q), [posts, q]);
  const shown = value ? postsFor(posts, kind, value) : null;
  const asPassage = useMemo(() => (q.trim().length >= 2 ? parseRef(q) : null), [q]);
  const stories = useMemo(() => [...new Map(posts.map((p) => [p.pack.id, p])).values()], [posts]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: space.xxl }} keyboardShouldPersistTaps="handled">
        <ScreenTitle title="Discover" subtitle="Explore the Bible by place, person, Scripture and theme" />
        <TextInput value={q} onChangeText={(t) => { setQ(t); setValue(null); }} placeholder="Search places, people, Scripture, topics…" placeholderTextColor={colors.textFaint} style={st.search} accessibilityLabel="Search Discover" autoCorrect={false} />

        {passage ? (
          <ScriptureExplorer passage={passage} posts={posts} onOpenPost={onOpenPost} onPassage={setPassage} onNote={(p) => setNoteFor({ reference: formatRef(p) })} onBack={() => setPassage(null)} />
        ) : q.trim().length >= 2 ? (
          <Section title={`Results for “${q.trim()}”`}>
            {asPassage && <Pill icon="scripture" label={`Experience ${formatRef(asPassage)}`} on onPress={() => { setPassage(asPassage); setQ(''); }} />}
            {search.facets.slice(0, 12).map((f) => (
              <Pill key={f.kind + f.value} label={`${f.value} · ${FACET_LABEL[f.kind]}`} onPress={() => { setKind(f.kind); setQ(''); const bp = f.kind === 'scripture' ? parseRef(f.value) : null; if (bp) setPassage(bp); else setValue(f.value); }} />
            ))}
            {search.posts.map((p) => <PostRow key={p.id} post={p} onPress={() => onOpenPost(p.id)} />)}
            {!search.facets.length && !search.posts.length && <Empty text="Nothing matched. Try a place like “Galilee”, a person like “Peter”, or a topic like “Peace”." />}
          </Section>
        ) : (
          <>
            <View style={st.facetRow}>
              {FACET_ORDER.map((f) => <Pill key={f} label={FACET_LABEL[f]} on={kind === f} onPress={() => { setKind(f); setValue(null); }} />)}
            </View>
            {shown ? (
              <Section title={`${FACET_LABEL[kind]} › ${value}`}>
                <Pill label="← All " onPress={() => setValue(null)} a11y="Back to all values" />
                {shown.map((p) => <PostRow key={p.id} post={p} onPress={() => onOpenPost(p.id)} />)}
              </Section>
            ) : (
              <Section title={FACET_LABEL[kind]}>
                <View style={st.wrap}>
                  {facets[kind].map((f) => <Pill key={f.value} label={`${f.value} (${f.postIds.length})`} onPress={() => { const bp = kind === 'scripture' ? parseRef(f.value) : null; if (bp) setPassage(bp); else setValue(f.value); }} />)}
                </View>
                {!facets[kind].length && <Empty text="Nothing here yet." />}
              </Section>
            )}
            <Section title="Stories">
              {stories.map((p) => (
                <Pressable key={p.pack.id} onPress={() => setSheet({ post: p, kind: 'heritage' })} accessibilityRole="button" accessibilityLabel={`Read the story of ${p.pack.name}`}>
                  <Card>
                    <Text style={st.cat}>{p.pack.category.toUpperCase()}</Text>
                    <Text style={st.storyTitle}>{p.pack.name}</Text>
                    <Text style={st.storyText} numberOfLines={3}>{p.pack.story[0]}</Text>
                    <Text style={st.more}>Read the story, Scripture and prayer ›</Text>
                  </Card>
                </Pressable>
              ))}
            </Section>
          </>
        )}
      </ScrollView>
      <NoteSheet post={null} passage={noteFor} repo={repo} onClose={() => setNoteFor(null)} onChanged={() => {}} />
      <InfoSheet allPosts={posts} onOpenPost={onOpenPost} onPassageNote={(reference, post) => { setSheet(null); setNoteFor({ reference, post }); }} post={sheet?.post ?? null} kind={sheet?.kind ?? 'heritage'} onClose={() => setSheet(null)} onKind={(kd) => setSheet((s) => (s ? { ...s, kind: kd } : s))} onNote={() => { const id = sheet?.post.id; setSheet(null); if (id) onOpenPost(id); }} />
    </View>
  );
}

function PostRow({ post, onPress }: { post: Post; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Open ${post.title} in Home`}>
      <Card style={{ paddingVertical: space.md }}>
        <Text style={k.subtitle}>{FORMAT[post.media.format]} · {post.sourcePlatform}{post.biblicalLocation ? ` · ${post.biblicalLocation}` : ''}</Text>
        <Text style={st.rowTitle} numberOfLines={2}>{post.title}</Text>
      </Card>
    </Pressable>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  search: { backgroundColor: colors.surfaceHi, color: colors.text, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.md, fontSize: type.bodyLg, marginBottom: space.md },
  facetRow: { flexDirection: 'row', flexWrap: 'wrap' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  cat: { color: colors.dawn, fontSize: type.caption, fontWeight: '800', letterSpacing: 1.4 },
  storyTitle: { color: colors.text, fontFamily: serif, fontSize: type.title, marginTop: space.xs },
  storyText: { color: colors.textDim, fontSize: type.body, lineHeight: 21, marginTop: space.xs },
  more: { color: colors.gold, fontSize: type.small, marginTop: space.sm, fontWeight: '700' },
  rowTitle: { color: colors.text, fontSize: type.bodyLg, fontWeight: '700', marginTop: 3 },
}));
