import { BOOKS } from './books';
import { getBook } from './bible';

export interface Hit { book: string; chapter: number; verse: number; text: string }

/** Every term must appear (case-insensitive). Punctuation and curly quotes are ignored so "don't" finds "don’t". */
const fold = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
export function termsOf(query: string): string[] { return fold(query).split(/\s+/).map((t) => t.replace(/^["'(]+|["'),.;:!?]+$/g, '')).filter((t) => t.length > 0); }
export const matches = (terms: string[], text: string): boolean => { const t = fold(text); return terms.every((x) => t.includes(x)); };

/** Searches all 66 books of the bundled World English Bible, one book at a time so results can appear while the rest load. Stops after `limit` hits. */
export async function searchBible(query: string, opts: { limit?: number; onProgress?: (done: number, total: number, hits: Hit[]) => void; cancelled?: () => boolean } = {}): Promise<Hit[]> {
  const terms = termsOf(query);
  const limit = opts.limit ?? 100;
  const hits: Hit[] = [];
  if (!terms.length || terms.join('').length < 2) return hits;
  let done = 0;
  for (const b of BOOKS) {
    if (opts.cancelled?.()) break;
    const f = await getBook(b.name);
    f?.c.forEach((ch, ci) => ch.v.forEach(([n, text]) => { if (hits.length < limit && matches(terms, text)) hits.push({ book: b.name, chapter: ci + 1, verse: n, text: text.replace(/\s*\n\s*/g, ' ') }); }));
    opts.onProgress?.(++done, BOOKS.length, hits);
    if (hits.length >= limit) break;
  }
  return hits;
}
