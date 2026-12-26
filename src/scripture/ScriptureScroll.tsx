import React, { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import type { Post } from '../types';
import type { Repository } from '../db/repository';
import { getChapter, WEB_ATTRIBUTION, type ChapterText } from './bible';
import type { Passage } from './ref';
import { copyVerses, shareVerses } from './verseShare';
import { HUES, saveBookmarks, saveHighlights, saveLastRead, verseRef, quoteVerses, type Hue, type ReaderState } from './readerState';
import { placesForVerse } from './placesIndex';
import { LocationPreview } from './LocationPreview';
import { Icon } from '../ui/Icon';
import { Pill, Skeleton } from '../ui/kit';
import { FadeIn, PressableScale } from '../ui/motion';
import { NoteSheet } from '../notes/NoteSheet';
import { colors, lazyStyles, radius, serif, space, type } from '../theme';

const HUE_DOT: Record<Hue, string> = { gold: '#C7A65E', olive: '#7C8F4E', rose: '#C97878', sky: '#6496C8' };
const HUE_BG: Record<Hue, string> = { gold: 'rgba(199,166,94,0.38)', olive: 'rgba(120,140,80,0.38)', rose: 'rgba(201,120,120,0.34)', sky: 'rgba(100,150,200,0.34)' };

/**
 * The signature immersive reading mode: one verse (or short paragraph) per screen, swiped vertically like the video
 * feed, with the real-world location card and the usual verse actions on each card. "Read" and "Scroll" share the
 * same highlights/bookmarks/notes/last-read state, so switching modes never loses a mark or the reading position.
 */
export function ScriptureScroll({ book, chapter, total, startVerse, posts, st, patch, repo, onGo, onHome, onWatch, onSwitchMode }: {
  book: string; chapter: number; total: number; startVerse?: number; posts: Post[];
  st: ReaderState; patch: (p: Partial<ReaderState>) => void; repo: Repository | null;
  onGo: (p: Passage | null) => void; onHome: () => void; onWatch: (postId: string) => void; onSwitchMode: () => void;
}) {
  const [ch, setCh] = useState<ChapterText | null>(null);
  const [height, setHeight] = useState(0);
  const [index, setIndex] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const list = useRef<FlatList<ChapterText['verses'][number]> | null>(null);
  const flash = (t: string) => { setMsg(t); setTimeout(() => setMsg(null), 1800); };

  React.useEffect(() => { let alive = true; getChapter(book, chapter).then((c) => alive && setCh(c)).catch(() => {}); return () => { alive = false; }; }, [book, chapter]);
  const verses = ch?.verses ?? [];
  const startIndex = useMemo(() => Math.max(0, verses.findIndex((v) => v.n === (startVerse ?? verses[0]?.n))), [verses, startVerse]);
  React.useEffect(() => { if (verses.length && height) setTimeout(() => list.current?.scrollToIndex({ index: startIndex, animated: false }), 30); }, [ch, height]); // eslint-disable-line react-hooks/exhaustive-deps

  const onViewable = useRef(({ viewableItems }: { viewableItems: { item?: { n: number } }[] }) => {
    const n = viewableItems[0]?.item?.n;
    if (typeof n === 'number') {
      setIndex(n);
      if (repo) void saveLastRead(repo, { book, chapter, at: Date.now(), verse: n }).catch(() => {});
      patch({ last: { book, chapter, at: Date.now(), verse: n } });
    }
  }).current;

  const setHue = (n: number, h: Hue | null) => {
    const k = verseRef(book, chapter, n);
    const next = { ...st.highlights };
    if (h) next[k] = h; else delete next[k];
    patch({ highlights: next }); if (repo) void saveHighlights(repo, next).catch(() => {});
  };
  const toggleBookmark = (n: number) => {
    const ref = verseRef(book, chapter, n);
    const has = st.bookmarks.some((b) => b.ref === ref);
    const next = has ? st.bookmarks.filter((b) => b.ref !== ref) : [...st.bookmarks, { ref, at: Date.now() }];
    patch({ bookmarks: next }); if (repo) void saveBookmarks(repo, next).catch(() => {});
    flash(has ? 'Bookmark removed' : 'Bookmarked');
  };

  const onLayout = useCallback((e: LayoutChangeEvent) => setHeight(e.nativeEvent.layout.height), []);
  const verseIdx = Math.max(0, verses.findIndex((v) => v.n === index));
  const progress = verses.length > 1 ? verseIdx / (verses.length - 1) : 0;

  return (
    <View style={s.screen} onLayout={onLayout}>
      <View style={s.bar}>
        <PressableScale onPress={onHome} accessibilityRole="button" accessibilityLabel="Back to the Bible contents" style={s.barBtn} haptic={null}><Icon name="back" size={20} color={colors.text} /></PressableScale>
        <Text style={s.barTitle} numberOfLines={1}>{book} {chapter}{index ? `:${index}` : ''}</Text>
        <PressableScale onPress={onSwitchMode} accessibilityRole="button" accessibilityLabel="Switch to Read mode: the traditional chapter view" style={s.barBtn} haptic={null}><Text style={s.modeText}>Read</Text></PressableScale>
      </View>
      <View style={s.progressTrack}><View style={[s.progressFill, { width: `${Math.round(progress * 100)}%` }]} /></View>
      {!ch && <View style={{ padding: space.lg }}><Skeleton height={height || 400} /></View>}
      {ch && height > 0 && (
        <FadeIn k={`${book}${chapter}`} style={{ flex: 1 }}>
        <FlatList
          ref={list}
          data={verses}
          keyExtractor={(v) => String(v.n)}
          getItemLayout={(_, i) => ({ length: height, offset: height * i, index: i })}
          snapToInterval={height}
          decelerationRate="fast"
          disableIntervalMomentum
          showsVerticalScrollIndicator={false}
          onViewableItemsChanged={onViewable}
          viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
          renderItem={({ item: v }) => {
            const hue = st.highlights[verseRef(book, chapter, v.n)];
            const bm = st.bookmarks.some((b) => b.ref === verseRef(book, chapter, v.n));
            const places = placesForVerse(posts, book, chapter, v.n);
            return (
              <View style={[s.card, { height }]}>
                <View style={{ flex: 1, justifyContent: 'center' }}>
                  <View style={s.refChip}><Text style={s.refChipText}>{book} {chapter}:{v.n}</Text></View>
                  <Text style={[s.verseText, hue && { backgroundColor: HUE_BG[hue] }]}>{v.text}</Text>
                  {places.map((m) => <LocationPreview key={m.post.pack.id} match={m} onWatch={() => onWatch(m.post.id)} />)}
                </View>
                <View style={s.actionsTray}>
                  {HUES.map((h) => <PressableScale key={h} onPress={() => setHue(v.n, hue === h ? null : h)} accessibilityRole="button" accessibilityLabel={`Highlight verse ${v.n} ${h}`} style={[s.dot, { backgroundColor: HUE_DOT[h] }, hue === h && s.dotOn]} haptic={null} />)}
                  <PressableScale onPress={() => toggleBookmark(v.n)} accessibilityRole="button" accessibilityLabel={bm ? `Remove bookmark, verse ${v.n}` : `Bookmark verse ${v.n}`} style={s.act} haptic="tap"><Icon name="save" size={18} color={bm ? colors.gold : colors.textDim} filled={bm} /></PressableScale>
                  <PressableScale onPress={() => setNoteOpen(true)} accessibilityRole="button" accessibilityLabel={`Write a note on verse ${v.n}`} style={s.act} haptic="tap"><Icon name="note" size={18} color={colors.textDim} /></PressableScale>
                  <PressableScale onPress={() => void shareVerses(quoteVerses(book, chapter, [v])).then((r) => r === 'copied' && flash('Copied'))} accessibilityRole="button" accessibilityLabel={`Share verse ${v.n}`} style={s.act} haptic="tap"><Icon name="share" size={18} color={colors.textDim} /></PressableScale>
                  <PressableScale onPress={() => void copyVerses(quoteVerses(book, chapter, [v])).then((r) => flash(r === 'copied' ? 'Copied' : ''))} accessibilityRole="button" accessibilityLabel={`Copy verse ${v.n}`} style={s.act} haptic="tap"><Text style={s.actT}>Copy</Text></PressableScale>
                </View>
                <Pill label="Read the full chapter" onPress={onSwitchMode} a11y="Read the full chapter around this verse" />
                {v.n === verses[verses.length - 1]?.n && (
                  <View style={s.pager}>
                    {chapter > 1 && <Pill label={`‹ Chapter ${chapter - 1}`} a11y={`Previous chapter, ${chapter - 1}`} onPress={() => onGo({ book, chapter: chapter - 1 })} />}
                    {chapter < total && <Pill label={`Chapter ${chapter + 1} ›`} a11y={`Next chapter, ${chapter + 1}`} onPress={() => onGo({ book, chapter: chapter + 1 })} />}
                  </View>
                )}
                <Text style={s.src}>{WEB_ATTRIBUTION}</Text>
              </View>
            );
          }}
        />
        </FadeIn>
      )}
      {msg && <View style={s.toast} pointerEvents="none" accessibilityRole="alert"><Text style={s.toastT}>{msg}</Text></View>}
      <NoteSheet post={null} passage={noteOpen ? { reference: `${book} ${chapter}:${index || verses[startIndex]?.n || 1}` } : null} repo={repo} onClose={() => setNoteOpen(false)} onChanged={() => {}} />
    </View>
  );
}

const s = lazyStyles(() => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.sm, minHeight: 52, backgroundColor: colors.bg },
  barBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  barTitle: { flex: 1, color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '600', textAlign: 'center' },
  modeText: { color: colors.gold, fontWeight: '700', fontSize: type.small },
  progressTrack: { height: 2, backgroundColor: colors.line },
  progressFill: { height: 2, backgroundColor: colors.gold },
  card: { padding: space.xl, justifyContent: 'flex-start' },
  refChip: { alignSelf: 'flex-start', backgroundColor: colors.oliveSoft, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.xs },
  refChipText: { color: colors.olive, fontSize: type.caption, fontWeight: '800', letterSpacing: 1.1, textTransform: 'uppercase' },
  verseText: { color: colors.text, fontFamily: serif, fontSize: 27, lineHeight: 37, marginTop: space.lg },
  actionsTray: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: space.sm, backgroundColor: colors.surfaceHi, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.sm, marginTop: space.lg, marginBottom: space.md, alignSelf: 'flex-start' },
  dot: { width: 28, height: 28, borderRadius: radius.md },
  dotOn: { borderWidth: 3, borderColor: colors.text },
  act: { minWidth: 40, minHeight: 40, alignItems: 'center', justifyContent: 'center' },
  actT: { color: colors.gold, fontWeight: '800', fontSize: type.small },
  pager: { flexDirection: 'row', justifyContent: 'space-between', marginTop: space.lg },
  src: { color: colors.textFaint, fontSize: type.caption, lineHeight: 16, marginTop: space.lg },
  toast: { position: 'absolute', bottom: 100, alignSelf: 'center', backgroundColor: colors.bannerBg, borderRadius: 999, paddingHorizontal: space.lg, paddingVertical: space.sm },
  toastT: { color: colors.text, fontSize: type.small },
}));
