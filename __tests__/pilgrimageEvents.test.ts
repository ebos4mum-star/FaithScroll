import { ERAS, eraById } from '../src/pilgrimage/eras';
import { CANONICAL_EVENTS, eventById, eventsForLocation, chronologicalOrder, timeline, reelsForEvent } from '../src/pilgrimage/events';
import { journeyById, stopId, eventsForJourney, adjacentEvents, journeysForEvent } from '../src/pilgrimage/journeys';
import { LOCATIONS } from '../src/data/locations';
import { BOOKS } from '../src/scripture/books';
import { parseRef } from '../src/scripture/ref';
import { getPassage } from '../src/scripture/bible';
import { isEventApproved } from '../src/content/review';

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

  test('every event id is unique across the whole app (located events and every batch of hand-authored text-only lessons)', () => {
    const ids = CANONICAL_EVENTS.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('every text-only lesson\'s scriptureRefs actually parse and resolve against the bundled WEB dataset (no typos, no missing verses) — including the curriculum-repository batch', async () => {
    for (const e of CANONICAL_EVENTS) {
      if (e.locationIds.length > 0) continue; // located events already get this coverage via their LocationPack's own tests
      for (const ref of e.scriptureRefs) {
        const p = parseRef(ref);
        expect(p).toBeTruthy();
        expect(await getPassage(p!)).toBeTruthy();
      }
    }
  });

  test('an event\'s chronological order is its own explicitly authored sequence, never derived from any journey\'s stop order (item 1: journey ordering consumes canonical events, not the reverse)', () => {
    const footsteps = journeyById('footsteps-of-jesus')!;
    const parables = journeyById('parables-of-jesus')!;
    // Both are fully assigned to their approved targets (2026 consumer-development pass): 40 and 30 stops
    // respectively — neither derives its length from the other; this test only checks genuine, non-zero content.
    expect(footsteps.stops.length).toBeGreaterThan(0);
    expect(parables.stops.length).toBeGreaterThan(0);
    // footsteps-of-jesus lists its stops as bethlehem, jordan, galilee, capernaum, ... — but the event timeline's
    // own authored sequence puts jordan/cana/capernaum before galilee's storm-calming, independent of that list.
    expect(eventById('jordan')!.order).toBeLessThan(eventById('cana')!.order);
    expect(eventById('cana')!.order).toBeLessThan(eventById('capernaum')!.order);
    expect(eventById('capernaum')!.order).toBeLessThan(eventById('galilee')!.order);
    expect(eventById('galilee')!.order).toBeLessThan(eventById('jerusalem')!.order);
    expect(eventById('jerusalem')!.order).toBeLessThan(eventById('gethsemane')!.order);
    // Every event in the jesus era has its own distinct sequence number — none left to collide at UNSEQUENCED.
    const jesusEraOrders = CANONICAL_EVENTS.filter((e) => e.era?.id === 'jesus').map((e) => e.order);
    expect(new Set(jesusEraOrders).size).toBe(jesusEraOrders.length);
  });

  test('legacy positional ids (item 1) still resolve to the same event after the id scheme changed', () => {
    const e = eventById('capernaum.paralytic')!;
    expect(e.legacyIds).toContain('capernaum#1');
    expect(eventById('capernaum#1')).toBe(e); // a stop or saved progress keyed by the OLD positional id still works
  });

  test('reelsForEvent (item 1 — "zero, one or multiple associated Reels") never implies a shared Reel is exclusively about one specific sub-event (item 2)', () => {
    const posts = [{ pack: { id: 'jericho' } }, { pack: { id: 'bethlehem' } }];
    const wallEvent = eventById('jericho')!; // Joshua-era
    const zacchaeus = eventById('jericho.zacchaeus')!; // Jesus-era, same location, same shared Reel
    expect(reelsForEvent(wallEvent, posts)).toEqual(reelsForEvent(zacchaeus, posts)); // same footage either way
    expect(reelsForEvent(wallEvent, posts)).toHaveLength(1);
    expect(reelsForEvent(eventById('prodigal-son')!, posts)).toEqual([]); // a text-only event has no Reel at all
  });

  test('primaryScriptureCount splits a merged event\'s primary account(s) from its supporting/thematic references (item 5)', () => {
    const gethsemane = eventById('gethsemane')!;
    expect(gethsemane.primaryScriptureCount).toBe(2);
    expect(gethsemane.scriptureRefs.slice(0, 2)).toEqual(['Matthew 26:36-46', 'Luke 22:39-46']);
    expect(gethsemane.scriptureRefs.slice(2)).toEqual(['Hebrews 4:15-16', 'Psalm 55:4-8']);
    // An event with no override (e.g. a synoptic-parallel miracle) treats every reference as primary.
    expect(eventById('feeding5000')!.primaryScriptureCount).toBe(eventById('feeding5000')!.scriptureRefs.length);
  });

  test('every event is explicitly a draft, never a fabricated approval (item 7)', () => {
    expect(CANONICAL_EVENTS.every((e) => e.reviewStatus === 'draft')).toBe(true);
  });

  test('reviewStatus is derived only from a real, complete, named sign-off (item 3: the same reviewed-content gate LocationPack and EncouragementCard already have) — never set directly, never fabricated by a partial or missing attestation', () => {
    // A text-only/curriculum event with no `review` at all: draft, same as every real event today.
    const unreviewed = eventById('parable-sower')!;
    expect(unreviewed.review).toBeUndefined();
    expect(unreviewed.reviewStatus).toBe('draft');
    // isEventApproved is the only thing that can ever turn 'draft' into 'reviewed', and it requires every one of
    // biblical/historical/theological, each with a real name and a YYYY-MM-DD date — a partial sign-off is still a draft.
    expect(isEventApproved(undefined)).toBe(false);
    expect(isEventApproved({ biblical: { by: 'A Reviewer', on: '2026-01-01' } })).toBe(false);
    expect(isEventApproved({
      biblical: { by: 'A Reviewer', on: '2026-01-01' },
      historical: { by: 'A Reviewer', on: '2026-01-01' },
      theological: { by: 'A Reviewer', on: '2026-01-01' },
    })).toBe(true);
    // A located event's review comes from its LocationPack, never its own separate field.
    const located = eventById('capernaum')!;
    expect(located.review).toBeUndefined();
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
    // every other (genuinely Jesus-era) stop sorts by its event's own authored sequence (src/pilgrimage/events.ts
    // EVENT_SEQUENCE), which is independent of footsteps-of-jesus's own stop order — not identical to it.
    const restActual = ordered.map((p) => p.pack.id).filter((id) => id !== 'jericho');
    const restExpected = [...restActual].sort((a, b) => eventById(a)!.order - eventById(b)!.order);
    expect(restActual).toEqual(restExpected);

    const withUnranked = [{ pack: { id: 'not-a-real-place' } }, ...posts];
    const result = chronologicalOrder(withUnranked);
    expect(result).toHaveLength(withUnranked.length);
    expect(result[result.length - 1].pack.id).toBe('not-a-real-place'); // unranked posts sort last, never dropped
  });

  // Item 2 — the two flagship journeys: "verify chronological ordering, unique lesson identities, duplicate stops,
  // accurate journey counts, realistic reading durations and coverage of all 66 Bible books in the flagship
  // journey." Checked here as real, permanent assertions, not a one-off audit.
  describe('flagship journeys (Genesis to Revelation, The Bible\'s Big Story)', () => {
    for (const id of ['genesis-to-revelation', 'bibles-big-story']) {
      test(`${id}: every stop id is unique — no duplicate stops`, () => {
        const journey = journeyById(id)!;
        const ids = journey.stops.map((s) => stopId(s));
        expect(new Set(ids).size).toBe(ids.length);
      });

      test(`${id}: stops are in true chronological order (non-decreasing CanonicalEvent.order)`, () => {
        const journey = journeyById(id)!;
        const seq = eventsForJourney(journey);
        expect(seq.length).toBe(journey.stops.length); // every stop resolves to a real event — none dropped
        for (let i = 1; i < seq.length; i++) expect(seq[i].order).toBeGreaterThanOrEqual(seq[i - 1].order);
      });

      test(`${id}: reading duration is realistic for its stop count (not a placeholder)`, () => {
        const journey = journeyById(id)!;
        const perStop = journey.estMinutes / journey.stops.length;
        expect(perStop).toBeGreaterThan(0.5); // not so fast it reads as unconsidered
        expect(perStop).toBeLessThan(3); // not so slow it reads as inflated, vs. every other journey's own pace
      });
    }
  });

  // Items 1 & 2 (2026 consumer-development pass): the 8 other journeys closed to their approved targets —
  // same duplicate-stop and realistic-duration checks as the flagships above, without requiring strict
  // global chronological order (these journeys deliberately append new lessons after their existing ones,
  // the same established pattern already used throughout src/pilgrimage/curriculumEvents.ts).
  describe('the 8 journeys completed to their approved targets', () => {
    for (const id of [
      'footsteps-of-jesus', 'moses-and-the-exodus', 'journey-of-abraham', 'kingdom-of-david',
      'journey-of-joseph', 'pauls-missionary-journeys', 'women-of-the-bible', 'miracles-of-jesus',
    ]) {
      test(`${id}: every stop id is unique — no duplicate stops`, () => {
        const journey = journeyById(id)!;
        const ids = journey.stops.map((s) => stopId(s));
        expect(new Set(ids).size).toBe(ids.length);
      });

      test(`${id}: every stop resolves to a real canonical event — none dropped`, () => {
        const journey = journeyById(id)!;
        const seq = eventsForJourney(journey);
        expect(seq.length).toBe(journey.stops.length);
      });

      test(`${id}: reading duration is realistic for its stop count (not a placeholder)`, () => {
        const journey = journeyById(id)!;
        const perStop = journey.estMinutes / journey.stops.length;
        expect(perStop).toBeGreaterThan(0.5);
        expect(perStop).toBeLessThan(3);
      });
    }

    test('genesis-to-revelation reuses every canonical event in the app exactly once, reaching its 366 target exactly (2026 consumer-development pass, plus the Jacob\'s Well addition)', () => {
      const journey = journeyById('genesis-to-revelation')!;
      expect(journey.stops.length).toBe(CANONICAL_EVENTS.length);
      expect(journey.stops.length).toBe(366);
      expect(journey.published).toBe(true);
    });

    test("bible's big story hits its 90-lesson target exactly, with every stop also real content elsewhere in the app", () => {
      const journey = journeyById('bibles-big-story')!;
      expect(journey.stops.length).toBe(90);
      const gtr = new Set(journeyById('genesis-to-revelation')!.stops.map((s) => stopId(s)));
      expect(journey.stops.every((s) => gtr.has(stopId(s)))).toBe(true);
    });

    test('genesis-to-revelation covers all 66 Bible books across its scripture references', () => {
      const journey = journeyById('genesis-to-revelation')!;
      const books = new Set<string>();
      for (const stop of journey.stops) {
        const event = eventById(stopId(stop));
        for (const ref of event?.scriptureRefs ?? []) {
          const b = parseRef(ref)?.book;
          if (b) books.add(b);
        }
      }
      const missing = BOOKS.map((b) => b.name).filter((name) => !books.has(name));
      expect(missing).toEqual([]);
      expect(books.size).toBe(66);
    });
  });
});
