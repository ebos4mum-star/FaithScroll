import type { Repository } from '../db/repository';
import { parseRef, formatRef, type Passage } from './ref';

/**
 * Personal Bible-reading state, kept in the existing on-device preferences table (erased by "Clear data", included in the library backup):
 * verse highlights, verse bookmarks, the last chapter read and the reading display preferences. Nothing is uploaded.
 */
export type Hue = 'gold' | 'olive' | 'rose' | 'sky';
export const HUES: Hue[] = ['gold', 'olive', 'rose', 'sky'];
export interface Bookmark { ref: string; at: number }
/** `verse` is only meaningful in Scroll mode (the last verse card shown); Read mode remembers only the chapter. */
export interface LastRead { book: string; chapter: number; at: number; verse?: number }
export type ReadingMode = 'read' | 'scroll';
export interface ReadingPrefs { size: 0 | 1 | 2 | 3 | 4; font: 'serif' | 'sans'; relaxed: boolean; mode: ReadingMode }
export interface ReaderState { highlights: Record<string, Hue>; bookmarks: Bookmark[]; last: LastRead | null; prefs: ReadingPrefs }

export const DEFAULT_READING: ReadingPrefs = { size: 1, font: 'serif', relaxed: false, mode: 'read' };
export const FONT_SIZES = [16, 18, 20, 23, 27] as const;
const K = { hl: 'bible.highlights', bm: 'bible.bookmarks', last: 'bible.last', prefs: 'bible.prefs' };

const json = <T>(raw: string | null, fallback: T): T => { try { return raw ? (JSON.parse(raw) as T) : fallback; } catch { return fallback; } };
export const verseRef = (book: string, chapter: number, verse: number) => `${book} ${chapter}:${verse}`;

export function cleanHighlights(v: unknown): Record<string, Hue> {
  const out: Record<string, Hue> = {};
  if (v && typeof v === 'object') for (const [k, h] of Object.entries(v as Record<string, unknown>)) {
    const p = parseRef(k);
    if (p && p.chapter !== undefined && p.verse !== undefined && !p.endVerse && HUES.includes(h as Hue)) out[k] = h as Hue;
  }
  return out;
}
export function cleanBookmarks(v: unknown): Bookmark[] {
  const seen = new Set<string>();
  const out: Bookmark[] = [];
  if (Array.isArray(v)) for (const b of v.slice(0, 5000)) {
    const ref = typeof b?.ref === 'string' ? b.ref : '';
    const p = parseRef(ref);
    if (p?.verse !== undefined && !seen.has(ref)) { seen.add(ref); out.push({ ref, at: Number(b.at) || 0 }); }
  }
  return out;
}

export async function loadReaderState(repo: Repository): Promise<ReaderState> {
  const [hl, bm, last, prefs] = await Promise.all([K.hl, K.bm, K.last, K.prefs].map((k) => repo.getPref(k).catch(() => null)));
  const p = json<Partial<ReadingPrefs>>(prefs, {});
  const l = json<Partial<LastRead> | null>(last, null);
  return {
    highlights: cleanHighlights(json(hl, {})), bookmarks: cleanBookmarks(json(bm, [])),
    last: l && typeof l.book === 'string' && Number.isInteger(l.chapter) ? { book: l.book, chapter: l.chapter!, at: Number(l.at) || 0, ...(Number.isInteger(l.verse) ? { verse: l.verse } : {}) } : null,
    prefs: { size: ([0, 1, 2, 3, 4] as const).includes(p.size as 0) ? (p.size as ReadingPrefs['size']) : DEFAULT_READING.size, font: p.font === 'sans' ? 'sans' : 'serif', relaxed: p.relaxed === true, mode: p.mode === 'scroll' ? 'scroll' : 'read' },
  };
}
export const saveHighlights = (repo: Repository, v: Record<string, Hue>) => repo.setPref(K.hl, JSON.stringify(v));
export const saveBookmarks = (repo: Repository, v: Bookmark[]) => repo.setPref(K.bm, JSON.stringify(v));
export const saveLastRead = (repo: Repository, v: LastRead) => repo.setPref(K.last, JSON.stringify(v));
export const saveReadingPrefs = (repo: Repository, v: ReadingPrefs) => repo.setPref(K.prefs, JSON.stringify(v));

/** "John 3:16", "John 3:16-18" for a run of neighbouring verses; separate runs are joined with commas ("John 3:16-18, 20"). */
export function selectionLabel(book: string, chapter: number, verses: number[]): string {
  const v = [...new Set(verses)].sort((a, b) => a - b);
  if (!v.length) return `${book} ${chapter}`;
  const runs: [number, number][] = [];
  for (const n of v) { const r = runs[runs.length - 1]; if (r && n === r[1] + 1) r[1] = n; else runs.push([n, n]); }
  return `${book} ${chapter}:` + runs.map(([a, b]) => (a === b ? `${a}` : `${a}-${b}`)).join(', ');
}

/** Text for copying or sharing, with its reference and the translation, exactly as written (no changes to the Bible text). */
export function quoteVerses(book: string, chapter: number, verses: { n: number; text: string }[]): string {
  const sorted = [...verses].sort((a, b) => a.n - b.n);
  const body = sorted.map((v) => v.text.replace(/\s*\n\s*/g, ' ')).join(' ');
  return `“${body}”\n${selectionLabel(book, chapter, sorted.map((v) => v.n))} (World English Bible, public domain)`;
}

/** Which verses of a chapter carry a note, from the existing notes: any note whose Scripture references overlap that verse. */
export function notedVerses(notes: { scripture: string[] }[], book: string, chapter: number): Set<number> {
  const out = new Set<number>();
  for (const n of notes) for (const s of n.scripture) {
    const p = parseRef(s); if (!p || p.book !== book || p.chapter === undefined) continue;
    const endC = p.endChapter ?? p.chapter;
    if (chapter < p.chapter || chapter > endC) continue;
    if (p.verse === undefined) continue; // chapter-wide references are story links, not verse notes
    const from = chapter === p.chapter ? p.verse : 1;
    const to = p.endChapter ? (chapter === p.endChapter ? p.endVerse ?? 999 : 999) : p.endVerse ?? p.verse;
    for (let v = from; v <= Math.min(to, 200); v++) out.add(v);
  }
  return out;
}
export { formatRef };
export type { Passage };
