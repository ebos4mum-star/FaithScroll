import type { LicensedPassage } from '../types';
import { BOOKS, bookIndex, findBook } from './books';
import { type Passage } from './ref';
import { loadBookFile, type BookFile } from './webText';

/** Offline World English Bible (public domain, eBible.org). See assets/bible/web/NOTICE.txt for the verified source and terms. */
export const WEB_NAME = 'World English Bible (WEB)';
export const WEB_ATTRIBUTION = 'World English Bible (WEB), public domain. Text from eBible.org; "World English Bible" is a trademark of eBible.org.';

export const BOOK_CODES = ['GEN','EXO','LEV','NUM','DEU','JOS','JDG','RUT','1SA','2SA','1KI','2KI','1CH','2CH','EZR','NEH','EST','JOB','PSA','PRO','ECC','SNG','ISA','JER','LAM','EZK','DAN','HOS','JOL','AMO','OBA','JON','MIC','NAM','HAB','ZEP','HAG','ZEC','MAL','MAT','MRK','LUK','JHN','ACT','ROM','1CO','2CO','GAL','EPH','PHP','COL','1TH','2TH','1TI','2TI','TIT','PHM','HEB','JAS','1PE','2PE','1JN','2JN','3JN','JUD','REV'] as const;
export const codeOf = (book: string): string | null => { const i = bookIndex(book); return i < 0 ? null : BOOK_CODES[i]; };

export interface Verse { n: number; text: string; /** starts a new paragraph or stanza */ para: boolean }
export interface ChapterText { book: string; chapter: number; title?: string; verses: Verse[] }

const cache = new Map<string, BookFile>();
/** A whole book (all chapters) from the bundled text, or null if it cannot be opened. */
export const getBook = (name: string): Promise<BookFile | null> => book(name);
async function book(name: string): Promise<BookFile | null> {
  const code = codeOf(name); if (!code) return null;
  const hit = cache.get(code); if (hit) return hit;
  const f = await loadBookFile(code);
  if (f) cache.set(code, f);
  return f;
}

/** One whole chapter, or null when the book or chapter does not exist or the file could not be loaded (for example offline on a first visit on the web). */
export async function getChapter(bookName: string, chapter: number): Promise<ChapterText | null> {
  const info = findBook(bookName); if (!info) return null;
  const f = await book(info.name); const c = f?.c[chapter - 1]; if (!c) return null;
  return { book: info.name, chapter, title: c.t, verses: c.v.map(([n, text, p]) => ({ n, text, para: p === 1 })) };
}

export interface PassageText { label: string; verses: { chapter: number; n: number; text: string }[] }
/** The verses of a reference (single verse, range, or range across chapters). A whole-chapter reference returns the whole chapter. */
export async function getPassage(p: Passage): Promise<PassageText | null> {
  if (p.chapter === undefined) return null;
  const last = p.endChapter ?? p.chapter;
  const out: PassageText['verses'] = [];
  for (let ch = p.chapter; ch <= last; ch++) {
    const c = await getChapter(p.book, ch); if (!c) return null;
    for (const v of c.verses) {
      if (p.verse !== undefined) {
        if (ch === p.chapter && v.n < p.verse) continue;
        const endV = p.endChapter ? (ch === p.endChapter ? p.endVerse : undefined) : (p.endVerse ?? p.verse);
        if (endV !== undefined && v.n > endV) continue;
      }
      out.push({ chapter: ch, n: v.n, text: v.text });
    }
  }
  return out.length ? { label: '', verses: out } : null;
}

/** Existing LicensedPassage shape, so the same licence checks and attribution apply to bundled and post-supplied quotations. */
export function asLicensedPassage(pt: PassageText): LicensedPassage {
  return { text: pt.verses.map((v) => v.text.replace(/\n/g, ' ')).join(' '), translation: WEB_NAME, license: 'public-domain', attribution: WEB_ATTRIBUTION };
}
export const chapterCount = (name: string) => findBook(name)?.chapters ?? 0;
export { BOOKS };
