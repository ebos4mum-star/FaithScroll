import type { Post } from '../types';

export type FacetKind = 'location' | 'character' | 'scripture' | 'miracle' | 'event' | 'topic';
export const FACET_LABEL: Record<FacetKind, string> = { location: 'Locations', character: 'Characters', scripture: 'Scripture', miracle: 'Miracles', event: 'Historical events', topic: 'Spiritual topics' };
export const FACET_ORDER: FacetKind[] = ['location', 'character', 'scripture', 'miracle', 'event', 'topic'];

export interface FacetValue { kind: FacetKind; value: string; packIds: string[]; postIds: string[] }

/** Scripture facet is the book name, e.g. "Mark 1:21-28" -> "Mark", "1 Corinthians 13" -> "1 Corinthians". */
export function bookOf(reference: string): string {
  const m = reference.trim().match(/^((?:[1-3]\s)?[A-Za-z][A-Za-z ]*?)\s+\d/);
  return m ? m[1] : reference.trim();
}

/**
 * One collection per place: "Capernaum" and "Capernaum: the Town of Jesus" are the same place, so their stories share a collection. Only the part
 * before a colon is used; nothing is removed from any story, and saved items, notes and prayers are keyed by story, not by collection name.
 */
export function placeOf(packName: string): string {
  const base = packName.split(':')[0].trim();
  return base || packName;
}

function valuesFor(p: Post, kind: FacetKind): string[] {
  const k = p.pack;
  switch (kind) {
    case 'location': return [placeOf(k.name)];
    case 'character': return k.characters;
    case 'scripture': return [...new Set(k.scripture.map((s) => bookOf(s.reference)))];
    case 'miracle': return k.miracles;
    case 'event': return k.events;
    case 'topic': return k.topics;
  }
}

export function buildFacets(posts: Post[]): Record<FacetKind, FacetValue[]> {
  const res = {} as Record<FacetKind, FacetValue[]>;
  for (const kind of FACET_ORDER) {
    const m = new Map<string, FacetValue>();
    for (const p of posts) {
      for (const v of valuesFor(p, kind)) {
        const e = m.get(v) ?? { kind, value: v, packIds: [], postIds: [] };
        if (!e.packIds.includes(p.pack.id)) e.packIds.push(p.pack.id);
        e.postIds.push(p.id);
        m.set(v, e);
      }
    }
    res[kind] = [...m.values()].sort((a, b) => b.postIds.length - a.postIds.length || a.value.localeCompare(b.value));
  }
  return res;
}

export function postsFor(posts: Post[], kind: FacetKind, value: string): Post[] {
  return posts.filter((p) => valuesFor(p, kind).includes(value));
}

/** Case-insensitive search across every facet, titles and Scripture references. */
export function searchCatalog(posts: Post[], query: string): { facets: FacetValue[]; posts: Post[] } {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return { facets: [], posts: [] };
  const facets = buildFacets(posts);
  const hits: FacetValue[] = [];
  for (const kind of FACET_ORDER) for (const f of facets[kind]) if (f.value.toLowerCase().includes(q)) hits.push(f);
  const hitPosts = posts.filter((p) => p.title.toLowerCase().includes(q) || p.pack.scripture.some((s) => s.reference.toLowerCase().includes(q)) || p.pack.topics.some((t) => t.toLowerCase().includes(q)) || p.pack.characters.some((c) => c.toLowerCase().includes(q)));
  return { facets: hits, posts: hitPosts };
}
