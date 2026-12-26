export interface ReminderAdapter {
  requestPermission(): Promise<boolean>;
  /** Cancels only the named reminder, leaving any other identified reminder (e.g. the other of Five Minutes / Encouragement) scheduled. */
  cancelAll(identifier: string): Promise<void>;
  scheduleDaily(hour: number, minute: number, title: string, body: string, identifier: string): Promise<void>;
  /** Cancels every scheduled local notification, identified or not. Only for the one-time legacy migration below. */
  cancelEverything(): Promise<void>;
}

export function parseTime(v: string): { hour: number; minute: number } | null {
  const m = v.trim().match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
  return m ? { hour: Number(m[1]), minute: Number(m[2]) } : null;
}

/** expo-notifications behind an adapter; required lazily so tests and bundles that never schedule stay light. */
export function expoReminderAdapter(): ReminderAdapter {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const N = () => require('expo-notifications');
  return {
    async requestPermission() {
      const n = N();
      const cur = await n.getPermissionsAsync();
      if (cur.granted) return true;
      return !!(await n.requestPermissionsAsync()).granted;
    },
    async cancelAll(identifier) { await N().cancelScheduledNotificationAsync(identifier).catch(() => {}); },
    async scheduleDaily(hour, minute, title, body, identifier) {
      const n = N();
      await n.scheduleNotificationAsync({ identifier, content: { title, body }, trigger: { type: n.SchedulableTriggerInputTypes.DAILY, hour, minute } });
    },
    async cancelEverything() { await N().cancelAllScheduledNotificationsAsync(); },
  };
}

export const FIVE_MINUTES_REMINDER_ID = 'faithscroll.reminder.five-minutes';
export const HEART_REMINDER_ID = 'faithscroll.reminder.encouragement';

/**
 * Enables (or with null disables) one named local daily reminder, identified so Five Minutes with God and the
 * optional For Your Heart encouragement reminder never cancel each other.
 */
export async function applyReminder(adapter: ReminderAdapter, time: string | null, identifier: string = FIVE_MINUTES_REMINDER_ID, title = 'Five Minutes with God', body = 'Your quiet time is ready.'): Promise<{ ok: boolean; reason?: string }> {
  if (!time) { await adapter.cancelAll(identifier); return { ok: true }; }
  const t = parseTime(time);
  if (!t) return { ok: false, reason: 'Use a 24-hour time like 07:30.' }; // invalid input: leaves any existing reminder scheduled
  if (!(await adapter.requestPermission())) return { ok: false, reason: 'Notifications are turned off for FaithScroll in system Settings.' }; // same: nothing cancelled on failure
  await adapter.cancelAll(identifier);
  await adapter.scheduleDaily(t.hour, t.minute, title, body, identifier);
  return { ok: true };
}

/**
 * One-time migration for installs that scheduled a reminder before stable identifiers existed: that old, unidentified
 * notification would never be found (and so never replaced) by the new identified cancelAll, leaving a duplicate
 * alongside any newly-set reminder. Wipes every scheduled notification once, then reapplies whichever reminders the
 * person had actually turned on. Safe to call unconditionally — the caller should still only do it once (checked by
 * a prefs flag), since every call pays the cost of a full reschedule.
 */
export async function migrateLegacyReminders(adapter: ReminderAdapter, saved: { reminder: string | null; heartReminder: string | null }): Promise<void> {
  await adapter.cancelEverything();
  if (saved.reminder) await applyReminder(adapter, saved.reminder, FIVE_MINUTES_REMINDER_ID, 'Five Minutes with God', 'Your quiet time is ready.');
  if (saved.heartReminder) await applyReminder(adapter, saved.heartReminder, HEART_REMINDER_ID, 'For Your Heart', 'A moment of Scripture and encouragement is waiting.');
}

/** Clear-data cancels every local reminder too, so a wiped device never keeps a notification firing for data that no longer exists. */
export async function cancelAllReminders(adapter: ReminderAdapter): Promise<void> {
  await adapter.cancelEverything();
}
