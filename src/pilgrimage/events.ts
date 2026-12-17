import { LOCATIONS } from '../data/locations';
import { eraById, type Era } from './eras';
import { JOURNEYS, PUBLISHED_JOURNEYS, type JourneyDef } from './journeys';

/**
 * A canonical biblical event, derived from existing approved content — never a duplicate of it (§5 of the spec:
 * "do not duplicate video files, Bible text, geographical records or historical descriptions; use stable
 * identifiers and reusable references"). Today every event maps to exactly one existing LocationPack, one id each,
 * because that is the only content that exists; §11 ("events without geographical footage") is deliberately not
 * modeled yet — introducing it requires new text content, which is editorial work, not an architecture change.
 */
export interface CanonicalEvent {
  id: string;
  title: string;
  era: Era | undefined;
  locationIds: string[];
  scriptureRefs: string[];
}

function eraForLocation(locationId: string): string {
  // Only 'footsteps-of-jesus' has real stops today; everything it touches belongs to Era 9. A location reused by a
  // future published journey in a different era will need an explicit mapping here rather than this fallback.
  return 'jesus';
}

export const CANONICAL_EVENTS: CanonicalEvent[] = Object.values(LOCATIONS).map((pack) => ({
  id: pack.id,
  title: pack.name,
  era: eraById(eraForLocation(pack.id)),
  locationIds: [pack.id],
  scriptureRefs: pack.scripture.map((s) => s.reference),
}));

export const eventById = (id: string): CanonicalEvent | undefined => CANONICAL_EVENTS.find((e) => e.id === id);

/** The chronological sequence of events within one journey, in stop order — the basis for "previous/next event". */
export function eventsForJourney(journey: JourneyDef): CanonicalEvent[] {
  return journey.stops.map((s) => eventById(s.locationId)).filter((e): e is CanonicalEvent => !!e);
}

export function adjacentEvents(journey: JourneyDef, eventId: string): { previous: CanonicalEvent | null; next: CanonicalEvent | null } {
  const seq = eventsForJourney(journey);
  const i = seq.findIndex((e) => e.id === eventId);
  if (i < 0) return { previous: null, next: null };
  return { previous: seq[i - 1] ?? null, next: seq[i + 1] ?? null };
}

/** Every published journey that includes this event, so a shared event (§5, §12) can list its other journeys. */
export function journeysForEvent(eventId: string): JourneyDef[] {
  return JOURNEYS.filter((j) => j.published && j.stops.some((s) => s.locationId === eventId));
}

/**
 * A chronological ordering key for one post's location: its era, and its position within the fullest published
 * journey that includes it (today, 'footsteps-of-jesus' has every era-9 stop, so it is the narrative tiebreak for
 * that era). A post whose location has no canonical event sorts after everything that does, keeping its original
 * relative order — never dropped, just unordered within the chronology (§11: "events without geographical footage").
 */
export function chronologicalRank(locationId: string): { eraOrder: number; within: number } | null {
  const event = eventById(locationId);
  if (!event?.era) return null;
  const fullest = PUBLISHED_JOURNEYS.reduce<JourneyDef | null>((best, j) => (!best || j.stops.length > best.stops.length ? j : best), null);
  const within = fullest?.stops.findIndex((s) => s.locationId === locationId) ?? -1;
  return { eraOrder: event.era.order, within: within >= 0 ? within : Number.MAX_SAFE_INTEGER };
}

/** Stable sort of posts into chronological order (§10 "Chronological Reel mode"); ties and unranked posts keep their relative order. */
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
