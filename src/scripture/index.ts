import type { Claim, Post } from '../types';
import { BOOKS } from './books';
import { canonicalOrder, formatRef, overlaps, parseRef, type Passage } from './ref';

export interface Connection {
  post: Post;
  relation: 'direct' | 'thematic';
  /** The reference on the post that matched (direct) or the editor's/derived link. */
  reference: string;
  /** Plain-language reason, shown for thematic connections so they are never mistaken for direct ones. */
  reason: string;
}
export interface Experience {
  passage: Passage; label: string;
  direct: Connection[]; thematic: Connection[];
  /** One entry per distinct story pack found in the connections. */
  background: { packId: string; name: string; claims: Claim[]; prayer: string; question: string | null; postId: string }[];
}

function directRefs(p: Post): { reference: string; span: Passage }[] {
  const raw = [...p.pack.scripture.map((s) => s.reference), ...(p.scriptureLinks ?? []).filter((l) => l.relation === 'direct').map((l) => l.reference)];
  return raw.flatMap((reference) => { const span = parseRef(reference); return span ? [{ reference, span }] : []; });
}

/**
 * Connects a passage to catalog posts. DIRECT: the post's own references (or editor links marked direct) overlap the passage.
 * THEMATIC: an editor link marked thematic overlaps, or the post shares a person, miracle or event with a directly connected story.
 */
export function experienceFor(posts: Post[], passage: Passage): Experience {
  const direct: Connection[] = [];
  const directIds = new Set<string>();
  for (const p of posts) {
    const hit = directRefs(p).find((r) => overlaps(r.span, passage));
    if (hit) { direct.push({ post: p, relation: 'direct', reference: hit.reference, reason: `This post's Scripture includes ${hit.reference}.` }); directIds.add(p.id); }
  }
  const thematic: Connection[] = [];
  const seen = new Set<string>();
  for (const p of posts) {
    if (directIds.has(p.id)) continue;
    const link = (p.scriptureLinks ?? []).find((l) => l.relation === 'thematic' && (() => { const s = parseRef(l.reference); return !!s && overlaps(s, passage); })());
    if (link) { thematic.push({ post: p, relation: 'thematic', reference: link.reference, reason: link.note?.trim() || `Linked to ${link.reference} as a theme.` }); seen.add(p.id); }
  }
  const tags = (p: Post) => [...p.pack.characters.map((c) => ['person', c] as const), ...p.pack.miracles.map((c) => ['miracle', c] as const), ...p.pack.events.map((c) => ['event', c] as const)];
  const known = new Map<string, string>();
  for (const c of direct) for (const [kind, v] of tags(c.post)) known.set(v.toLowerCase(), `${kind === 'person' ? 'Same person' : kind === 'miracle' ? 'Same miracle' : 'Same event'}: ${v}`);
  for (const p of posts) {
    if (directIds.has(p.id) || seen.has(p.id)) continue;
    const shared = tags(p).find(([, v]) => known.has(v.toLowerCase()));
    if (shared) { thematic.push({ post: p, relation: 'thematic', reference: p.pack.scripture[0]?.reference ?? '', reason: `${known.get(shared[1].toLowerCase())}. Thematic connection, not a passage of this post.` }); seen.add(p.id); }
  }
  const packs = new Map<string, Experience['background'][number]>();
  for (const c of [...direct, ...thematic]) {
    const k = c.post.pack;
    if (packs.has(k.id)) continue;
    packs.set(k.id, { packId: k.id, name: k.name, claims: k.heritage.concat(k.historicalContext).slice(0, 4), prayer: k.prayer, question: k.reflectionQuestions?.[0] ?? k.reflection ?? null, postId: c.post.id });
  }
  const order = (a: Connection, b: Connection) => { const x = parseRef(a.reference), y = parseRef(b.reference); return x && y ? canonicalOrder(x, y) : 0; };
  return { passage, label: formatRef(passage), direct: direct.sort(order), thematic: thematic.sort(order), background: [...packs.values()] };
}

/** Groups connections by book and chapter ("Mark 1") for browsing. */
export function groupByChapter(conns: Connection[]): { key: string; connections: Connection[] }[] {
  const m = new Map<string, Connection[]>();
  for (const c of conns) { const r = parseRef(c.reference); const key = r ? (r.chapter !== undefined ? `${r.book} ${r.chapter}` : r.book) : c.reference || 'Other'; m.set(key, [...(m.get(key) ?? []), c]); }
  return [...m.entries()].map(([key, connections]) => ({ key, connections }));
}

/** Books and chapters that have at least one DIRECT connection, in canonical order, for browsing. */
export function browseScripture(posts: Post[]): { book: string; chapters: { chapter: number; posts: number }[]; posts: number }[] {
  const by = new Map<string, Map<number, Set<string>>>();
  for (const p of posts) for (const { span } of directRefs(p)) {
    const cs = by.get(span.book) ?? new Map<number, Set<string>>();
    const from = span.chapter ?? 1, to = span.endChapter ?? span.chapter ?? from;
    for (let c = from; c <= to; c++) cs.set(c, (cs.get(c) ?? new Set()).add(p.id));
    by.set(span.book, cs);
  }
  return BOOKS.filter((b) => by.has(b.name)).map((b) => {
    const cs = by.get(b.name)!;
    return { book: b.name, chapters: [...cs.entries()].sort((x, y) => x[0] - y[0]).map(([chapter, s]) => ({ chapter, posts: s.size })), posts: new Set([...cs.values()].flatMap((s) => [...s])).size };
  });
}
