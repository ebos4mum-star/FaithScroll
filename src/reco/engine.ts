import type { Post } from '../types';
import { creatorKey } from '../community/creator';
import { isFullViewportEligible, isSupplementary } from '../media/classification';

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
  /** Posts the user said they are not interested in: hidden, and similar posts are down-weighted. */
  dismissed: Set<string>;
  /** Followed creator keys ("provider:handle"). */
  following: Set<string>;
}

export const emptySignals = (now = Date.now()): Signals => ({ interests: [], language: 'en', liked: new Set(), saved: new Set(), notedPosts: new Set(), views: {}, now, dismissed: new Set(), following: new Set() });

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
    if (s.dismissed.has(p.id)) w -= 3;
    if (s.liked.has(p.id)) w += 3;
    if (s.saved.has(p.id)) w += 4;
    if (s.notedPosts.has(p.id)) w += 4;
    const v = s.views[p.id];
    if (v) w += Math.min(v.viewCount, 3) * Math.pow(0.5, Math.max(0, s.now - v.lastViewedAt) / (14 * DAY));
    if (w === 0) continue;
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
  score += learned >= 0 ? Math.min(10, Math.log2(1 + learned) * 2) : Math.max(-6, learned);
  if (s.following.has(creatorKey(p))) score += 4;
  if (p.pack.language !== s.language) score -= 6;
  const v = s.views[p.id];
  if (!v) score += 2; // novelty
  else score -= Math.min(6, v.viewCount * 1.5) * Math.pow(0.5, Math.max(0, s.now - v.lastViewedAt) / (3 * DAY)) + 1;
  if (p.featured) score += 6; // editors can feature a post (dashboard)
  // Video classification §2: "Prioritize approved vertical geographical footage in the primary Reel feed." /
  // "Landscape documentaries and talking-head videos should primarily be supplementary content within Heritage
  // and study lessons [not the primary feed]." A fixed, modest nudge — large enough to matter in ranking,
  // never so large it could override a strong personal affinity or featured status above.
  if (isFullViewportEligible(p)) score += 3;
  else if (isSupplementary(p)) score -= 5;
  return score;
}

/**
 * Deterministic personalised order. Greedy re-rank so the same location pack, the same country and the
 * same creator are each not shown back-to-back (variety), with a stable tie-break on the catalog order.
 * Constraints relax in order (pack+creator+country, then pack+creator, then pack alone, then none) so the
 * feed never starves just because, say, every remaining post happens to share a creator.
 */
export function rankPosts(allPosts: Post[], s: Signals): Post[] {
  const posts = allPosts.filter((p) => !s.dismissed.has(p.id));
  const aff = affinity(allPosts, s);
  const scored = posts.map((p, i) => ({ p, i, sc: scorePost(p, s, aff) }));
  const out: Post[] = [];
  let hasLast = false;
  let lastPack = '';
  let lastCreator = '';
  let lastCountry = '';
  const pool = [...scored].sort((a, b) => b.sc - a.sc || (a.p.rank ?? 1e9) - (b.p.rank ?? 1e9) || a.i - b.i);
  while (pool.length) {
    const notPack = (x: (typeof pool)[number]) => !hasLast || x.p.pack.id !== lastPack;
    const notCreator = (x: (typeof pool)[number]) => !hasLast || creatorKey(x.p) !== lastCreator;
    const notCountry = (x: (typeof pool)[number]) => !hasLast || (x.p.pack.country ?? '') !== lastCountry;
    let idx = pool.findIndex((x) => notPack(x) && notCreator(x) && notCountry(x));
    if (idx < 0) idx = pool.findIndex((x) => notPack(x) && notCreator(x));
    if (idx < 0) idx = pool.findIndex(notPack);
    if (idx < 0) idx = 0;
    const [x] = pool.splice(idx, 1);
    out.push(x.p);
    hasLast = true;
    lastPack = x.p.pack.id;
    lastCreator = creatorKey(x.p);
    lastCountry = x.p.pack.country ?? '';
  }
  return out;
}

/** Human-readable reasons, so personalisation is explainable (and testable). */
export function whyShown(p: Post, s: Signals): string | null {
  const feats = featuresOf(p);
  const hit = s.interests.find((i) => feats.some((f) => f.includes(lc(i))));
  return hit ? `Because you chose “${hit}”` : null;
}

/** "More like this": same story, shared people/topics/category, same creator. Deterministic. */
export function relatedPosts(post: Post, all: Post[], limit = 8): Post[] {
  const k = post.pack;
  return all
    .filter((p) => p.id !== post.id)
    .map((p, i) => {
      const q = p.pack;
      let sc = 0;
      if (q.id === k.id) sc += 5;
      sc += 2 * q.characters.filter((c) => k.characters.includes(c)).length;
      sc += 1.5 * q.topics.filter((t) => k.topics.includes(t)).length;
      if (q.category === k.category) sc += 1;
      if (creatorKey(p) === creatorKey(post)) sc += 2;
      return { p, i, sc };
    })
    .filter((x) => x.sc > 0)
    .sort((a, b) => b.sc - a.sc || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.p);
}
