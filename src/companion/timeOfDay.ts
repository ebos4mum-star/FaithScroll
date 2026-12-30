import type { RitualPhase } from '../daily/path/types';

/**
 * The real device-clock bucketing the Spiritual Companion sanctuary uses to pick a time-of-day palette —
 * identical to the bucketing `DailyFaithScreen.tsx` already computes inline for the Daily Faith journey path
 * (night below 5, morning below 11, afternoon below 17, evening below 21, else night), extracted here as one
 * small shared helper so the sanctuary's world never drifts from Daily Faith's. `DailyFaithScreen.tsx` itself
 * is out of scope for this change and still computes its own copy inline; this helper exists only so nothing
 * *else* re-derives slightly different bucketing logic a third time.
 */
export function ritualPhase(now: Date = new Date()): RitualPhase {
  const hour = now.getHours();
  return hour < 5 ? 'night' : hour < 11 ? 'morning' : hour < 17 ? 'afternoon' : hour < 21 ? 'evening' : 'night';
}
