import type { Stores } from '../db/open';
import type { Repository } from '../db/repository';
import { dayStreak, longestStreak } from '../daily/streak';
import { localDate } from '../daily/journey';
import { journeyById, stopId, JOURNEYS, type JourneyDef } from './journeys';

const KEY = 'pilgrimage.state';

/** One journey's progress: which stops (by location id) are complete, and when it was started. Never shrinks. */
/** completedStopIds holds each completed stop's identity (src/pilgrimage/journeys.ts stopId: its eventId when set, else its locationId). */
export interface JourneyProgress { completedStopIds: string[]; startedAt: number }
export interface PilgrimageState {
  progress: Record<string, JourneyProgress>;
  /** The passport: the first time each location was explored. A location earns one stamp no matter how many journeys revisit it. */
  firstExploredAt: Record<string, number>;
}
const EMPTY: PilgrimageState = { progress: {}, firstExploredAt: {} };

/** Validates a parsed pilgrimage-state blob (e.g. from a library backup), dropping anything unrecognized. */
export function cleanPilgrimageState(raw: unknown): PilgrimageState {
  if (!raw || typeof raw !== 'object') return { progress: {}, firstExploredAt: {} };
  const r = raw as Partial<PilgrimageState>;
  const progress: Record<string, JourneyProgress> = {};
  if (r.progress && typeof r.progress === 'object') {
    for (const [id, p] of Object.entries(r.progress as Record<string, unknown>)) {
      const v = p as Partial<JourneyProgress>;
      if (journeyById(id) && Array.isArray(v?.completedStopIds)) {
        progress[id] = { completedStopIds: [...new Set(v.completedStopIds.filter((x): x is string => typeof x === 'string'))], startedAt: Number(v.startedAt) || Date.now() };
      }
    }
  }
  const firstExploredAt: Record<string, number> = {};
  if (r.firstExploredAt && typeof r.firstExploredAt === 'object') {
    for (const [id, t] of Object.entries(r.firstExploredAt as Record<string, unknown>)) if (typeof t === 'number' && Number.isFinite(t)) firstExploredAt[id] = t;
  }
  return { progress, firstExploredAt };
}

export async function loadPilgrimage(repo: Repository): Promise<PilgrimageState> {
  const raw = await repo.getPref(KEY).catch(() => null);
  if (!raw) return { ...EMPTY };
  try { return cleanPilgrimageState(JSON.parse(raw)); } catch { return { ...EMPTY }; }
}
async function save(repo: Repository, state: PilgrimageState): Promise<void> {
  await repo.setPref(KEY, JSON.stringify(state));
}
/** Overwrites pilgrimage state wholesale, e.g. when restoring a library backup. */
export const savePilgrimage = save;

/** Merges a restored pilgrimage state into the current one: progress only ever grows, and a passport stamp keeps its earliest date. */
export function mergePilgrimage(current: PilgrimageState, incoming: PilgrimageState): PilgrimageState {
  const progress: Record<string, JourneyProgress> = { ...current.progress };
  for (const [id, p] of Object.entries(incoming.progress)) {
    const cur = progress[id];
    progress[id] = cur
      ? { completedStopIds: [...new Set([...cur.completedStopIds, ...p.completedStopIds])], startedAt: Math.min(cur.startedAt, p.startedAt) }
      : p;
  }
  const firstExploredAt: Record<string, number> = { ...current.firstExploredAt };
  for (const [id, t] of Object.entries(incoming.firstExploredAt)) firstExploredAt[id] = firstExploredAt[id] ? Math.min(firstExploredAt[id], t) : t;
  return { progress, firstExploredAt };
}

export function startedJourney(state: PilgrimageState, journeyId: string): JourneyProgress | null {
  return state.progress[journeyId] ?? null;
}
export function journeyCompletion(state: PilgrimageState, journey: JourneyDef): { done: number; total: number; finished: boolean } {
  const p = state.progress[journey.id];
  const done = journey.stops.filter((s) => p?.completedStopIds.includes(stopId(s))).length;
  return { done, total: journey.stops.length, finished: journey.stops.length > 0 && done === journey.stops.length };
}

/** Starts a journey (idempotent) without completing any stop, so "Continue" has something to resume. */
export async function startJourney(repo: Repository, journeyId: string): Promise<PilgrimageState> {
  const state = await loadPilgrimage(repo);
  if (!state.progress[journeyId]) {
    state.progress[journeyId] = { completedStopIds: [], startedAt: Date.now() };
    await save(repo, state);
  }
  return state;
}

/**
 * Marks one stop complete: adds it to the journey's progress (a Set, so replaying a stop never inflates anything),
 * stamps the passport the first time this location is explored by any journey, and counts today as a qualifying
 * Daily Faith day through the SAME streak counter Five Minutes with God uses — never a second, competing counter.
 * `completeDay` only ever sets `completed_at` once (`coalesce`), so this is also safe to call more than once.
 */
export async function completeStop(stores: Stores, journeyId: string, stop: { locationId?: string; eventId?: string }): Promise<PilgrimageState> {
  const state = await loadPilgrimage(stores.repo);
  const key = stopId(stop);
  const p = state.progress[journeyId] ?? { completedStopIds: [], startedAt: Date.now() };
  if (!p.completedStopIds.includes(key)) p.completedStopIds = [...p.completedStopIds, key];
  state.progress[journeyId] = p;
  // Passport stamps are per LOCATION (not per event), so visiting any event at a place stamps that place once.
  // A text-only lesson (item 6) has no location at all, so it must never earn a geographical Passport stamp.
  if (stop.locationId && state.firstExploredAt[stop.locationId] === undefined) state.firstExploredAt[stop.locationId] = Date.now();
  await save(stores.repo, state);
  const today = localDate();
  await stores.library.startDay(today, `pilgrimage:${journeyId}`).catch(() => {});
  await stores.library.completeDay(today).catch(() => {});
  return state;
}

export interface Achievement { id: string; title: string; description: string; earned: boolean }

/**
 * Derived from durable progress (passport stamps, the shared streak history, and finished journeys), never from a
 * separately stored "earned" flag, so an achievement stays earned for as long as that underlying record does —
 * which "Clear data" is the only thing that ever erases, same as every other personal record.
 */
export function computeAchievements(state: PilgrimageState, days: { date: string; completedAt: number | null }[]): Achievement[] {
  const stamps = Object.keys(state.firstExploredAt).length;
  const best = longestStreak(days);
  const finished = (id: string) => { const j = journeyById(id); return !!j && journeyCompletion(state, j).finished; };
  return [
    { id: 'first-steps', title: 'First Steps', description: 'Explore one location.', earned: stamps >= 1 },
    { id: 'faithful-explorer', title: 'Faithful Explorer', description: 'Maintain a seven-day streak.', earned: best >= 7 },
    { id: 'biblical-explorer', title: 'Biblical Explorer', description: 'Explore ten unique locations.', earned: stamps >= 10 },
    { id: 'holy-land-explorer', title: 'Holy Land Explorer', description: 'Explore 25 qualifying Holy Land locations.', earned: stamps >= 25 },
    { id: 'in-his-footsteps', title: 'In His Footsteps', description: 'Complete the Jesus journey.', earned: finished('footsteps-of-jesus') },
    { id: 'following-paul', title: 'Following Paul', description: "Complete Paul's missionary journeys.", earned: finished('pauls-missionary-journeys') },
    { id: 'across-the-bible', title: 'Across the Bible', description: 'Explore 100 unique locations.', earned: stamps >= 100 },
    { id: 'month-of-faith', title: 'Month of Faith', description: 'Maintain a 30-day streak.', earned: best >= 30 },
    { id: 'year-of-faith', title: 'Year of Faith', description: 'Maintain a 365-day streak.', earned: best >= 365 },
  ];
}

const SEEN_KEY = 'pilgrimage.achievementsSeen';

/** Which earned achievements have already had their one-time "reveal" animation shown. Device-only, purely a
 * view-state record (never a second "earned" flag -- `computeAchievements` above stays the single source of
 * truth for what is actually earned); an id here only means "do not re-animate its reveal next time". */
export async function loadSeenAchievements(repo: Repository): Promise<Set<string>> {
  const raw = await repo.getPref(SEEN_KEY).catch(() => null);
  if (!raw) return new Set();
  try { return new Set(JSON.parse(raw).filter((x: unknown): x is string => typeof x === 'string')); } catch { return new Set(); }
}
export async function markAchievementsSeen(repo: Repository, ids: Iterable<string>): Promise<void> {
  const seen = await loadSeenAchievements(repo);
  for (const id of ids) seen.add(id);
  await repo.setPref(SEEN_KEY, JSON.stringify([...seen]));
}

export { JOURNEYS };
export { dayStreak };
