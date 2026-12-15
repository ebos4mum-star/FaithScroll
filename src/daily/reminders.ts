export interface ReminderAdapter {
  requestPermission(): Promise<boolean>;
  cancelAll(): Promise<void>;
  scheduleDaily(hour: number, minute: number, title: string, body: string): Promise<void>;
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
    async cancelAll() { await N().cancelAllScheduledNotificationsAsync(); },
    async scheduleDaily(hour, minute, title, body) {
      const n = N();
      await n.scheduleNotificationAsync({ content: { title, body }, trigger: { type: n.SchedulableTriggerInputTypes.DAILY, hour, minute } });
    },
  };
}

/** Enables (or with null disables) the single local daily reminder. All on-device; no push server. */
export async function applyReminder(adapter: ReminderAdapter, time: string | null): Promise<{ ok: boolean; reason?: string }> {
  await adapter.cancelAll();
  if (!time) return { ok: true };
  const t = parseTime(time);
  if (!t) return { ok: false, reason: 'Use a 24-hour time like 07:30.' };
  if (!(await adapter.requestPermission())) return { ok: false, reason: 'Notifications are turned off for FaithScroll in system Settings.' };
  await adapter.scheduleDaily(t.hour, t.minute, 'Five Minutes with God', 'Your quiet time is ready.');
  return { ok: true };
}
