import { LOCATIONS } from '../data/locations';
import { eraById, type Era } from './eras';
import { JOURNEYS, type JourneyDef } from './journeys';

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
