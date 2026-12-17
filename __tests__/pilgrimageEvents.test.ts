import { ERAS, eraById } from '../src/pilgrimage/eras';
import { CANONICAL_EVENTS, eventById, eventsForLocation, eventsForJourney, adjacentEvents, journeysForEvent, chronologicalOrder, timeline } from '../src/pilgrimage/events';
import { journeyById, stopId } from '../src/pilgrimage/journeys';
import { LOCATIONS } from '../src/data/locations';

describe('pilgrimage eras and canonical events (Phase A architecture)', () => {
  test('twelve eras, uniquely ordered and ided, per the approved chronological framework', () => {
    expect(ERAS).toHaveLength(12);
    expect(new Set(ERAS.map((e) => e.id)).size).toBe(12);
    expect(new Set(ERAS.map((e) => e.order)).size).toBe(12);
    expect(eraById('jesus')?.title).toBe('In the Footsteps of Jesus');
    expect(eraById('nope')).toBeUndefined();
  });

  test('every canonical event is derived from an existing location\'s own scripture entries, never fabricated (except an explicit, hand-authored location-less event, item 6)', () => {
    expect(CANONICAL_EVENTS.length).toBeGreaterThan(0);
    for (const e of CANONICAL_EVENTS) {
      expect(e.locationIds.length).toBeLessThanOrEqual(1);
      expect(e.era).toBeDefined();
      expect(e.scriptureRefs.length).toBeGreaterThanOrEqual(1);
      if (e.locationIds.length === 1) {
        expect(LOCATIONS[e.locationIds[0]]).toBeDefined();
        expect(LOCATIONS[e.locationIds[0]].scripture.map((r) => r.reference)).toEqual(expect.arrayContaining(e.scriptureRefs));
      }
    }
    expect(eventById('capernaum')?.title).toBe('Capernaum');
    expect(eventById('not-a-real-place')).toBeUndefined();
  });

  test('a located event\'s within-era order comes from the published journey actually built to carry it, not from "whichever journey is currently longest" (regression: adding more parables must never reshuffle Bethlehem/Capernaum/etc.)', () => {
    const footsteps = journeyById('footsteps-of-jesus')!;
    const parables = journeyById('parables-of-jesus')!;
    expect(parables.stops.length).toBeGreaterThan(footsteps.stops.length); // parables is now the LONGEST published journey
    // Jesus-era stops in footsteps-of-jesus still sort in that journey's own relative order (within their shared
    // era), rather than all collapsing to a tie because none of them is found in the now-longer parables journey.
    expect(eventById('jordan')!.order).toBeLessThan(eventById('galilee')!.order);
    expect(eventById('galilee')!.order).toBeLessThan(eventById('capernaum')!.order);
    expect(eventById('capernaum')!.order).toBeLessThan(eventById('cana')!.order);
    expect(eventById('cana')!.order).toBeLessThan(eventById('jerusalem')!.order);
    expect(eventById('jerusalem')!.order).toBeLessThan(eventById('gethsemane')!.order);
  });

  test('a location-less text-only event (item 6) is a real event: no locations, never a geographical identification confidence', () => {
    const e = eventById('prodigal-son')!;
    expect(e).toBeDefined();
    expect(e.locationIds).toEqual([]);
    expect(e.locationConfidence).toEqual([]);
    expect(e.scriptureRefs.length).toBeGreaterThan(0);
    expect(e.summary).toBeTruthy();
  });

  test('parallel Gospel accounts of the same event are merged into one canonical event with multiple scriptureRefs, never split one-event-per-verse (item 3)', () => {
    const gethsemane = eventById('gethsemane')!;
    expect(gethsemane.scriptureRefs.length).toBeGreaterThan(1);
    expect(gethsemane.scriptureRefs).toEqual(expect.arrayContaining(['Matthew 26:36-46', 'Luke 22:39-46']));
    const feeding = eventById('feeding5000')!;
    expect(feeding.scriptureRefs).toEqual(expect.arrayContaining(['John 6:1-15', 'Mark 6:30-44', 'Luke 9:10-17']));
    // the next-day "bread of life" teaching is a genuinely separate event, not merged into the miracle itself
    expect(eventById('feeding5000.bread-of-life')).toBeDefined();
  });

  test('a location with multiple scripture entries exposes multiple distinct canonical events (§1: one place can hold several events)', () => {
    const capernaumEvents = eventsForLocation('capernaum');
    expect(capernaumEvents.length).toBe(LOCATIONS['capernaum'].scripture.length);
    expect(new Set(capernaumEvents.map((e) => e.id)).size).toBe(capernaumEvents.length); // every event has its own stable id
    expect(capernaumEvents[0].id).toBe('capernaum'); // the general/first event keeps the location's own id for backward compatibility
    expect(capernaumEvents[1].id).toBe('capernaum.paralytic'); // durable semantic id, stable even if entries are reordered (item 3)
    expect(capernaumEvents[1].title).not.toBe(capernaumEvents[0].title);
  });

  test('an event\'s chronology confidence is a distinct judgment from its location\'s identification confidence (item 4)', () => {
    // Jordan's baptism event and its 2 Kings/Naaman event share the same (well-documented) site, but very different chronology confidence.
    const baptism = eventById('jordan')!;
    const naaman = eventById('jordan.naaman')!;
    expect(baptism.locationConfidence).toEqual(naaman.locationConfidence); // same site
    expect(['scriptural-order', 'historically-supported', 'approximate', 'uncertain']).toContain(baptism.chronologyConfidence);
    // The Joshua-era crossing and the Elisha-era Naaman healing at the same site belong to different eras entirely.
    expect(eventById('jordan.crossing')?.era?.id).toBe('promised-land');
    expect(naaman.era?.id).toBe('kingdom-divided');
    expect(baptism.era?.id).toBe('jesus');
  });

  test('timeline() returns every canonical event in a single global chronological order', () => {
    const t = timeline();
    expect(t.length).toBe(CANONICAL_EVENTS.length);
    for (let i = 1; i < t.length; i++) expect(t[i].order).toBeGreaterThanOrEqual(t[i - 1].order);
  });

  test('a published journey exposes its events in stop order, with correct previous/next at the boundaries', () => {
    const journey = journeyById('footsteps-of-jesus')!;
    const seq = eventsForJourney(journey);
    expect(seq.map((e) => e.id)).toEqual(journey.stops.map((s) => stopId(s)));

    const first = adjacentEvents(journey, seq[0].id);
    expect(first.previous).toBeNull();
    expect(first.next?.id).toBe(seq[1].id);

    const last = adjacentEvents(journey, seq[seq.length - 1].id);
    expect(last.next).toBeNull();
    expect(last.previous?.id).toBe(seq[seq.length - 2].id);

    expect(adjacentEvents(journey, 'not-in-this-journey')).toEqual({ previous: null, next: null });
  });

  test('journeysForEvent only ever lists published journeys that actually contain the event', () => {
    const js = journeysForEvent('capernaum');
    expect(js.every((j) => j.published)).toBe(true);
    expect(js.some((j) => j.id === 'footsteps-of-jesus')).toBe(true);
    expect(journeysForEvent('not-a-real-place')).toEqual([]);
  });

  test('chronologicalOrder (Home Reels §10) sorts by true biblical era first, not merely a journey\'s own stop order, is stable, and never drops a post', () => {
    const journey = journeyById('footsteps-of-jesus')!;
    const locatedStops = journey.stops.filter((s): s is typeof s & { locationId: string } => !!s.locationId);
    const posts = locatedStops.map((s) => ({ pack: { id: s.locationId } })).reverse(); // scrambled input
    const ordered = chronologicalOrder(posts);
    // Jericho's own canonical "general" event is the Joshua-era wall collapse (item 4: a location's events are not
    // all forced into whichever era the journey that features it happens to be in) — genuinely earlier than any
    // Jesus-era stop — so it must now sort FIRST, ahead of every other stop, unlike the journey's own reading order.
    expect(ordered[0].pack.id).toBe('jericho');
    expect(eventById('jericho')?.era?.id).toBe('promised-land');
    // every other (genuinely Jesus-era) stop keeps a stable relative order among itself
    const restExpected = locatedStops.map((s) => s.locationId).filter((id) => id !== 'jericho');
    const restActual = ordered.map((p) => p.pack.id).filter((id) => id !== 'jericho');
    expect(restActual).toEqual(restExpected);

    const withUnranked = [{ pack: { id: 'not-a-real-place' } }, ...posts];
    const result = chronologicalOrder(withUnranked);
    expect(result).toHaveLength(withUnranked.length);
    expect(result[result.length - 1].pack.id).toBe('not-a-real-place'); // unranked posts sort last, never dropped
  });
});
