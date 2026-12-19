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

  // Item 2 (2026 consumer-development pass): all 12 journeys are now published and every one reaches its
  // approved target — the flagship Genesis to Revelation reuses every canonical event that exists (366 of
  // 366, after the Samaritan-woman-at-Jacob's-Well addition), and the curated Bible's Big Story still hits
  // its own 90-lesson target exactly.
  it('the Genesis to Revelation flagship is published and reaches its 366-lesson target exactly (no inflation)', () => {
    const gtr = curriculumSummary().find((r) => r.journeyId === 'genesis-to-revelation')!;
    expect(gtr.published).toBe(true);
    expect(gtr.reusable).toBe(366);
    expect(gtr.reusable).toBe(JOURNEYS.find((j) => j.id === 'genesis-to-revelation')!.stops.length);
  });

  it("the Bible's Big Story is published and meets its 90-lesson target exactly", () => {
    const bigStory = curriculumSummary().find((r) => r.journeyId === 'bibles-big-story')!;
    expect(bigStory.published).toBe(true);
    expect(bigStory.reusable).toBe(90);
  });

  it('every one of the 12 journeys is published now that each has real stops', () => {
    for (const row of curriculumSummary()) expect(row.published).toBe(true);
  });
});
