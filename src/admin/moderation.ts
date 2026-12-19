/** Pure rules for the moderator console (admin/moderation.ts). The database enforces the same rules; this only decides what to offer. */
import type { ModRole, QueueItem } from '../community/types';

export type ModActionId = 'dismiss' | 'hide' | 'remove' | 'restore' | 'warn' | 'mute' | 'ban' | 'reveal' | 'mark_post';
export interface ModAction { id: ModActionId; label: string; reasonMin: number; adminOnly?: boolean; danger?: boolean; help?: string }

const A: Record<ModActionId, ModAction> = {
  dismiss: { id: 'dismiss', label: 'Dismiss report', reasonMin: 0, help: 'No violation found.' },
  hide: { id: 'hide', label: 'Hide content', reasonMin: 3, help: 'Hidden from everyone but its author and moderators. Reversible.' },
  remove: { id: 'remove', label: 'Remove content', reasonMin: 3, danger: true, help: 'Removed from public view; can still be restored from the Hidden tab.' },
  restore: { id: 'restore', label: 'Restore content', reasonMin: 3 },
  warn: { id: 'warn', label: 'Warn author', reasonMin: 3, help: 'An in-app notice; recorded in the audit log.' },
  mute: { id: 'mute', label: 'Mute author for 7 days', reasonMin: 3, help: 'They cannot post, comment or respond. Moderators may mute for up to 30 days.' },
  ban: { id: 'ban', label: 'Ban author', reasonMin: 3, adminOnly: true, danger: true, help: 'Permanent until lifted. Admin only.' },
  reveal: { id: 'reveal', label: 'Reveal anonymous author', reasonMin: 10, adminOnly: true, danger: true, help: 'Admin only. Needs a written reason and is permanently logged.' },
  mark_post: { id: 'mark_post', label: 'Hold post (hide from the app)', reasonMin: 3, help: 'Apps stop showing this catalog post within about 10 minutes. Reversible from the Hidden tab; withdraw it permanently with the content dashboard.' },
};

/** What a person with `role` may do with a queue item. Anonymous authors are never listed, so author actions use the report itself. */
export function actionsFor(role: ModRole, item: Pick<QueueItem, 'targetType' | 'targetState' | 'targetAuthor'>): ModAction[] {
  if (!role) return [];
  const out: ModAction[] = [A.dismiss];
  const content = item.targetType === 'comment' || item.targetType === 'prayer_request' || item.targetType === 'prayer_response';
  if (item.targetType === 'post') out.push(A.mark_post);
  if (content) {
    if (item.targetState === 'hidden' || item.targetState === 'removed') out.push(A.restore);
    if (item.targetState !== 'hidden') out.push(A.hide);
    if (item.targetState !== 'removed') out.push(A.remove);
  }
  if (content || item.targetType === 'user') { out.push(A.mute); out.push(A.ban); }
  if (item.targetAuthor) out.push(A.warn);
  if (item.targetType === 'prayer_request') out.push(A.reveal);
  return out.filter((a) => !a.adminOnly || role === 'admin');
}

export function validateReason(a: ModAction, reason: string): string | null {
  const n = reason.trim().length;
  return n >= a.reasonMin ? null : a.reasonMin >= 10 ? `Give a written reason of at least ${a.reasonMin} characters.` : 'Give a short reason; it is recorded in the audit log.';
}

export const ACTION_LABEL: Record<string, string> = {
  set_hidden: 'Hid content', set_removed: 'Removed content', set_visible: 'Restored content', warn: 'Warned user', muted: 'Muted user', banned: 'Banned user',
  lift_restrictions: 'Lifted restrictions', reveal_author: 'Revealed anonymous author', report_dismiss: 'Dismissed report', report_hide: 'Report → hid content',
  report_remove: 'Report → removed content', report_mute_user: 'Report → muted user', report_ban_user: 'Report → banned user',
};
export const describeAction = (a: string) => ACTION_LABEL[a] ?? a.replace(/_/g, ' ');

/** The dashboard accepts only genuine Supabase project URLs, so a pasted look-alike address can never receive a moderator's sign-in. */
export function validateProjectUrl(raw: string): string | null {
  const t = raw.trim().replace(/\/+$/, '');
  return /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(t) ? t : null;
}
