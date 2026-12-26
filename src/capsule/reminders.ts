/**
 * Optional, free, local-only revisit reminders for Spiritual Time Capsule (docs/32 round 2, item 7).
 * Mirrors `src/daily/reminders.ts`'s own adapter pattern exactly (a thin interface over a lazily-required
 * `expo-notifications`, so tests and bundles that never schedule a reminder stay light) rather than
 * inventing a second notification system. Unlike Five Minutes with God's *daily, recurring* reminder, a
 * capsule's reminder is a one-time, date-specific trigger: it fires once, on the capsule's own unlock date,
 * and is never rescheduled by this module itself.
 *
 * Content is deliberately neutral -- title and body never name the capsule or quote its letter -- because a
 * device lock screen is not a private place, and a sealed capsule's whole point is that its content stays
 * unread until its owner chooses to open it themselves inside the app.
 */
export interface CapsuleReminderAdapter {
  requestPermission(): Promise<boolean>;
  scheduleAt(date: Date, title: string, body: string, identifier: string): Promise<void>;
  cancel(identifier: string): Promise<void>;
}

/** expo-notifications behind the same adapter shape, required lazily. */
export function expoCapsuleReminderAdapter(): CapsuleReminderAdapter {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const N = () => require('expo-notifications');
  return {
    async requestPermission() {
      const n = N();
      const cur = await n.getPermissionsAsync();
      if (cur.granted) return true;
      return !!(await n.requestPermissionsAsync()).granted;
    },
    async scheduleAt(date, title, body, identifier) {
      const n = N();
      await n.scheduleNotificationAsync({ identifier, content: { title, body }, trigger: { type: n.SchedulableTriggerInputTypes.DATE, date } });
    },
    async cancel(identifier) { await N().cancelScheduledNotificationAsync(identifier).catch(() => {}); },
  };
}

/** Stable, per-capsule identifier so cancelling one capsule's reminder never touches another's. */
export const capsuleReminderId = (uid: string): string => `faithscroll.reminder.capsule.${uid}`;

const NEUTRAL_TITLE = 'Spiritual Time Capsule';
const NEUTRAL_BODY = 'A Spiritual Time Capsule is ready to open.';

/**
 * Schedules a capsule's optional revisit reminder. Never throws, never blocks sealing/opening/deleting a
 * capsule: a denied permission or a past-dated unlock both simply result in no reminder being scheduled
 * (`{ ok: false }`), which the caller treats as informational, not an error to surface as a failure of the
 * capsule itself -- "no dependence on notification permissions for accessing the feature" (docs/32).
 */
export async function scheduleCapsuleReminder(adapter: CapsuleReminderAdapter, uid: string, unlockAt: number, now: number = Date.now()): Promise<{ ok: boolean; reason?: string }> {
  if (unlockAt <= now) return { ok: false, reason: 'Unlock date is not in the future.' };
  if (!(await adapter.requestPermission())) return { ok: false, reason: 'Notifications are turned off for FaithScroll in system Settings.' };
  await adapter.scheduleAt(new Date(unlockAt), NEUTRAL_TITLE, NEUTRAL_BODY, capsuleReminderId(uid));
  return { ok: true };
}

/** Cancels a capsule's reminder, if one was ever scheduled. Safe to call unconditionally -- a capsule with
 * no reminder scheduled simply has nothing to cancel (the adapter's own `cancel` already no-ops on a miss). */
export async function cancelCapsuleReminder(adapter: CapsuleReminderAdapter, uid: string): Promise<void> {
  await adapter.cancel(capsuleReminderId(uid));
}
