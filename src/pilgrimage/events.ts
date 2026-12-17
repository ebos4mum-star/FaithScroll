import { LOCATIONS } from '../data/locations';
import { eraById, type Era } from './eras';
import { JOURNEYS, PUBLISHED_JOURNEYS, type JourneyDef } from './journeys';

/**
 * A biblical event is not the same as a location (§1 of the Walk Through the Bible spec): one place can hold
 * several distinct events (Capernaum: teaching in the synagogue, healing the paralysed man, healing the
 * centurion's servant), and a journey/lesson/Reel should be able to reference the event, not just the place.
 *
 * Still derived entirely from existing approved content, never a duplicate of it (§5: "do not duplicate video
 * files, Bible text, geographical records or historical descriptions; use stable identifiers and reusable
 * references"). Each location's own `scripture` list already is, in effect, a list of its distinct events — a
 * reference plus an original summary of what happens there — so every scripture entry becomes one CanonicalEvent,
 * with no new text authored here. A location's FIRST scripture entry keeps the location's own id as its event id
 * (so every existing `eventById(locationId)` / `journeysForEvent(locationId)` caller, and all stored progress keyed
 * by location id, keep working unchanged); later entries get `${locationId}#${n}` ids, which is how one location
 * exposes multiple addressable events. `locationIds` is an array so an event can later reference 0 locations (a
 * text-only lesson, §11) or more than 1 (an event spanning two places) without a shape change.
 *
 * `chronologyConfidence` reuses each location's own existing `identificationStatus` editorial field rather than
 * inventing a new judgment about how certain the event's placement or date is — it is a direct, honest proxy
 * (the site's identification confidence), not a new historical claim.
 */
export type ChronologyConfidence = 'documented' | 'traditional' | 'disputed' | 'unknown';
export interface CanonicalEvent {
  id: string;
  title: string;
  era: Era | undefined;
  /** Global position across the whole 12-era timeline. Ties (same location, different events) keep scripture order. */
  order: number;
  locationIds: string[];
  scriptureRefs: string[];
  chronologyConfidence: ChronologyConfidence;
}

function eraForLocation(locationId: string): string {
  // Only 'footsteps-of-jesus' has real stops today; everything it touches belongs to Era 9. A location reused by a
  // future published journey in a different era will need an explicit mapping here rather than this fallback.
  return 'jesus';
}

/** The within-era ordering key for a location: its stop index in the fullest published journey that contains it. */
function withinEraOrder(locationId: string): number {
  const fullest = PUBLISHED_JOURNEYS.reduce<JourneyDef | null>((best, j) => (!best || j.stops.length > best.stops.length ? j : best), null);
  const i = fullest?.stops.findIndex((s) => s.locationId === locationId) ?? -1;
  return i >= 0 ? i : Number.MAX_SAFE_INTEGER;
}

export const CANONICAL_EVENTS: CanonicalEvent[] = Object.values(LOCATIONS).flatMap((pack) => {
  const era = eraById(eraForLocation(pack.id));
  const within = withinEraOrder(pack.id);
  const confidence: ChronologyConfidence = pack.identificationStatus ?? 'unknown';
  return pack.scripture.map((s, n) => ({
    id: n === 0 ? pack.id : `${pack.id}#${n}`,
    title: n === 0 ? pack.name : s.summary,
    era,
    order: (era ? era.order : Number.MAX_SAFE_INTEGER) * 10_000 + within * 100 + n,
    locationIds: [pack.id],
    scriptureRefs: [s.reference],
    chronologyConfidence: confidence,
  }));
});

export const eventById = (id: string): CanonicalEvent | undefined => CANONICAL_EVENTS.find((e) => e.id === id);

/** Every canonical event at a given location, in the location's own scripture order (its first is the "general" event). */
export function eventsForLocation(locationId: string): CanonicalEvent[] {
  return CANONICAL_EVENTS.filter((e) => e.locationIds.includes(locationId));
}

/** The chronological sequence of events within one journey, in stop order — the basis for "previous/next event". */
export function eventsForJourney(journey: JourneyDef): CanonicalEvent[] {
  return journey.stops.map((s) => eventById(s.eventId ?? s.locationId)).filter((e): e is CanonicalEvent => !!e);
}

export function adjacentEvents(journey: JourneyDef, eventId: string): { previous: CanonicalEvent | null; next: CanonicalEvent | null } {
  const seq = eventsForJourney(journey);
  const i = seq.findIndex((e) => e.id === eventId);
  if (i < 0) return { previous: null, next: null };
  return { previous: seq[i - 1] ?? null, next: seq[i + 1] ?? null };
}

/** Every published journey that includes this event (by event id) or, for a bare location id, its general event — so a
 * shared event (§5, §12) can list its other journeys. */
export function journeysForEvent(eventId: string): JourneyDef[] {
  return JOURNEYS.filter((j) => j.published && j.stops.some((s) => (s.eventId ?? s.locationId) === eventId));
}

/**
 * The complete chronological timeline: every canonical event, in global `order`. This is the final approved
 * ordering architecture (replacing the earlier "fullest journey's stop order" heuristic, which is now just one
 * input into `order` for locations that have no other chronological signal yet).
 */
export function timeline(): CanonicalEvent[] {
  return [...CANONICAL_EVENTS].sort((a, b) => a.order - b.order);
}

/** A chronological ordering key for one post's location: its event's global order, or null if it has no canonical event. */
export function chronologicalRank(locationId: string): { eraOrder: number; within: number } | null {
  const event = eventById(locationId);
  if (!event?.era) return null;
  return { eraOrder: event.era.order, within: event.order };
}

/**
 * Stable sort of posts into chronological order (§10 "Chronological Reel mode"); ties keep their relative order.
 * Posts whose location has no canonical event are NOT part of the chronological sequence — they are unclassified,
 * not merely "last in it" — so callers must render them as a clearly separate group (e.g. a divider), never as if
 * they were simply the end of the timeline. `chronologicalOrder` still places them last and never drops them, but
 * `isChronological` tells a caller which posts those are.
 */
export function isChronological<P extends { pack: { id: string } }>(post: P): boolean {
  return chronologicalRank(post.pack.id) !== null;
}
export function chronologicalOrder<P extends { pack: { id: string } }>(posts: P[]): P[] {
  return posts
    .map((post, i) => ({ post, i, rank: chronologicalRank(post.pack.id) }))
    .sort((a, b) => {
      if (!a.rank && !b.rank) return a.i - b.i;
      if (!a.rank) return 1;
      if (!b.rank) return -1;
      return a.rank.eraOrder - b.rank.eraOrder || a.rank.within - b.rank.within || a.i - b.i;
    })
    .map((x) => x.post);
}
