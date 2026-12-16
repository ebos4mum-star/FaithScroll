import { isWiping } from '../web/wipeState';
import type { Repository } from '../db/repository';

/** Viewing progress: the post the viewer was on. Kept on this device only. */
export const FEED_POSITION_PREF = 'p6.feedPost';
const LS_KEY = 'faithscroll.feedPost.v1';

/**
 * On the web the database is a periodic snapshot, so a closed or reloaded tab could lose the last second of progress.
 * A synchronous localStorage copy makes the position durable immediately; the database copy is the source on phones.
 */
export function savePosition(repo: Repository | null, postId: string): void {
  if (isWiping()) return; // personal data is being cleared
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(LS_KEY, postId); } catch { /* storage blocked */ }
  void repo?.setPref(FEED_POSITION_PREF, postId).catch(() => {});
}
export async function loadPosition(repo: Repository): Promise<string | null> {
  try { const v = typeof localStorage !== 'undefined' ? localStorage.getItem(LS_KEY) : null; if (v) return v; } catch { /* ignore */ }
  return (await repo.getPref(FEED_POSITION_PREF).catch(() => null)) || null;
}
/** The first-run swipe cue is remembered in the on-device preferences, which "Clear data" erases with everything else. */
export const SWIPE_HINT_PREF = 'p6.swipeHint';
export function clearPosition(): void { try { if (typeof localStorage !== 'undefined') localStorage.removeItem(LS_KEY); } catch { /* ignore */ } }
