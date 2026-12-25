import { capsuleReminderId, cancelCapsuleReminder, scheduleCapsuleReminder, type CapsuleReminderAdapter } from '../src/capsule/reminders';

function fakeAdapter(opts: { granted?: boolean } = {}): CapsuleReminderAdapter & { scheduled: { date: Date; title: string; body: string; identifier: string }[]; cancelled: string[] } {
  const scheduled: { date: Date; title: string; body: string; identifier: string }[] = [];
  const cancelled: string[] = [];
  return {
    scheduled, cancelled,
    async requestPermission() { return opts.granted ?? true; },
    async scheduleAt(date, title, body, identifier) { scheduled.push({ date, title, body, identifier }); },
    async cancel(identifier) { cancelled.push(identifier); },
  };
}

describe('Spiritual Time Capsule: optional revisit reminders', () => {
  it('schedules a reminder for a future unlock date, with a stable per-capsule identifier', async () => {
    const adapter = fakeAdapter();
    const unlockAt = Date.now() + 1000 * 60 * 60 * 24 * 30;
    const result = await scheduleCapsuleReminder(adapter, 'capsule-1', unlockAt);
    expect(result.ok).toBe(true);
    expect(adapter.scheduled).toHaveLength(1);
    expect(adapter.scheduled[0].identifier).toBe(capsuleReminderId('capsule-1'));
    expect(adapter.scheduled[0].date.getTime()).toBe(unlockAt);
  });

  it('never leaks the capsule title or letter content -- notification text is always the same neutral copy', async () => {
    const adapter = fakeAdapter();
    await scheduleCapsuleReminder(adapter, 'capsule-2', Date.now() + 10000);
    expect(adapter.scheduled[0].title).not.toMatch(/capsule-2/);
    expect(adapter.scheduled[0].body).toBe('A Spiritual Time Capsule is ready to open.');
    expect(adapter.scheduled[0].title).toBe('Spiritual Time Capsule');
  });

  it('refuses to schedule for a past or present unlock date, without throwing', async () => {
    const adapter = fakeAdapter();
    const past = await scheduleCapsuleReminder(adapter, 'capsule-3', Date.now() - 1000);
    const present = await scheduleCapsuleReminder(adapter, 'capsule-4', Date.now(), Date.now());
    expect(past.ok).toBe(false);
    expect(present.ok).toBe(false);
    expect(adapter.scheduled).toHaveLength(0);
  });

  it('returns ok:false, never throws, when notification permission is denied -- the capsule itself is never blocked by this', async () => {
    const adapter = fakeAdapter({ granted: false });
    const result = await scheduleCapsuleReminder(adapter, 'capsule-5', Date.now() + 10000);
    expect(result.ok).toBe(false);
    expect(result.reason).toMatch(/Notifications are turned off/);
    expect(adapter.scheduled).toHaveLength(0);
  });

  it('cancelCapsuleReminder cancels only that capsule\'s own identifier', async () => {
    const adapter = fakeAdapter();
    await cancelCapsuleReminder(adapter, 'capsule-6');
    expect(adapter.cancelled).toEqual([capsuleReminderId('capsule-6')]);
  });

  it('cancelling a capsule with no reminder ever scheduled is a safe no-op (no throw)', async () => {
    const adapter = fakeAdapter();
    await expect(cancelCapsuleReminder(adapter, 'never-scheduled')).resolves.toBeUndefined();
  });
});
