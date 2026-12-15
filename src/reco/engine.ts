import type { Post } from '../types';

/** Everything the on-device recommender sees. None of it ever leaves the device. */
export interface Signals {
  interests: string[];
  language: string;
  liked: Set<string>;
  saved: Set<string>;
  notedPosts: Set<string>;
  /** postId -> { views, lastViewedAt, totalMs } */
  views: Record<string, { viewCount: number; lastViewedAt: number; totalMs: number }>;
  now: number;
}

export const emptySignals = (now = Date.now()): Signals => ({ interests: [], language: 'en', liked: new Set(), saved: new Set(), notedPosts: new Set(), views: {}, now });

const lc = (s: string) => s.toLowerCase();
/** Features of a post that can be matched against interests and learned affinity. */
export function featuresOf(p: Post): string[] {
  const k = p.pack;
  return [...k.topics, k.category, ...k.characters, ...k.miracles, ...k.events, k.name].map(lc);
}

const DAY = 86_400_000;

/** Learned weight per feature: likes 3, saves 4, notes 4, each view 1 (decayed with a 14-day half-life). */
export function affinity(posts: Post[], s: Signals): Map<string, number> {
  const m = new Map<string, number>();
  for (const p of posts) {
    let w = 0;
    if (s.liked.has(p.id)) w += 3;
    if (s.saved.has(p.id)) w += 4;
    if (s.notedPosts.has(p.id)) w += 4;
    const v = s.views[p.id];
    if (v) w += Math.min(v.viewCount, 3) * Math.pow(0.5, Math.max(0, s.now - v.lastViewedAt) / (14 * DAY));
    if (w <= 0) continue;
    for (const f of new Set(featuresOf(p))) m.set(f, (m.get(f) ?? 0) + w);
  }
  return m;
}

export function scorePost(p: Post, s: Signals, aff: Map<string, number>): number {
  const feats = new Set(featuresOf(p));
  let score = 0;
  for (const i of s.interests.map(lc)) {
    if ([...feats].some((f) => f === i || f.includes(i))) score += 5;
  }
  let learned = 0;
  for (const f of feats) learned += aff.get(f) ?? 0;
  score += Math.min(10, Math.log2(1 + learned) * 2);
  if (p.pack.language !== s.language) score -= 6;
  const v = s.views[p.id];
  if (!v) score += 2; // novelty
  else score -= Math.min(6, v.viewCount * 1.5) * Math.pow(0.5, Math.max(0, s.now - v.lastViewedAt) / (3 * DAY)) + 1;
  return score;
}

/**
 * Deterministic personalised order. Greedy re-rank so the same location pack is not shown back-to-back
 * (diversity) and with a stable tie-break on the catalog order.
 */
export function rankPosts(posts: Post[], s: Signals): Post[] {
  const aff = affinity(posts, s);
  const scored = posts.map((p, i) => ({ p, i, sc: scorePost(p, s, aff) }));
  const out: Post[] = [];
  let last: string | null = null;
  const pool = [...scored].sort((a, b) => b.sc - a.sc || a.i - b.i);
  while (pool.length) {
    let idx = pool.findIndex((x) => x.p.pack.id !== last);
    if (idx < 0) idx = 0;
    const [x] = pool.splice(idx, 1);
    out.push(x.p);
    last = x.p.pack.id;
  }
  return out;
}

/** Human-readable reasons, so personalisation is explainable (and testable). */
export function whyShown(p: Post, s: Signals): string | null {
  const feats = featuresOf(p);
  const hit = s.interests.find((i) => feats.some((f) => f.includes(lc(i))));
  return hit ? `Because you chose “${hit}”` : null;
}
