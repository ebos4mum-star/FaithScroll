import { localDate } from './journey';

const shift = (date: string, days: number): string => {
  const [y, m, d] = date.split('-').map(Number);
  return localDate(new Date(y, m - 1, d + days, 12)); // noon: safe across daylight-saving changes
};

/**
 * Days in a row with a completed Five Minutes journey, from the existing progress records. Today not being finished yet does not break the streak
 * (it counts up to yesterday until today ends); a missed day simply starts the count again. Nothing is ever lost or locked.
 */
export function dayStreak(days: { date: string; completedAt: number | null }[], today: string): { current: number; doneToday: boolean; total: number } {
  const done = new Set(days.filter((d) => d.completedAt).map((d) => d.date));
  const doneToday = done.has(today);
  let cursor = doneToday ? today : shift(today, -1);
  let n = 0;
  while (done.has(cursor)) { n++; cursor = shift(cursor, -1); }
  return { current: n, doneToday, total: done.size };
}

/**
 * The longest unbroken run of completed days ever recorded, independent of today. Permanent: it only grows as more
 * days are completed, and a missed day never reduces it (used so an achievement like "Month of Faith" stays earned).
 */
export function longestStreak(days: { date: string; completedAt: number | null }[]): number {
  const dates = [...new Set(days.filter((d) => d.completedAt).map((d) => d.date))].sort();
  let best = 0, run = 0, prev: string | null = null;
  for (const d of dates) {
    run = prev && shift(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}
