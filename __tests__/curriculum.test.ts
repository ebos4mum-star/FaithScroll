import { CURRICULUM_TARGETS, curriculumSummary } from '../src/pilgrimage/curriculum';
import { JOURNEYS } from '../src/pilgrimage/journeys';

describe('curriculum planning outline (item 7: editorial drafting, not fabrication)', () => {
  it('names a target for all 12 journeys the spec lists, each resolving to a real journey definition', () => {
    expect(CURRICULUM_TARGETS).toHaveLength(12);
    for (const t of CURRICULUM_TARGETS) {
      expect(JOURNEYS.some((j) => j.id === t.journeyId)).toBe(true);
      expect(t.targetLessons).toBeGreaterThan(0);
      expect(t.gap.length).toBeGreaterThan(0); // every target names what's actually missing, never silent
    }
  });

  it('never claims more reusable lessons than a journey actually has, and never exceeds its own target', () => {
    for (const row of curriculumSummary()) {
      const target = CURRICULUM_TARGETS.find((t) => t.journeyId === row.journeyId)!.targetLessons;
      expect(row.reusable).toBeLessThanOrEqual(target);
      expect(row.reusable).toBeGreaterThanOrEqual(0);
    }
  });

  it('a published journey\'s reusable count matches its real stop count (no inflation)', () => {
    const miracles = curriculumSummary().find((r) => r.journeyId === 'miracles-of-jesus')!;
    expect(miracles.published).toBe(true);
    expect(miracles.reusable).toBe(JOURNEYS.find((j) => j.id === 'miracles-of-jesus')!.stops.length);
  });

  it('an unpublished journey reports zero reusable lessons and is never marked published', () => {
    const bigStory = curriculumSummary().find((r) => r.journeyId === 'bibles-big-story')!;
    expect(bigStory.published).toBe(false);
    expect(bigStory.reusable).toBe(0);
  });
});
