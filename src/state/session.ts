/**
 * UI state that must survive a palette change (which remounts the shell) so switching appearance never
 * resets the feed position, the selected tab or the mute choice. In-memory only; nothing is persisted.
 */
export type TabId = 'home' | 'bible' | 'daily' | 'discover' | 'saved' | 'settings';
/** The three bottom tabs. Discover, Saved and Settings open from Home and keep Home highlighted. */
export const PRIMARY_TABS = ['home', 'bible', 'daily'] as const;
export const primaryOf = (t: TabId): (typeof PRIMARY_TABS)[number] => ((PRIMARY_TABS as readonly string[]).includes(t) ? (t as (typeof PRIMARY_TABS)[number]) : 'home');
export type DailySeg = 'today' | 'prayer' | 'journey';
export type BibleSeg = 'read' | 'notes' | 'highlights' | 'bookmarks';
export type FeedMode = 'discover' | 'chronological';
export const session: {
  tab: TabId; muted: boolean; feedPostId: string | null; dailySeg: DailySeg; bibleSeg: BibleSeg;
  /** Home Reels viewing mode (§10). Survives an appearance remount, like the rest of this object; not written to the
   * database, so it resets to 'discover' on a fresh launch. */
  feedMode: FeedMode;
  /** True once the user has toggled the mode THIS session, so the cross-launch DB value is only used to pick the
   * mode on the very first load of a session, never overriding a choice the user already made after that. */
  feedModeExplicit: boolean;
  /** Set right before leaving the For Your Heart deck for Scripture, Heritage, a reel or a journey; consumed on the next
   * Daily Faith → Today mount so returning restores the exact encouragement card, not just the topic. */
  heartResume: { topicId: string; cardId: string | null } | null;
  /** Set right before "Continue exploring this biblical story" switches to the Journey segment, so it opens that specific
   * journey instead of the journey list. Consumed by JourneyTab on mount. */
  pendingJourneyId: string | null;
  /** Set alongside pendingJourneyId when the specific lesson is already known (a Reel or Scripture passage tied to
   * one canonical event, src/pilgrimage/events.ts) so JourneyTab opens that exact stop instead of the journey
   * overview (item 5: "opening a general journey overview is insufficient when a specific lesson is known"). */
  pendingStopId: string | null;
  /** Set when a saved encouragement card is opened from the Saved screen, so its Back goes to Saved instead of the topic. */
  heartReturnTo: 'saved' | null;
} = { tab: 'home', muted: true, feedPostId: null, dailySeg: 'today', bibleSeg: 'read', feedMode: 'discover', feedModeExplicit: false, heartResume: null, pendingJourneyId: null, pendingStopId: null, heartReturnTo: null };
