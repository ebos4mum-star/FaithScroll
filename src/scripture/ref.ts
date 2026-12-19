import { findBook, BOOKS } from './books';

/** A reference to a book, a chapter, a verse or a range (possibly across chapters). Verse fields are absent for whole chapters/books. */
export interface Passage {
  book: string;
  chapter?: number; verse?: number;
  endChapter?: number; endVerse?: number;
}

/** Verse counts for the five one-chapter books only: structural metadata so typos such as "Jude 1:50" are caught. No Bible text. */
const SINGLE_CHAPTER_VERSES: Record<string, number> = { Obadiah: 21, Philemon: 25, '2 John': 13, '3 John': 14, Jude: 25 };
const TAIL = /^(\d+)(?::(\d+))?(?:\s*[-–—]\s*(\d+)(?::(\d+))?)?$/;
/** Parses "John 3:16", "1 Kings 3", "ps 23:1-6", "Mark 1:21-28", "Acts 2:42-3:10", "Genesis". Returns null for anything not a valid reference. */
export function parseRef(input: string): Passage | null {
  const t = input.trim().replace(/\s+/g, ' ');
  if (!t) return null;
  const direct = findBook(t);
  if (direct) return { book: direct.name };
  const m = /^(.*?)\s+(\d[\d:\s\-–—]*)$/.exec(t);
  if (!m) return null;
  const info = findBook(m[1]);
  if (!info) return null;
  const tm = TAIL.exec(m[2].replace(/\s+/g, ''));
  if (!tm) return null;
  let [, a, b, c, d] = tm;
  // Single-chapter books: "Jude 5" and "Obadiah 1-4" mean verses of chapter 1 (audit CT-06). "Jude 1" stays the whole chapter.
  if (info.chapters === 1 && b === undefined && !(a === '1' && c === undefined)) {
    if (d !== undefined) return null;
    [b, c] = [a, c]; a = '1';
  }
  const maxVerse = SINGLE_CHAPTER_VERSES[info.name];
  if (maxVerse) {
    const ev = c !== undefined && d === undefined ? parseInt(c, 10) : b !== undefined && c === undefined ? parseInt(b, 10) : 0;
    if (parseInt(b ?? '0', 10) > maxVerse || ev > maxVerse) return null;
  }
  const ch = parseInt(a, 10);
  if (ch < 1 || ch > info.chapters) return null;
  if (b === undefined) {
    // "3" or "3-5" (chapter range)
    if (c !== undefined && d === undefined) { const e = parseInt(c, 10); return e > ch && e <= info.chapters ? { book: info.name, chapter: ch, endChapter: e } : null; }
    return d === undefined ? { book: info.name, chapter: ch } : null;
  }
  const v = parseInt(b, 10);
  if (v < 1 || v > 200) return null;
  if (c === undefined) return { book: info.name, chapter: ch, verse: v };
  if (d === undefined) { const e = parseInt(c, 10); return e >= v && e <= 200 ? (e === v ? { book: info.name, chapter: ch, verse: v } : { book: info.name, chapter: ch, verse: v, endVerse: e }) : null; }
  const ec = parseInt(c, 10), ev = parseInt(d, 10);
  return ec > ch && ec <= info.chapters && ev >= 1 && ev <= 200 ? { book: info.name, chapter: ch, verse: v, endChapter: ec, endVerse: ev } : null;
}

export function formatRef(r: Passage): string {
  if (r.chapter === undefined) return r.book;
  if (r.verse === undefined) return r.endChapter ? `${r.book} ${r.chapter}-${r.endChapter}` : `${r.book} ${r.chapter}`;
  if (r.endChapter) return `${r.book} ${r.chapter}:${r.verse}-${r.endChapter}:${r.endVerse}`;
  return r.endVerse ? `${r.book} ${r.chapter}:${r.verse}-${r.endVerse}` : `${r.book} ${r.chapter}:${r.verse}`;
}

/** Closed interval in (chapter, verse) space. Whole books/chapters span every verse in them. */
function span(r: Passage): [number, number] {
  const MAXV = 1000;
  const key = (c: number, v: number) => c * 1000 + v;
  if (r.chapter === undefined) return [0, Infinity];
  const sc = r.chapter, ec = r.endChapter ?? r.chapter;
  if (r.verse === undefined) return [key(sc, 0), key(ec, MAXV - 1)];
  return [key(sc, r.verse), key(r.endChapter ? r.endChapter : sc, r.endVerse ?? r.verse)];
}
/** True when the two references share at least one verse (same book required). */
export function overlaps(a: Passage, b: Passage): boolean {
  if (a.book !== b.book) return false;
  const [a0, a1] = span(a), [b0, b1] = span(b);
  return a0 <= b1 && b0 <= a1;
}
/** True when `outer` fully contains `inner`. */
export function contains(outer: Passage, inner: Passage): boolean {
  if (outer.book !== inner.book) return false;
  const [o0, o1] = span(outer), [i0, i1] = span(inner);
  return o0 <= i0 && i1 <= o1;
}
export const bookOfRef = (text: string): string | null => parseRef(text)?.book ?? null;
export function canonicalOrder(a: Passage, b: Passage): number {
  const ia = BOOKS.findIndex((x) => x.name === a.book), ib = BOOKS.findIndex((x) => x.name === b.book);
  return ia - ib || span(a)[0] - span(b)[0];
}

/** Optional external link to read the full chapter on a third-party site. FaithScroll hosts no Bible text; this is only a link. */
export function externalChapterUrl(r: Passage): string {
  const q = r.chapter === undefined ? `${r.book} 1` : formatRef({ book: r.book, chapter: r.chapter });
  return `https://www.biblegateway.com/passage/?search=${encodeURIComponent(q)}`;
}
