import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { capsuleClearance } from '../ui/FloatingTabBar';
import { BOOKS, bookIndex, findBook } from './books';
import { getChapter, WEB_ATTRIBUTION, type ChapterText } from './bible';
import { parseRef, type Passage } from './ref';
import { useBackHandler } from '../state/back';
import { searchBible, type Hit } from './search';
import { copyVerses, shareVerses } from './verseShare';
import { DEFAULT_READING, FONT_SIZES, HUES, loadReaderState, notedVerses, quoteVerses, saveBookmarks, saveHighlights, saveLastRead, saveReadingPrefs, selectionLabel, verseRef, type Hue, type ReaderState } from './readerState';
import { getStores } from '../db/open';
import type { Repository } from '../db/repository';
import type { Post } from '../types';
import { NoteSheet } from '../notes/NoteSheet';
import { loadPrefs, savePrefs, type Appearance } from '../state/prefs';
import { Icon } from '../ui/Icon';
import { Button, Eyebrow, Pill, Section, Skeleton } from '../ui/kit';
import { FadeIn, PressableScale } from '../ui/motion';
import { colors, lazyStyles, radius, serif, space, type } from '../theme';
import { placesForChapter } from './placesIndex';
import { LocationPreview } from './LocationPreview';
import { journeysForEvent } from '../pilgrimage/journeys';
import { useCollapsibleNavScroll } from '../nav/scrollNav';
import { ScriptureScroll } from './ScriptureScroll';
import { BibleHero, LibraryFrame, StorybookBanner } from './world/BibleWorld';

const HUE_BG: Record<Hue, string> = { gold: 'rgba(199,166,94,0.38)', olive: 'rgba(120,140,80,0.38)', rose: 'rgba(201,120,120,0.34)', sky: 'rgba(100,150,200,0.34)' };
const HUE_DOT: Record<Hue, string> = { gold: '#C7A65E', olive: '#7C8F4E', rose: '#C97878', sky: '#6496C8' };

type View_ = { k: 'home' } | { k: 'book'; book: string } | { k: 'chapter'; book: string; chapter: number; focus?: number[] };

/**
 * The Bible: search all 66 books, read any chapter, highlight and bookmark verses, attach private notes to verses, copy and share, adjust the text,
 * and pick up where you stopped. All of it is on the device and works offline; personal marks live in the existing preferences and notes.
 */
export function BibleScreen({ request, onRequestConsumed, active = true, onPrefsChanged, onDepth, posts = [], onOpenPost, onOpenJourney }: { /** Tells the Bible tab whether a book or chapter is open, so it can hide its own header while reading */ onDepth?: (deep: boolean) => void; request?: { reference?: string; nonce: number } | null; onRequestConsumed?: () => void; active?: boolean; onPrefsChanged?: () => void; /** The catalog, for the "see the real place" cards. Empty = no cards are ever shown (never a placeholder). */ posts?: Post[]; onOpenPost?: (id: string) => void; /** §13: opens Walk Through the Bible on the specific event a "see the real place" location belongs to. */ onOpenJourney?: (journeyId: string, eventId?: string) => void }) {
  const [repo, setRepo] = useState<Repository | null>(null);
  const [st, setSt] = useState<ReaderState>({ highlights: {}, bookmarks: [], last: null, prefs: DEFAULT_READING });
  const [view, setView] = useState<View_>({ k: 'home' });
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { onDepth?.(view.k !== 'home'); }, [view.k]); // eslint-disable-line react-hooks/exhaustive-deps
  useBackHandler(active && view.k !== 'home', () => setView((v) => (v.k === 'chapter' ? { k: 'book', book: v.book } : { k: 'home' })));
  useEffect(() => { getStores().then(async (s) => { setRepo(s.repo); setSt(await loadReaderState(s.repo)); setLoaded(true); }).catch(() => setLoaded(true)); }, []);

  const open = useCallback((p: Passage | null) => {
    if (!p) return;
    if (p.chapter === undefined) return setView({ k: 'book', book: p.book });
    const focus = p.verse !== undefined ? Array.from({ length: Math.min(60, (p.endChapter ? 999 : (p.endVerse ?? p.verse)) - p.verse + 1) }, (_, i) => p.verse! + i) : undefined;
    setView({ k: 'chapter', book: p.book, chapter: p.chapter, focus });
  }, []);
  useEffect(() => { if (request) { open(request.reference ? parseRef(request.reference) : st.last ? { book: st.last.book, chapter: st.last.chapter } : null); onRequestConsumed?.(); } }, [request?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  const patch = (next: Partial<ReaderState>) => setSt((s) => ({ ...s, ...next }));
  if (view.k === 'chapter') return <ChapterView key={`${view.book}${view.chapter}`} {...view} repo={repo} st={st} patch={patch} onGo={open} onHome={() => setView({ k: 'home' })} onPrefsChanged={onPrefsChanged} active={active} posts={posts} onOpenPost={onOpenPost} onOpenJourney={onOpenJourney} />;
  if (view.k === 'book') return <BookView book={view.book} onPick={(c) => open({ book: view.book, chapter: c })} onBack={() => setView({ k: 'home' })} />;
  return <HomeView st={st} loaded={loaded} onOpen={open} />;
}

function HomeView({ st, loaded, onOpen }: { st: ReaderState; loaded: boolean; onOpen: (p: Passage) => void }) {
  // The fixed `space.xxl` bottom padding this screen used before left its last rows (the final New Testament
  // book pills, the offline note) genuinely behind the floating tab bar capsule on most devices -- not merely
  // close to it, since the capsule's own real footprint (`capsuleClearance`) is taller than that fixed value.
  const insets = useContext(SafeAreaInsetsContext);
  const bottomClearance = capsuleClearance(insets?.bottom ?? 0, space.lg);
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [prog, setProg] = useState<[number, number] | null>(null);
  const run = useRef(0);
  const asRef = useMemo(() => (q.trim().length >= 3 ? parseRef(q) : null), [q]);
  useEffect(() => {
    const id = ++run.current;
    if (q.trim().length < 2 || asRef) { setHits(null); setProg(null); return; }
    const t = setTimeout(() => { void searchBible(q, { cancelled: () => id !== run.current, onProgress: (d, n, h) => { if (id === run.current) { setProg(d >= n ? null : [d, n]); setHits([...h]); } } }).then((h) => { if (id === run.current) { setHits(h); setProg(null); } }); }, 350);
    return () => clearTimeout(t);
  }, [q, asRef]);
  const groups: [string, typeof BOOKS][] = [['Old Testament', BOOKS.slice(0, 39)], ['New Testament', BOOKS.slice(39)]];
  const searching = q.trim().length >= 2;
  return (
    <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: bottomClearance }} keyboardShouldPersistTaps="handled">
      <BibleHero pose={st.last ? 'curious' : 'greet'} />
      <View style={s.searchWrap}>
        <Icon name="search" size={18} color={colors.textDim} />
        <TextInput value={q} onChangeText={setQ} placeholder="Search the Bible, or type John 3:16" placeholderTextColor={colors.textFaint} style={s.search} accessibilityLabel="Search the Bible" autoCorrect={false} returnKeyType="search" />
      </View>
      {asRef && <Pill icon="scripture" label={`Open ${asRef.chapter === undefined ? asRef.book : `${asRef.book} ${asRef.chapter}${asRef.verse ? ':' + asRef.verse : ''}`}`} on onPress={() => onOpen(asRef)} />}
      {searching && !asRef && (
        <Section title={hits ? `${hits.length >= 100 ? '100+' : hits.length} ${hits.length === 1 ? 'verse' : 'verses'}` : 'Searching…'}>
          {prog && <Text style={s.fine}>Searching book {prog[0]} of {prog[1]}…</Text>}
          {hits?.map((h, i) => (
            <PressableScale key={i} onPress={() => onOpen({ book: h.book, chapter: h.chapter, verse: h.verse })} accessibilityRole="button" accessibilityLabel={`Open ${h.book} ${h.chapter}:${h.verse}`} style={s.hit} haptic={null}>
              <Text style={s.hitRef}>{h.book} {h.chapter}:{h.verse}</Text>
              <Text style={s.hitText} numberOfLines={3}>{h.text}</Text>
            </PressableScale>
          ))}
          {hits && !hits.length && !prog && <Text style={s.fine}>No verse contains all of those words. Try fewer or different words.</Text>}
        </Section>
      )}
      {!searching && (
        <>
          {st.last ? (
            <FadeIn style={{ marginTop: space.md }}>
              <LibraryFrame color={colors.gold} style={s.continueCard}>
                <Icon name="scripture" size={20} color={colors.gold} />
                <Eyebrow>Continue reading</Eyebrow>
                <Text style={s.cardT}>{st.last.book} {st.last.chapter}</Text>
                <Button label="Continue" onPress={() => onOpen({ book: st.last!.book, chapter: st.last!.chapter })} />
              </LibraryFrame>
            </FadeIn>
          ) : loaded ? (
            <FadeIn style={{ marginTop: space.md }}>
              <LibraryFrame color={colors.gold} style={s.continueCard}>
                <Icon name="scripture" size={20} color={colors.gold} />
                <Eyebrow>Start here</Eyebrow>
                <Text style={s.cardT}>The Gospel of John</Text>
                <Button label="Read John 1" onPress={() => onOpen({ book: 'John', chapter: 1 })} />
              </LibraryFrame>
            </FadeIn>
          ) : <Skeleton height={110} />}
          {groups.map(([title, list], gi) => (
            <FadeIn key={title} delay={gi * 60}>
              <LibraryFrame color={gi === 0 ? colors.gold : colors.olive}>
                <StorybookBanner color={gi === 0 ? colors.gold : colors.olive}><Eyebrow>{title}</Eyebrow></StorybookBanner>
                <View style={s.rowWrap}>{list.map((b) => <Pill key={b.name} label={b.name} a11y={`Read ${b.name}`} onPress={() => onOpen({ book: b.name })} />)}</View>
              </LibraryFrame>
            </FadeIn>
          ))}
          <Text style={s.src}>{WEB_ATTRIBUTION} Works offline.</Text>
        </>
      )}
    </ScrollView>
  );
}

function BookView({ book, onPick, onBack }: { book: string; onPick: (c: number) => void; onBack: () => void }) {
  const n = findBook(book)?.chapters ?? 0;
  const insets = useContext(SafeAreaInsetsContext);
  const bottomClearance = capsuleClearance(insets?.bottom ?? 0, space.lg);
  const testament = bookIndex(book) < 39 ? colors.gold : colors.olive;
  return (
    <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: bottomClearance }}>
      <Pill label="‹ All books" onPress={onBack} a11y="Back to all books" />
      <StorybookBanner color={testament} style={{ marginTop: space.md }}><Text style={s.h1} accessibilityRole="header">{book}</Text></StorybookBanner>
      <LibraryFrame color={testament}>
        <View style={s.rowWrap}>{Array.from({ length: n }, (_, i) => <Pill key={i} label={String(i + 1)} a11y={`${book} chapter ${i + 1}`} onPress={() => onPick(i + 1)} />)}</View>
      </LibraryFrame>
    </ScrollView>
  );
}

function ChapterView({ book, chapter, focus, repo, st, patch, onGo, onHome, onPrefsChanged, active, posts, onOpenPost, onOpenJourney }: { book: string; chapter: number; focus?: number[]; repo: Repository | null; st: ReaderState; patch: (p: Partial<ReaderState>) => void; onGo: (p: Passage | null) => void; onHome: () => void; onPrefsChanged?: () => void; active: boolean; posts: Post[]; onOpenPost?: (id: string) => void; onOpenJourney?: (journeyId: string, eventId?: string) => void }) {
  const [ch, setCh] = useState<ChapterText | null>(null);
  const [failed, setFailed] = useState(false);
  const [sel, setSel] = useState<number[]>(focus ?? []);
  const [panel, setPanel] = useState(false);
  const [noteRef, setNoteRef] = useState<string | null>(null);
  const [noted, setNoted] = useState<Set<number>>(new Set());
  const [msg, setMsg] = useState<string | null>(null);
  const [appearance, setAppearance] = useState<Appearance>('system');
  const scroller = useRef<{ scrollTo: (o: { y: number; animated: boolean }) => void } | null>(null);
  const navScroll = useCollapsibleNavScroll();
  // Reads the context directly (not the `useSafeAreaInsets` hook, which throws without a provider), the same
  // defensive pattern `PostPage.tsx` uses, so this still renders with insets defaulting to zero wherever it's
  // used without one (e.g. in tests). Without this, the verse-action tray's fixed `bottom: space.sm` sat
  // directly behind the floating tab bar capsule -- its highlight/bookmark/note/copy/share controls were
  // genuinely unreachable, not just visually crowded.
  const insets = useContext(SafeAreaInsetsContext);
  const actionsClearance = capsuleClearance(insets?.bottom ?? 0, space.sm);
  const ys = useRef<Record<number, number>>({});
  const total = findBook(book)?.chapters ?? 1;

  useEffect(() => { let alive = true; getChapter(book, chapter).then((c) => { if (!alive) return; if (c) setCh(c); else setFailed(true); }).catch(() => alive && setFailed(true)); return () => { alive = false; }; }, [book, chapter]);
  useEffect(() => { if (repo) void saveLastRead(repo, { book, chapter, at: Date.now() }).catch(() => {}); patch({ last: { book, chapter, at: Date.now() } }); }, [repo, book, chapter]); // eslint-disable-line react-hooks/exhaustive-deps
  const reloadNotes = useCallback(async () => { if (repo) setNoted(notedVerses(await repo.exportNotes(), book, chapter)); }, [repo, book, chapter]);
  useEffect(() => { void reloadNotes(); }, [reloadNotes]);
  useEffect(() => { if (repo) loadPrefs(repo).then((p) => setAppearance(p.appearance)).catch(() => {}); }, [repo]);
  useEffect(() => { if (ch && focus?.length) { const y = ys.current[focus[0]]; if (y !== undefined) setTimeout(() => scroller.current?.scrollTo({ y: Math.max(0, y - 80), animated: false }), 50); } }, [ch]); // eslint-disable-line react-hooks/exhaustive-deps
  const flash = (t: string) => { setMsg(t); setTimeout(() => setMsg(null), 2200); };

  const { prefs } = st;
  const size = FONT_SIZES[prefs.size];
  const textStyle = { fontSize: size, lineHeight: Math.round(size * (prefs.relaxed ? 1.95 : 1.6)), fontFamily: prefs.font === 'serif' ? serif : undefined, color: colors.text } as const;
  const setPrefs = (p: Partial<typeof prefs>) => { const next = { ...prefs, ...p }; patch({ prefs: next }); if (repo) void saveReadingPrefs(repo, next).catch(() => {}); };
  const setLook = async (a: Appearance) => { setAppearance(a); if (repo) { await savePrefs(repo, { appearance: a }); onPrefsChanged?.(); } };

  const verses = ch?.verses ?? [];
  const chosen = verses.filter((v) => sel.includes(v.n));
  const label = selectionLabel(book, chapter, sel);
  const toggle = (n: number) => setSel((c) => (c.includes(n) ? c.filter((x) => x !== n) : [...c, n]));
  const allMarked = (map: (n: number) => boolean) => sel.length > 0 && sel.every(map);
  const setHue = (h: Hue | null) => {
    const next = { ...st.highlights };
    for (const n of sel) { const k = verseRef(book, chapter, n); if (h) next[k] = h; else delete next[k]; }
    patch({ highlights: next }); if (repo) void saveHighlights(repo, next).catch(() => {});
  };
  const toggleBookmark = () => {
    const refs = sel.map((n) => verseRef(book, chapter, n));
    const has = refs.every((r) => st.bookmarks.some((b) => b.ref === r));
    const next = has ? st.bookmarks.filter((b) => !refs.includes(b.ref)) : [...st.bookmarks, ...refs.filter((r) => !st.bookmarks.some((b) => b.ref === r)).map((ref) => ({ ref, at: Date.now() }))];
    patch({ bookmarks: next }); if (repo) void saveBookmarks(repo, next).catch(() => {});
    flash(has ? 'Bookmark removed' : 'Bookmarked');
  };
  const text = () => quoteVerses(book, chapter, chosen);
  const go = (c: number) => onGo({ book, chapter: c });
  const places = useMemo(() => placesForChapter(posts, book, chapter), [posts, book, chapter]);
  const watch = (postId: string) => onOpenPost?.(postId);
  const setMode = (mode: 'read' | 'scroll') => setPrefs({ mode });

  if (prefs.mode === 'scroll') {
    return (
      <ScriptureScroll
        book={book} chapter={chapter} total={total} startVerse={focus?.[0] ?? (st.last?.book === book && st.last?.chapter === chapter ? st.last?.verse : undefined)} posts={posts}
        st={st} patch={patch} repo={repo}
        onGo={onGo} onHome={onHome} onWatch={watch} onSwitchMode={() => setMode('read')}
      />
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={s.bar}>
        <PressableScale onPress={onHome} accessibilityRole="button" accessibilityLabel="Back to the Bible contents" style={s.barBtn} haptic={null}><Icon name="back" size={20} color={colors.text} /></PressableScale>
        <PressableScale onPress={() => onGo({ book })} accessibilityRole="button" accessibilityLabel={`${book}, choose a chapter`} style={{ flex: 1 }} haptic={null}>
          <Text style={s.barTitle} numberOfLines={1}>{book} {chapter}</Text>
          <Text style={s.barSub} numberOfLines={1}>Chapter {chapter} of {total}</Text>
        </PressableScale>
        <PressableScale onPress={() => setMode('scroll')} accessibilityRole="button" accessibilityLabel="Switch to Scroll mode: swipe through verses one at a time" style={s.barBtn} haptic={null}><Text style={s.modeText}>Scroll</Text></PressableScale>
        <PressableScale onPress={() => setPanel((p) => !p)} accessibilityRole="button" accessibilityLabel="Reading settings: text size, font and appearance" accessibilityState={{ expanded: panel }} style={s.barBtn} haptic={null}><Text style={s.aa}>Aa</Text></PressableScale>
      </View>
      {panel && (
        <FadeIn style={s.panel} duration={200} rise={4}>
          <View style={s.panelRow}>
            <Text style={s.panelL}>Text size</Text>
            <Pill label="A−" a11y="Smaller text" onPress={() => setPrefs({ size: Math.max(0, prefs.size - 1) as 0 })} />
            <Pill label="A+" a11y="Larger text" onPress={() => setPrefs({ size: Math.min(4, prefs.size + 1) as 4 })} />
          </View>
          <View style={s.panelRow}>
            <Text style={s.panelL}>Font</Text>
            <Pill label="Serif" on={prefs.font === 'serif'} onPress={() => setPrefs({ font: 'serif' })} />
            <Pill label="Sans" on={prefs.font === 'sans'} onPress={() => setPrefs({ font: 'sans' })} />
            <Pill label="Roomy lines" on={prefs.relaxed} onPress={() => setPrefs({ relaxed: !prefs.relaxed })} />
          </View>
          <View style={s.panelRow}>
            <Text style={s.panelL}>Appearance</Text>
            {([['system', 'Auto', 'settings'], ['light', 'Light', 'sun'], ['dark', 'Dark', 'moon']] as const).map(([v, l, ic]) => <Pill key={v} icon={ic} label={l} on={appearance === v} onPress={() => void setLook(v)} />)}
          </View>
        </FadeIn>
      )}
      <ScrollView ref={scroller as never} contentContainerStyle={{ padding: space.lg, paddingBottom: 150 }} onScroll={navScroll.onScroll} onScrollEndDrag={navScroll.onScrollEndDrag} onMomentumScrollEnd={navScroll.onMomentumScrollEnd} scrollEventThrottle={navScroll.scrollEventThrottle}>
        {!ch && !failed && <View><Skeleton height={16} width="95%" /><Skeleton height={16} width="88%" style={{ marginTop: space.md }} /><Skeleton height={16} width="92%" style={{ marginTop: space.md }} /></View>}
        {failed && <Text style={s.fine}>This chapter could not be opened. On the web, a book is saved for offline reading after you read it once while online.</Text>}
        {ch?.title ? <Text style={s.chapterTitle}>{ch.title}</Text> : null}
        {ch && (
          <FadeIn k={`${book}${chapter}`}>
            {((): React.ReactNode => {
              const blocks: typeof verses[] = [];
              verses.forEach((v) => { if (v.para || !blocks.length) blocks.push([]); blocks[blocks.length - 1].push(v); });
              return blocks.map((b, bi) => (
                <Text key={bi} style={[textStyle, { marginBottom: space.md }]} selectable={false}>
                  {b.map((v, i) => {
                    const k = verseRef(book, chapter, v.n);
                    const hue = st.highlights[k]; const on = sel.includes(v.n);
                    const bm = st.bookmarks.some((x) => x.ref === k);
                    const lead = bi === 0 && i === 0;
                    return (
                      <Text key={v.n} onPress={() => toggle(v.n)} onLayout={(e) => { ys.current[v.n] = e.nativeEvent.layout.y; }} accessibilityRole="button" accessibilityLabel={`Verse ${v.n}${hue ? ', highlighted' : ''}${bm ? ', bookmarked' : ''}${noted.has(v.n) ? ', has a note' : ''}`}
                        style={[hue && { backgroundColor: HUE_BG[hue] }, on && s.selected]}>
                        {i > 0 ? ' ' : ''}<Text style={lead ? s.numLead : s.num}>{v.n}{bm ? '•' : ''}{noted.has(v.n) ? 'ⁿ' : ''} </Text>{v.text}
                      </Text>
                    );
                  })}
                </Text>
              ));
            })()}
          </FadeIn>
        )}
        {ch && places.length > 0 && (
          <View style={{ marginTop: space.md }}>
            {places.map((m) => {
              const journey = onOpenJourney ? journeysForEvent(m.post.pack.id)[0] : undefined;
              return <LocationPreview key={m.post.pack.id} match={m} onWatch={() => watch(m.post.id)} onStudy={journey ? () => onOpenJourney!(journey.id, m.post.pack.id) : undefined} />;
            })}
          </View>
        )}
        {ch && (
          <View style={s.pager}>
            {chapter > 1 && <Pill label={`‹ ${chapter - 1}`} a11y={`Previous chapter, ${chapter - 1}`} onPress={() => go(chapter - 1)} />}
            {chapter < total && <Pill label={`${chapter + 1} ›`} a11y={`Next chapter, ${chapter + 1}`} onPress={() => go(chapter + 1)} />}
          </View>
        )}
        <Text style={s.src}>{WEB_ATTRIBUTION}</Text>
      </ScrollView>
      {msg && <View style={[s.toast, { bottom: actionsClearance }]} pointerEvents="none" accessibilityRole="alert"><Text style={s.toastT}>{msg}</Text></View>}
      {sel.length > 0 && (
        <FadeIn style={[s.actions, { bottom: actionsClearance }]} duration={200} rise={10}>
          <View accessibilityLabel={`Actions for ${label}`}>
          <Text style={s.actLabel} numberOfLines={1}>{label}</Text>
          <View style={s.actRow}>
            {HUES.map((h) => <PressableScale key={h} onPress={() => setHue(h)} accessibilityRole="button" accessibilityLabel={`Highlight ${h}`} style={[s.dot, { backgroundColor: HUE_DOT[h] }, allMarked((n) => st.highlights[verseRef(book, chapter, n)] === h) && s.dotOn]} haptic={null} />)}
            <PressableScale onPress={() => setHue(null)} accessibilityRole="button" accessibilityLabel="Remove highlight" style={s.act} haptic={null}><Text style={s.actT}>Clear</Text></PressableScale>
            <PressableScale onPress={toggleBookmark} accessibilityRole="button" accessibilityLabel="Bookmark" style={s.act} haptic="tap"><Icon name="save" size={18} color={colors.gold} /></PressableScale>
            <PressableScale onPress={() => setNoteRef(label)} accessibilityRole="button" accessibilityLabel="Write a note on this verse" style={s.act} haptic="tap"><Icon name="note" size={18} color={colors.gold} /></PressableScale>
            <PressableScale onPress={() => void copyVerses(text()).then((r) => flash(r === 'copied' ? 'Copied' : r === 'failed' ? 'Copy is not available here' : ''))} accessibilityRole="button" accessibilityLabel="Copy" style={s.act} haptic="tap"><Text style={s.actT}>Copy</Text></PressableScale>
            <PressableScale onPress={() => void shareVerses(text()).then((r) => r === 'copied' && flash('Copied'))} accessibilityRole="button" accessibilityLabel="Share" style={s.act} haptic="tap"><Icon name="share" size={18} color={colors.gold} /></PressableScale>
            <PressableScale onPress={() => setSel([])} accessibilityRole="button" accessibilityLabel="Clear selection" style={s.act} haptic={null}><Icon name="close" size={18} color={colors.textDim} /></PressableScale>
          </View>
          </View>
        </FadeIn>
      )}
      <NoteSheet post={null} passage={noteRef ? { reference: noteRef } : null} repo={repo} onClose={() => setNoteRef(null)} onChanged={() => void reloadNotes()} />
    </View>
  );
}

const s = lazyStyles(() => StyleSheet.create({
  searchWrap: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.surfaceHi, borderRadius: radius.pill, paddingHorizontal: space.lg, minHeight: 48, marginBottom: space.md },
  search: { flex: 1, color: colors.text, fontSize: type.body, paddingVertical: 10 },
  fine: { color: colors.textDim, fontSize: type.small, lineHeight: 19, marginVertical: 4 },
  src: { color: colors.textFaint, fontSize: type.caption, lineHeight: 16, marginTop: space.lg },
  continueCard: { backgroundColor: colors.surface, borderRadius: radius.lg, borderLeftWidth: 3, borderLeftColor: colors.gold, padding: space.lg, gap: 2 },
  cardT: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '600', marginVertical: space.xs },
  h1: { color: colors.text, fontFamily: serif, fontSize: type.display, fontWeight: '700', marginVertical: space.md },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  hit: { paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: colors.line },
  hitRef: { color: colors.gold, fontWeight: '800', fontSize: type.small },
  hitText: { color: colors.text, fontFamily: serif, fontSize: type.body, lineHeight: 22, marginTop: 2 },
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.sm, minHeight: 58, borderBottomWidth: 1, borderBottomColor: colors.line, backgroundColor: colors.bg },
  barBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  barTitle: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '600', textAlign: 'center' },
  barSub: { color: colors.textFaint, fontSize: type.caption, textAlign: 'center', marginTop: -2 },
  aa: { color: colors.gold, fontWeight: '800', fontSize: type.bodyLg },
  modeText: { color: colors.gold, fontWeight: '700', fontSize: type.small },
  panel: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.line, padding: space.md, gap: space.sm },
  panelRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  panelL: { color: colors.textDim, fontSize: type.small, fontWeight: '700', width: 86 },
  chapterTitle: { color: colors.gold, fontFamily: serif, fontSize: type.bodyLg, fontWeight: '700', marginBottom: space.md, textAlign: 'center' },
  num: { color: colors.gold, fontSize: type.caption, fontWeight: '800' },
  numLead: { color: colors.gold, fontFamily: serif, fontSize: type.title, fontWeight: '800' },
  selected: { textDecorationLine: 'underline', textDecorationColor: colors.gold },
  pager: { flexDirection: 'row', justifyContent: 'space-between', marginTop: space.lg },
  actions: { position: 'absolute', left: space.sm, right: space.sm, bottom: space.sm, backgroundColor: colors.surfaceHi, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: space.sm },
  actLabel: { color: colors.text, fontWeight: '800', fontSize: type.small, marginBottom: space.xs, marginLeft: 6 },
  actRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: space.xs },
  dot: { width: 30, height: 30, borderRadius: 15, margin: space.xs },
  dotOn: { borderWidth: 3, borderColor: colors.text },
  act: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  actT: { color: colors.gold, fontWeight: '800', fontSize: type.small },
  toast: { position: 'absolute', bottom: 120, alignSelf: 'center', backgroundColor: colors.bannerBg, borderRadius: radius.pill, paddingHorizontal: space.lg, paddingVertical: space.sm },
  toastT: { color: colors.text, fontSize: type.small },
}));
