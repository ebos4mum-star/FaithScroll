/**
 * UI state that must survive a palette change (which remounts the shell) so switching appearance never
 * resets the feed position, the selected tab or the mute choice. In-memory only; nothing is persisted.
 */
export type TabId = 'home' | 'discover' | 'prayer' | 'daily' | 'profile';
export const session: { tab: TabId; muted: boolean; feedPostId: string | null; profileSection: string } = { tab: 'home', muted: true, feedPostId: null, profileSection: 'menu' };
