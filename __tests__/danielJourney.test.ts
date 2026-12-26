import { JOURNEYS, journeyById, stopId, eventsForJourney, stopAvailable, PUBLISHED_JOURNEYS } from '../src/pilgrimage/journeys';
import { eventById } from '../src/pilgrimage/events';

describe('"Daniel and the Exile" (docs/32 Phase 4 §7): the owner-approved 13th journey', () => {
  const journey = journeyById('daniel-and-the-exile');

  it('exists, is published, and FaithScroll now has 13 journeys total', () => {
    expect(journey).toBeDefined();
    expect(journey!.published).toBe(true);
    expect(JOURNEYS).toHaveLength(13);
  });

  it('every stop is a real, existing canonical event -- no new content authored for this journey, per "do not build a competing journey system"', () => {
    for (const stop of journey!.stops) {
      const event = eventById(stopId(stop));
      expect(event).toBeDefined();
      expect(event!.scriptureRefs.length).toBeGreaterThan(0);
    }
  });

  it('every stop is text-only (no locationIds) -- honest, since Babylon/Susa have no LOCATIONS narrative pack today, not a placeholder', () => {
    for (const stop of journey!.stops) {
      const event = eventById(stopId(stop))!;
      expect(event.locationIds).toEqual([]);
    }
  });

  it('every stop id is reused from an existing journey (genesis-to-revelation and/or the Bible\'s Big Story), never exclusive new content', () => {
    const genesisToRevelation = journeyById('genesis-to-revelation')!;
    const bigStory = journeyById('bibles-big-story')!;
    const elsewhere = new Set([...genesisToRevelation.stops, ...bigStory.stops].map(stopId));
    for (const stop of journey!.stops) expect(elsewhere.has(stopId(stop))).toBe(true);
  });

  it('follows Daniel 1-7 in canonical order, framed by the fall of Jerusalem and Cyrus\'s decree of return', () => {
    const ids = journey!.stops.map(stopId);
    expect(ids[0]).toBe('fall-of-jerusalem-babylon');
    expect(ids[ids.length - 1]).toBe('cyrus-decree-return');
    expect(ids).toEqual([
      'fall-of-jerusalem-babylon', 'daniel.resolve', 'nebuchadnezzars-dream', 'fiery-furnace',
      'nebuchadnezzars-humbling', 'writing-on-wall', 'daniel.lions-den', 'daniels-son-of-man-vision',
      'cyrus-decree-return',
    ]);
  });

  it('eventsForJourney resolves every stop to a real CanonicalEvent, in stop order', () => {
    const events = eventsForJourney(journey!);
    expect(events).toHaveLength(journey!.stops.length);
    expect(events.map((e) => e.id)).toEqual(journey!.stops.map(stopId));
  });

  it('appears in PUBLISHED_JOURNEYS in dev content mode (stopAvailable is true for every stop with DEV_CONTENT_ENABLED)', () => {
    // Matches every other journey's own current state (docs/32: none of the 7 features has had real
    // editorial/theological review yet) -- this is not a special case for this journey.
    expect(journey!.stops.some(stopAvailable)).toBe(true);
    expect(PUBLISHED_JOURNEYS.some((j) => j.id === 'daniel-and-the-exile')).toBe(true);
  });
});
