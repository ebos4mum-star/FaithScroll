import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getChapter, getPassage, WEB_ATTRIBUTION, type ChapterText } from './bible';
import { findBook } from './books';
import { parseRef, type Passage } from './ref';
import { colors, lazyStyles, radius, reading, serif, space, type } from '../theme';
import { Skeleton } from '../ui/kit';
import { useBibleNav } from './nav';

type Block = { key: string; lines: { n: number; text: string; on: boolean }[] };

function blocks(c: ChapterText, from?: number, to?: number): Block[] {
  const out: Block[] = [];
  for (const v of c.verses) {
    const on = from === undefined || (v.n >= from && v.n <= (to ?? from));
    if (v.para || !out.length) out.push({ key: `${c.chapter}:${v.n}`, lines: [] });
    out[out.length - 1].lines.push({ n: v.n, text: v.text, on });
  }
  return out;
}

/** Verses as continuous reading text: small gold verse numbers, paragraph and poetry breaks kept, the selected range softly highlighted. */
export function VerseText({ blocksIn, highlight }: { blocksIn: Block[]; highlight: boolean }) {
  return (
    <View>
      {blocksIn.map((b) => (
        <Text key={b.key} style={st.para} selectable>
          {b.lines.map((l, i) => (
            <Text key={l.n} style={highlight && l.on ? st.on : undefined}>
              {i > 0 ? ' ' : ''}<Text style={st.num}>{l.n} </Text>{l.text}
            </Text>
          ))}
        </Text>
      ))}
    </View>
  );
}

/**
 * Bible text from the bundled World English Bible, in place: the referenced verses first, and one tap to read the whole chapter around them with the
 * verses still marked. Works offline (the whole text ships with the app; on the web it is kept after the first read of each book).
 */
export function PassageReader({ reference, startInChapter = false, showTitle = true, onChapter, onNote }: {
  reference: string | Passage; startInChapter?: boolean; showTitle?: boolean; onChapter?: (book: string, chapter: number) => void; onNote?: (p: Passage) => void;
}) {
  const { openBible } = useBibleNav();
  const p = typeof reference === 'string' ? parseRef(reference) : reference;
  const key = p ? `${p.book}|${p.chapter}|${p.verse}|${p.endChapter}|${p.endVerse}` : '';
  const [chapterNo, setChapterNo] = useState<number>(p?.chapter ?? 1);
  const [whole, setWhole] = useState(startInChapter || (!!p && p.verse === undefined));
  const [ch, setCh] = useState<ChapterText | null>(null);
  const [range, setRange] = useState<Block[] | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'failed'>('loading');
  useEffect(() => { setChapterNo(p?.chapter ?? 1); setWhole(startInChapter || (!!p && p.verse === undefined)); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let alive = true;
    if (!p || p.chapter === undefined) { setState('failed'); return; }
    setState('loading');
    (async () => {
      if (whole) {
        const c = await getChapter(p.book, chapterNo);
        if (!alive) return;
        if (!c) return setState('failed');
        setCh(c); setState('ok');
      } else {
        const pt = await getPassage(p);
        if (!alive) return;
        if (!pt) return setState('failed');
        const grouped: Block[] = [];
        for (const v of pt.verses) {
          if (!grouped.length || grouped[grouped.length - 1].key.split(':')[0] !== String(v.chapter)) grouped.push({ key: `${v.chapter}:${v.n}`, lines: [] });
          grouped[grouped.length - 1].lines.push({ n: v.n, text: v.text, on: true });
        }
        setRange(grouped); setState('ok');
      }
    })().catch(() => alive && setState('failed'));
    return () => { alive = false; };
  }, [key, whole, chapterNo]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!p || p.chapter === undefined) return null;
  const sel: [number, number] | undefined = p.verse === undefined ? undefined
    : p.endChapter ? (chapterNo === p.chapter ? [p.verse, 999] : chapterNo === p.endChapter ? [1, p.endVerse ?? 999] : chapterNo > p.chapter && chapterNo < p.endChapter ? [1, 999] : undefined)
    : chapterNo === p.chapter ? [p.verse, p.endVerse ?? p.verse] : undefined;
  const lastChapter = findBook(p.book)?.chapters ?? 1;
  return (
    <View style={st.wrap} accessibilityLabel={`Bible text: ${p.book}`}>
      {state === 'loading' && <View><Skeleton height={14} width="92%" /><Skeleton height={14} width="86%" style={{ marginTop: space.sm }} /><Skeleton height={14} width="60%" style={{ marginTop: space.sm }} /></View>}
      {state === 'failed' && <Text style={st.fine}>This passage could not be opened right now. On the web, a book is saved for offline reading after you read it once while online. Your notes and prayers are not affected.</Text>}
      {state === 'ok' && !whole && range && <VerseText blocksIn={range} highlight={false} />}
      {state === 'ok' && whole && ch && (
        <View>
          {showTitle && <Text style={st.chTitle} accessibilityRole="header">{ch.book} {ch.chapter}</Text>}
          {ch.title ? <Text style={st.fine}>{ch.title}</Text> : null}
          <VerseText blocksIn={blocks(ch, sel?.[0], sel?.[1])} highlight={!!sel} />
        </View>
      )}
      <Text style={st.src}>{WEB_ATTRIBUTION}</Text>
      <View style={st.row}>
        {p.verse !== undefined && (
          <Pressable onPress={() => setWhole((w) => !w)} accessibilityRole="button" accessibilityLabel={whole ? 'Show only the verses' : 'Read the whole chapter'} style={st.btn}>
            <Text style={st.btnText}>{whole ? 'Show only these verses' : `Read all of chapter ${p.chapter}`}</Text>
          </Pressable>
        )}
        {whole && chapterNo > 1 && <Pressable onPress={() => { setChapterNo(chapterNo - 1); onChapter?.(p.book, chapterNo - 1); }} accessibilityRole="button" accessibilityLabel={`Previous chapter, ${chapterNo - 1}`} style={st.btn}><Text style={st.btnText}>‹ Chapter {chapterNo - 1}</Text></Pressable>}
        {whole && chapterNo < lastChapter && <Pressable onPress={() => { setChapterNo(chapterNo + 1); onChapter?.(p.book, chapterNo + 1); }} accessibilityRole="button" accessibilityLabel={`Next chapter, ${chapterNo + 1}`} style={st.btn}><Text style={st.btnText}>Chapter {chapterNo + 1} ›</Text></Pressable>}
        <Pressable onPress={() => openBible(typeof reference === 'string' ? reference : undefined)} accessibilityRole="button" accessibilityLabel="Read in the Bible section" style={st.btn}><Text style={st.btnText}>Open in Bible</Text></Pressable>
        {onNote && <Pressable onPress={() => onNote(p)} accessibilityRole="button" accessibilityLabel="Write a note on this passage" style={st.btn}><Text style={st.btnText}>Write a note</Text></Pressable>}
      </View>
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  wrap: { marginTop: space.sm, marginBottom: space.md },
  para: { color: colors.text, fontFamily: serif, fontSize: type.bodyLg, lineHeight: reading.line - 3, marginBottom: space.md },
  num: { color: colors.gold, fontSize: type.caption, fontWeight: '700' },
  on: { backgroundColor: colors.surfaceHi, borderRadius: 3 },
  chTitle: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '600', marginBottom: space.xs },
  fine: { color: colors.textDim, fontSize: type.caption, lineHeight: 18, marginVertical: 3 },
  src: { color: colors.textFaint, fontSize: type.caption, lineHeight: 16, marginTop: space.xs },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.md },
  btn: { borderWidth: 1, borderColor: colors.goldDim, borderRadius: radius.pill, paddingHorizontal: space.md, minHeight: 44, justifyContent: 'center' },
  btnText: { color: colors.gold, fontSize: type.small, fontWeight: '700' },
}));
