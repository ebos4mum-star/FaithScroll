import { isWiping } from '../web/wipeState';
import type { Repository } from '../db/repository';

/** Viewing progress: the post the viewer was on. Kept on this device only. */
export const FEED_POSITION_PREF = 'p6.feedPost';
const LS_KEY = 'faithscroll.feedPost.v1';

/**
 * Discover and Chronological (§10, §4 of the "complete the spec" follow-up: "maintain independent viewing
 * positions for Discover and Chronological modes") are tracked as two separate positions, each by the post's own
 * stable id (never a list index, which shifts whenever ranking or chronology recomputes) — plus which mode was
 * last selected, so relaunching the app resumes the same mode, not always Discover.
 */
export type FeedMode = 'discover' | 'chronological';
export const FEED_MODE_PREF = 'p6.feedMode';
const modeKey = (mode: FeedMode) => (mode === 'chronological' ? `${FEED_POSITION_PREF}.chrono` : FEED_POSITION_PREF);
const modeLsKey = (mode: FeedMode) => (mode === 'chronological' ? `${LS_KEY}.chrono` : LS_KEY);

/**
 * On the web the database is a periodic snapshot, so a closed or reloaded tab could lose the last second of progress.
 * A synchronous localStorage copy makes the position durable immediately; the database copy is the source on phones.
 */
export function savePosition(repo: Repository | null, postId: string, mode: FeedMode = 'discover'): void {
  if (isWiping()) return; // personal data is being cleared
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(modeLsKey(mode), postId); } catch { /* storage blocked */ }
  void repo?.setPref(modeKey(mode), postId).catch(() => {});
}
export async function loadPosition(repo: Repository, mode: FeedMode = 'discover'): Promise<string | null> {
  try { const v = typeof localStorage !== 'undefined' ? localStorage.getItem(modeLsKey(mode)) : null; if (v) return v; } catch { /* ignore */ }
  return (await repo.getPref(modeKey(mode)).catch(() => null)) || null;
}
export function saveFeedMode(repo: Repository | null, mode: FeedMode): void {
  if (isWiping()) return;
  void repo?.setPref(FEED_MODE_PREF, mode).catch(() => {});
}
export async function loadFeedMode(repo: Repository): Promise<FeedMode> {
  const v = await repo.getPref(FEED_MODE_PREF).catch(() => null);
  return v === 'chronological' ? 'chronological' : 'discover';
}
/** The first-run swipe cue is remembered in the on-device preferences, which "Clear data" erases with everything else. */
export const SWIPE_HINT_PREF = 'p6.swipeHint';
export function clearPosition(): void {
  try { if (typeof localStorage !== 'undefined') { localStorage.removeItem(LS_KEY); localStorage.removeItem(modeLsKey('chronological')); } } catch { /* ignore */ }
}
