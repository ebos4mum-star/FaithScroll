import type { Post } from '../types';
import type { CommunityService } from '../community/types';

const TTL_MS = 10 * 60_000;
let cache: { at: number; ids: Set<string> } | null = null;

/** Posts that moderators put on hold after a report. Public ids only; fails open (nothing hidden) when offline or no backend. */
export async function heldPostIds(community: CommunityService, now = Date.now()): Promise<Set<string>> {
  if (community.status !== 'ready') return new Set();
  if (cache && now - cache.at < TTL_MS) return cache.ids;
  try {
    const ids = new Set(await community.catalogHeld());
    cache = { at: now, ids };
    return ids;
  } catch { return cache?.ids ?? new Set(); }
}
export async function withoutHeld(posts: Post[], community: CommunityService, now?: number): Promise<Post[]> {
  const held = await heldPostIds(community, now);
  return held.size ? posts.filter((p) => !held.has(p.id)) : posts;
}
export function resetHoldsCache() { cache = null; }
