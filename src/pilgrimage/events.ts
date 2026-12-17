import { LOCATIONS } from '../data/locations';
import { eraById, type Era } from './eras';
import { JOURNEYS, PUBLISHED_JOURNEYS, stopId as stopIdOf, type JourneyDef } from './journeys';

/**
 * A biblical event is not the same as a location (item 1/§1 of the Walk Through the Bible spec): one place can hold
 * several distinct events (Capernaum: teaching in the synagogue, healing the paralysed man, healing the
 * centurion's servant), and a journey/lesson/Reel should be able to reference the event, not just the place.
 *
 * Still derived entirely from existing approved content, never a duplicate of it (§5: "do not duplicate video
 * files, Bible text, geographical records or historical descriptions; use stable identifiers and reusable
 * references"). Each location's own `scripture` list already is, in effect, a list of its distinct events — a
 * reference plus an original summary of what happens there — so every scripture entry becomes part of a
 * CanonicalEvent, with no new text authored here.
 *
 * Event identity (item 3 — durable, semantic, order-independent ids):
 * - A scripture entry's OWN `eventId` (src/types.ts ScriptureRef.eventId, set in src/data/locations.ts) is the
 *   event's real id when present — a stable, human-readable slug (e.g. "capernaum.paralytic") that survives the
 *   entries being reordered or another inserted between them, unlike a positional id.
 * - Entries that SHARE an `eventId` describe the SAME historical event (e.g. parallel Gospel accounts of one
 *   moment, or a narrative event plus a thematic/supporting reflection on it) and are merged into ONE
 *   CanonicalEvent with multiple `scriptureRefs` — never split into separate events just because they are
 *   separate verses (item 3: "do not assume every Scripture reference represents a different historical event").
 * - An entry with no `eventId` falls back to `${locationId}#${index}` EXCEPT the location's first entry, which
 *   always resolves to the bare location id itself. That is deliberate backward compatibility: every existing
 *   `eventById(locationId)` / `journeysForEvent(locationId)` caller, and all progress already stored keyed by
 *   location id, keep resolving to exactly the same event they always did.
 *
 * `locationIds` is an array so an event can reference 0 locations (a text-only lesson, item 6) or more than 1
 * (an event spanning two places) without a shape change.
 */
export type ChronologyConfidence =
  /** Narrated in Scripture's own sequence (e.g. one Gospel's ordered account); not a claim about calendar dates. */
  | 'scriptural-order'
  /** Placement is widely supported by historical/archaeological scholarship, independent of the narrative order alone. */
  | 'historically-supported'
  /** A reasonable but not firmly established placement (e.g. relative ordering inferred, not directly stated). */
  | 'approximate'
  /** Real scholarly disagreement exists about when/where this belongs in the timeline. */
  | 'uncertain';
export interface CanonicalEvent {
  id: string;
  title: string;
  era: Era | undefined;
  /** Global position across the whole 12-era timeline. Ties keep scripture/source order. */
  order: number;
  locationIds: string[];
  scriptureRefs: string[];
  /** An original one-line summary of the event's teaching/content, in the same voice as a location's own scripture
   * summaries — used by a text-only lesson (item 6, `locationIds: []`) in place of a LocationPack's story/reflection,
   * since there is no pack to supply that text. Optional for a located event, which already has pack.story etc. */
  summary?: string;
  /** An original reflection question for a text-only lesson (item 6), in place of a LocationPack's `reflection`. */
  reflection?: string;
  /**
   * How confidently this event's PLACE in the chronology is known — a distinct judgment from how confidently its
   * GEOGRAPHICAL site is identified (see `locationConfidence`). A well-attested site can still have an uncertain
   * chronological position (e.g. the general order of Gospel episodes is debated among harmonies even where the
   * site itself is well attested), and a disputed site can belong to a chronologically certain event (Scripture
   * states the sequence plainly even if the exact spot is contested). Item 4: "do not use a site's identification
   * status as a substitute for chronological confidence."
   */
  chronologyConfidence: ChronologyConfidence;
  /** How confidently each of `locationIds` is actually the real modern site — reused directly from that location's
   * own `identificationStatus` editorial field (never a new, separately invented judgment). Empty for a location-less event. */
  locationConfidence: ('documented' | 'traditional' | 'disputed' | 'unknown')[];
}

/**
 * Per-event era override, for the (today, rare) case where a location's events span more than one era — e.g.
 * Jordan River carries both Joshua's Promised-Land-era crossing and Jesus's own baptism. Absent = the location's
 * single dominant era (`LOCATION_ERA`); only listed here when that single-era assumption would be wrong.
 */
const EVENT_ERA_OVERRIDES: Record<string, string> = {
  'jordan.crossing': 'promised-land',
  'jordan.naaman': 'kingdom-divided',
  jericho: 'promised-land', // the wall-collapse event (Joshua) — Zacchaeus/Bartimaeus below are separately ided and stay in 'jesus'
  'jerusalem.pentecost': 'early-church',
};
/** The era every event at a location belongs to, unless EVENT_ERA_OVERRIDES says otherwise for that specific event id. */
const LOCATION_ERA: Record<string, string> = Object.fromEntries(Object.keys(LOCATIONS).map((id) => [id, 'jesus']));

/**
 * Each event's chronology-confidence judgment, by event id. Absent = 'approximate' (the honest default: placed in
 * a meaningful reading order, not asserted as historically fixed). Scriptural-narrative events that a single
 * Gospel/book states in direct sequence get 'scriptural-order'; the few points real scholarship actively disputes
 * get 'uncertain'. This is a distinct, separately maintained judgment from locationConfidence (item 4).
 */
const EVENT_CHRONOLOGY: Record<string, ChronologyConfidence> = {
  bethlehem: 'scriptural-order', 'bethlehem.magi': 'uncertain', // traditional timing of the Magi's visit relative to the birth is genuinely debated
  jordan: 'scriptural-order', 'jordan.crossing': 'scriptural-order', 'jordan.naaman': 'scriptural-order',
  galilee: 'approximate', 'galilee.walking-on-water': 'approximate', 'galilee.miraculous-catch': 'uncertain', 'galilee.breakfast': 'scriptural-order', // Luke places the catch early, John's post-resurrection catch later — harmonies disagree whether these are even the same event
  capernaum: 'approximate', 'capernaum.paralytic': 'approximate', 'capernaum.centurion': 'approximate', 'capernaum.warning': 'approximate',
  feeding5000: 'scriptural-order', 'feeding5000.bread-of-life': 'scriptural-order',
  beatitudes: 'uncertain', // Matthew's Sermon on the Mount and Luke's Sermon on the Plain may be the same or two different occasions — disputed
  jericho: 'scriptural-order', 'jericho.zacchaeus': 'approximate', 'jericho.bartimaeus': 'approximate',
  jerusalem: 'scriptural-order', 'jerusalem.pentecost': 'scriptural-order',
  cana: 'scriptural-order', 'cana.officials-son': 'approximate',
};

/**
 * Hand-authored canonical events with NO geographical location at all (item 6: "support events without a
 * location" — a real teaching with no real-world setting to film or identify, not a placeholder). Each
 * `summary` is original, one line, in the same voice as a location's own scripture summaries — never a
 * quotation of any translation.
 */
const TEXT_ONLY_EVENTS: Omit<CanonicalEvent, 'order'>[] = [
  {
    id: 'prodigal-son',
    title: 'The Parable of the Lost Son',
    era: eraById('jesus'),
    locationIds: [],
    scriptureRefs: ['Luke 15:11-32'],
    summary: 'A father runs to welcome home the younger son who squandered his inheritance, and pleads with the elder son to join the celebration — a parable with no named place, told somewhere along the road toward Jerusalem.',
    reflection: 'Which son in the parable do you find it easier to recognise in yourself right now: the one who ran away, or the one who stayed but grew resentful?',
    chronologyConfidence: 'uncertain', // Luke's travel narrative gives no fixed point for when, only that it was on the way to Jerusalem
    locationConfidence: [],
  },
];

export const CANONICAL_EVENTS: CanonicalEvent[] = [
  ...TEXT_ONLY_EVENTS.map((e) => ({ ...e, order: (e.era ? e.era.order : Number.MAX_SAFE_INTEGER) * 10_000 + withinEraOrder(e.id) * 100 })),
  ...Object.values(LOCATIONS).flatMap((pack) => {
  // Group this location's scripture entries by their resolved event id, so parallel accounts of one event share a
  // single CanonicalEvent with multiple scriptureRefs instead of being split one-event-per-verse.
  const groups = new Map<string, { title: string; refs: string[]; order: number }>();
  pack.scripture.forEach((s, n) => {
    const id = s.eventId ?? (n === 0 ? pack.id : `${pack.id}#${n}`);
    const g = groups.get(id);
    if (g) g.refs.push(s.reference);
    else groups.set(id, { title: n === 0 ? pack.name : s.summary, refs: [s.reference], order: n });
  });
  return [...groups.entries()].map(([id, g]) => {
    const eraId = EVENT_ERA_OVERRIDES[id] ?? LOCATION_ERA[pack.id];
    const era = eraById(eraId);
    return {
      id,
      title: g.title,
      era,
      order: (era ? era.order : Number.MAX_SAFE_INTEGER) * 10_000 + withinEraOrder(pack.id) * 100 + g.order,
      locationIds: [pack.id],
      scriptureRefs: g.refs,
      chronologyConfidence: EVENT_CHRONOLOGY[id] ?? 'approximate',
      locationConfidence: [pack.identificationStatus ?? 'unknown'],
    };
  });
  }),
];

/** The within-era ordering key for a location or location-less event: its stop index in the fullest published
 * journey that contains it, matched by location id (so every event at that location shares its cluster position)
 * or, for a location-less event (item 6), by its own event id directly. */
function withinEraOrder(id: string): number {
  const fullest = PUBLISHED_JOURNEYS.reduce<JourneyDef | null>((best, j) => (!best || j.stops.length > best.stops.length ? j : best), null);
  const i = fullest?.stops.findIndex((s) => s.locationId === id || (!s.locationId && stopIdOf(s) === id)) ?? -1;
  return i >= 0 ? i : Number.MAX_SAFE_INTEGER;
}

export const eventById = (id: string): CanonicalEvent | undefined => CANONICAL_EVENTS.find((e) => e.id === id);

/** Every canonical event at a given location, in the location's own scripture order (its first is the "general" event). */
export function eventsForLocation(locationId: string): CanonicalEvent[] {
  return CANONICAL_EVENTS.filter((e) => e.locationIds.includes(locationId));
}

/** Every canonical event in one biblical era, in global order — the basis for "era filtering" (item 4). */
export function eventsForEra(eraId: string): CanonicalEvent[] {
  return timeline().filter((e) => e.era?.id === eraId);
}

/** The chronological sequence of events within one journey, in stop order — the basis for "previous/next event". */
export function eventsForJourney(journey: JourneyDef): CanonicalEvent[] {
  return journey.stops.map((s) => eventById(stopIdOf(s))).filter((e): e is CanonicalEvent => !!e);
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
  return JOURNEYS.filter((j) => j.published && j.stops.some((s) => stopIdOf(s) === eventId));
}

/**
 * The complete chronological timeline: every canonical event, in global `order`. This is the final approved
 * ordering architecture (replacing the earlier "fullest journey's stop order" heuristic, which is now just one
 * input into `order` for events that have no other chronological signal yet) — item 4.
 */
export function timeline(): CanonicalEvent[] {
  return [...CANONICAL_EVENTS].sort((a, b) => a.order - b.order);
}

/** A chronological ordering key for one post's location: its (general) event's global order, or null if it has none. */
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
