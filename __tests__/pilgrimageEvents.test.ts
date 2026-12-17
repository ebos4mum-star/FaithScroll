import { ERAS, eraById } from '../src/pilgrimage/eras';
import { CANONICAL_EVENTS, eventById, eventsForJourney, adjacentEvents, journeysForEvent, chronologicalOrder } from '../src/pilgrimage/events';
import { journeyById } from '../src/pilgrimage/journeys';

describe('pilgrimage eras and canonical events (Phase A architecture)', () => {
  test('twelve eras, uniquely ordered and ided, per the approved chronological framework', () => {
    expect(ERAS).toHaveLength(12);
    expect(new Set(ERAS.map((e) => e.id)).size).toBe(12);
    expect(new Set(ERAS.map((e) => e.order)).size).toBe(12);
    expect(eraById('jesus')?.title).toBe('In the Footsteps of Jesus');
    expect(eraById('nope')).toBeUndefined();
  });

  test('every canonical event is derived from an existing location, never fabricated', () => {
    expect(CANONICAL_EVENTS.length).toBeGreaterThan(0);
    for (const e of CANONICAL_EVENTS) {
      expect(e.locationIds).toEqual([e.id]);
      expect(e.era).toBeDefined();
      expect(e.scriptureRefs.length).toBeGreaterThan(0);
    }
    expect(eventById('capernaum')?.title).toBe('Capernaum');
    expect(eventById('not-a-real-place')).toBeUndefined();
  });

  test('a published journey exposes its events in stop order, with correct previous/next at the boundaries', () => {
    const journey = journeyById('footsteps-of-jesus')!;
    const seq = eventsForJourney(journey);
    expect(seq.map((e) => e.id)).toEqual(journey.stops.map((s) => s.locationId));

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

  test('chronologicalOrder (Home Reels §10) sorts known locations into the fullest journey\'s stop order, is stable, and never drops a post', () => {
    const journey = journeyById('footsteps-of-jesus')!;
    const posts = journey.stops.map((s) => ({ pack: { id: s.locationId } })).reverse(); // scrambled input
    const ordered = chronologicalOrder(posts);
    expect(ordered.map((p) => p.pack.id)).toEqual(journey.stops.map((s) => s.locationId));

    const withUnranked = [{ pack: { id: 'not-a-real-place' } }, ...posts];
    const result = chronologicalOrder(withUnranked);
    expect(result).toHaveLength(withUnranked.length);
    expect(result[result.length - 1].pack.id).toBe('not-a-real-place'); // unranked posts sort last, never dropped
  });
});
