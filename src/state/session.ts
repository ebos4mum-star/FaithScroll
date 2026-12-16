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
export const session: { tab: TabId; muted: boolean; feedPostId: string | null; dailySeg: DailySeg; bibleSeg: BibleSeg } = { tab: 'home', muted: true, feedPostId: null, dailySeg: 'today', bibleSeg: 'read' };
