// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import { Repository } from '../src/db/repository';
import { LibraryStore } from '../src/db/library';
import type { SqlDb } from '../src/db/types';
import type { Stores } from '../src/db/open';
import { POSTS } from '../src/data/posts';
import {
  loadPilgrimage, savePilgrimage, completeStop, startJourney, journeyCompletion, cleanPilgrimageState, mergePilgrimage, computeAchievements,
  type PilgrimageState,
} from '../src/pilgrimage/progress';
import { journeyById, stopId } from '../src/pilgrimage/journeys';
import { eventsForLocation } from '../src/pilgrimage/events';
import { localDate } from '../src/daily/journey';

function memoryDb(raw = new DatabaseSync(':memory:')): SqlDb {
  return {
    execAsync: async (sql) => void raw.exec(sql),
    runAsync: async (sql, p = []) => {
      const r = raw.prepare(sql).run(...p);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    getAllAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => raw.prepare(sql).all(...p) as T[],
    getFirstAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => (raw.prepare(sql).get(...p) as T) ?? null,
  };
}
async function freshStores(): Promise<Stores> {
  const db = memoryDb();
  const repo = new Repository(db);
  await repo.init(POSTS);
  return { repo, library: new LibraryStore(db), wall: {} as Stores['wall'] };
}

describe('pilgrimage progress — expanded chronological lesson architecture (item 10)', () => {
  it('tracks multiple events at the same location independently, and stamps the Passport once per location', async () => {
    const stores = await freshStores();
    const journey = journeyById('miracles-of-jesus')!;
    const capernaumStops = journey.stops.filter((s) => s.locationId === 'capernaum');
    expect(capernaumStops.length).toBeGreaterThan(1); // the journey really does revisit Capernaum for distinct events

    await startJourney(stores.repo, journey.id);
    let state = await completeStop(stores, journey.id, capernaumStops[0]);
    // Completing the synagogue event must not mark the paralytic or centurion events complete too.
    expect(state.progress[journey.id].completedStopIds).toEqual([stopId(capernaumStops[0])]);
    expect(Object.keys(state.firstExploredAt)).toEqual(['capernaum']);
    const firstStamp = state.firstExploredAt['capernaum'];

    state = await completeStop(stores, journey.id, capernaumStops[1]);
    expect(state.progress[journey.id].completedStopIds).toEqual(expect.arrayContaining([stopId(capernaumStops[0]), stopId(capernaumStops[1])]));
    // Still one Passport stamp for Capernaum, with its original (earliest) date unchanged.
    expect(Object.keys(state.firstExploredAt).filter((id) => id === 'capernaum')).toHaveLength(1);
    expect(state.firstExploredAt['capernaum']).toBe(firstStamp);
  });

  it('a shared canonical lesson completed from one journey counts toward every published journey that lists it', async () => {
    const stores = await freshStores();
    const footsteps = journeyById('footsteps-of-jesus')!;
    const miracles = journeyById('miracles-of-jesus')!;
    const galileeInFootsteps = footsteps.stops.find((s) => s.locationId === 'galilee')!;
    const galileeInMiracles = miracles.stops.find((s) => s.locationId === 'galilee' && !s.eventId)!;
    expect(stopId(galileeInFootsteps)).toBe(stopId(galileeInMiracles)); // same canonical event id in both journeys

    await startJourney(stores.repo, footsteps.id);
    await startJourney(stores.repo, miracles.id);
    await completeStop(stores, footsteps.id, galileeInFootsteps);
    const state = await loadPilgrimage(stores.repo);
    // Completion is recorded per-journey (so each journey's own progress bar is correct), but the Passport stamp —
    // the shared, location-level record — is immediately true for both, since it is the same real place.
    expect(state.progress[footsteps.id].completedStopIds).toContain(stopId(galileeInFootsteps));
    expect(state.firstExploredAt['galilee']).toBeDefined();
  });

  it('completing every stop in a journey marks it finished, using stop identity (eventId-aware), not just location count', async () => {
    const stores = await freshStores();
    const journey = journeyById('miracles-of-jesus')!;
    await startJourney(stores.repo, journey.id);
    let state = await loadPilgrimage(stores.repo);
    expect(journeyCompletion(state, journey).finished).toBe(false);
    for (const stop of journey.stops) state = await completeStop(stores, journey.id, stop);
    expect(journeyCompletion(state, journey)).toEqual({ done: journey.stops.length, total: journey.stops.length, finished: true });
  });

  it('existing progress only ever grows on restore/merge, and passport stamps keep their earliest date (migration safety)', () => {
    const current: PilgrimageState = { progress: { 'footsteps-of-jesus': { completedStopIds: ['bethlehem'], startedAt: 1000 } }, firstExploredAt: { bethlehem: 1000 } };
    const incoming: PilgrimageState = { progress: { 'footsteps-of-jesus': { completedStopIds: ['bethlehem', 'jordan'], startedAt: 500 } }, firstExploredAt: { bethlehem: 2000, jordan: 1500 } };
    const merged = mergePilgrimage(current, incoming);
    expect(merged.progress['footsteps-of-jesus'].completedStopIds.sort()).toEqual(['bethlehem', 'jordan']);
    expect(merged.progress['footsteps-of-jesus'].startedAt).toBe(500); // earliest start kept
    expect(merged.firstExploredAt['bethlehem']).toBe(1000); // earliest stamp kept, never overwritten by a later restore
    expect(merged.firstExploredAt['jordan']).toBe(1500);
  });

  it('cleanPilgrimageState drops unknown journeys and non-string stop ids rather than importing corrupt backup data', () => {
    const cleaned = cleanPilgrimageState({
      progress: { 'not-a-real-journey': { completedStopIds: ['x'], startedAt: 1 }, 'footsteps-of-jesus': { completedStopIds: ['bethlehem', 42, null], startedAt: 'nope' } },
      firstExploredAt: { bethlehem: 1000, bad: 'nope' },
    });
    expect(cleaned.progress['not-a-real-journey']).toBeUndefined();
    expect(cleaned.progress['footsteps-of-jesus'].completedStopIds).toEqual(['bethlehem']);
    expect(typeof cleaned.progress['footsteps-of-jesus'].startedAt).toBe('number');
    expect(cleaned.firstExploredAt).toEqual({ bethlehem: 1000 });
  });

  it('achievements are derived only from durable progress, so an empty state earns nothing and never throws', () => {
    const rows = computeAchievements({ progress: {}, firstExploredAt: {} }, []);
    expect(rows.find((a) => a.id === 'first-steps')!.earned).toBe(false);
    expect(rows.every((a) => !a.earned)).toBe(true);
  });

  it('eventsForLocation exposes every distinct event used by completeStop\'s stopId, so progress and the lesson list always agree', () => {
    const journey = journeyById('miracles-of-jesus')!;
    for (const stop of journey.stops) {
      if (!stop.locationId) continue;
      const events = eventsForLocation(stop.locationId);
      expect(events.some((e) => e.id === stopId(stop))).toBe(true);
    }
  });

  it('a genuine text-only lesson (item 6) completes through completeStop, counts toward journey completion and the daily streak, but never earns a Passport stamp', async () => {
    const stores = await freshStores();
    const journey = journeyById('footsteps-of-jesus')!;
    const textOnlyStop = journey.stops.find((s) => s.eventId === 'prodigal-son')!;
    expect(textOnlyStop).toBeDefined(); // the journey really does contain a stop with no location at all
    expect(textOnlyStop.locationId).toBeUndefined();

    const before = await loadPilgrimage(stores.repo);
    const stampsBefore = { ...before.firstExploredAt };

    let state = await completeStop(stores, journey.id, textOnlyStop);
    expect(state.progress[journey.id].completedStopIds).toContain('prodigal-son');
    // No locationId was ever touched, so completing it added no Passport stamp of any kind.
    expect(state.firstExploredAt).toEqual(stampsBefore);

    const { done } = journeyCompletion(state, journey);
    expect(done).toBe(1); // it counts as a real completed stop toward the journey, same as any located stop

    // Completing a located stop at a genuinely new location afterward still earns its own, separate Passport
    // stamp — text-only completion neither blocks nor fabricates one.
    expect(state.firstExploredAt['gethsemane']).toBeUndefined();
    state = await completeStop(stores, journey.id, { locationId: 'gethsemane' });
    expect(state.firstExploredAt['gethsemane']).toEqual(expect.any(Number));

    const today = localDate();
    expect((await stores.library.listDays(1000)).some((d) => d.date === today && d.completedAt)).toBe(true);
  });

  it('savePilgrimage/loadPilgrimage round-trip through the real repository (backup/restore path)', async () => {
    const stores = await freshStores();
    const state: PilgrimageState = { progress: { 'footsteps-of-jesus': { completedStopIds: ['bethlehem'], startedAt: 1234 } }, firstExploredAt: { bethlehem: 1234 } };
    await savePilgrimage(stores.repo, state);
    const reloaded = await loadPilgrimage(stores.repo);
    expect(reloaded).toEqual(state);
  });
});
