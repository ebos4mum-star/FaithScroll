import type { Post } from '../types';
import { overlaps, parseRef, type Passage } from './ref';

/** One compact "watch the location" match for a chapter: the post and the specific reference that overlaps it. */
export interface PlaceMatch { post: Post; reference: string }

/**
 * Direct, catalog-approved reels whose Scripture (the pack's own list, or an editor link marked `direct`) overlaps
 * `chapter` of `book`. One entry per distinct location pack (the first/best match), so a chapter never shows the
 * same place twice. Used for the compact location card in the Bible reader and the Scroll mode.
 */
export function placesForChapter(posts: Post[], book: string, chapter: number): PlaceMatch[] {
  const target: Passage = { book, chapter };
  const seen = new Set<string>();
  const out: PlaceMatch[] = [];
  for (const post of posts) {
    if (post.unsuitable) continue;
    const packId = post.pack.id;
    if (seen.has(packId)) continue;
    const refs = [...post.pack.scripture.map((s) => s.reference), ...(post.scriptureLinks ?? []).filter((l) => l.relation === 'direct').map((l) => l.reference)];
    const hit = refs.find((reference) => { const p = parseRef(reference); return !!p && overlaps(p, target); });
    if (hit) { out.push({ post, reference: hit }); seen.add(packId); }
  }
  return out;
}

/** Matches for one specific verse (used by Scroll mode, verse by verse). */
export function placesForVerse(posts: Post[], book: string, chapter: number, verse: number): PlaceMatch[] {
  return placesForChapter(posts, book, chapter).filter(({ reference }) => { const p = parseRef(reference); return !!p && overlaps(p, { book, chapter, verse }); });
}
