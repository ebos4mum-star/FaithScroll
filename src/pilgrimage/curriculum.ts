import { journeyById, eventsForJourney } from './journeys';

/**
 * Editorial planning outline for the 12 journeys the spec names (its own words: "editorial planning targets, not
 * authorization to fabricate hundreds of finished lessons"). This file records the DECISION, not finished lessons:
 * a target lesson count, and how many of that journey's stops already have a real, reused canonical event (vs. how
 * many still need new footage, new text, or both before a named reviewer could approve them).
 *
 * Nothing here is reviewer-approved content, a reviewer name, a date or an approval attestation — those exist only
 * in the private editorial repository (docs/28) once real work is done there. This is a public, structural planning
 * record: it is safe to keep in the public repo because it contains no confidential editorial material, same as
 * the existing public `content/entries.json` skeleton (docs/28's "public repository now carries only an empty
 * skeleton" rule).
 */
export interface CurriculumTarget {
  journeyId: string;
  /** The spec's own editorial target for this journey, not a promise of that many finished lessons. */
  targetLessons: number;
  /** One line naming what is still missing before more of this journey's target could be drafted responsibly. */
  gap: string;
}

export const CURRICULUM_TARGETS: CurriculumTarget[] = [
  { journeyId: 'genesis-to-revelation', targetLessons: 365, gap: 'Published with all 297 canonical events currently in the app, in full chronological order (timeline() order, mechanically assembled, not hand-curated) — creation through Revelation\'s closing words, now including a short highlight lesson for each of the 25 books no narrative/thematic event already cited, so its scripture references cover all 66 books. 68 short of the 365 target: the remainder needs genuinely new lessons drafted in the private editorial repo (tracked there as the gap beyond what this journey can reach by reuse alone), not more reuse of what already exists here.' },
  { journeyId: 'bibles-big-story', targetLessons: 90, gap: 'Complete: 90 stops, exactly the target, deliberately curated across all 12 eras (not mechanical reuse of every event, unlike Genesis to Revelation) — one major turning point per era, from creation to "Come, Lord Jesus." Every stop also appears in Genesis to Revelation or another journey, so nothing here needed separate review.' },
  { journeyId: 'footsteps-of-jesus', targetLessons: 40, gap: 'Published with 24 real stops today (14 located + 10 text-only lessons: John the Baptist, the temptation, the Twelve, the Transfiguration, Lazarus, the Last Supper, Peter\'s denial, the crucifixion, Emmaus and the ascension); the remaining 16 need new approved Gospel-era footage/locations (e.g. Nazareth, Caesarea Philippi) not yet in the catalog.' },
  { journeyId: 'moses-and-the-exodus', targetLessons: 30, gap: 'Published with all 27 drafted text-only lessons from the private curriculum repo (birth of Moses through his death at Nebo); the remaining 3 would need real Egypt/Sinai footage/locations, which do not exist in the catalog yet.' },
  { journeyId: 'journey-of-abraham', targetLessons: 21, gap: 'Published with 14 drafted text-only lessons (the call of Abram through his death); the remaining 7 would need real Ur/Haran/Canaan footage/locations, which do not exist in the catalog yet.' },
  { journeyId: 'kingdom-of-david', targetLessons: 21, gap: "Published with 19 drafted text-only lessons (Hannah's prayer through David's census); the remaining 2 would need new drafted lessons or real Bethlehem/Jerusalem footage beyond what already exists." },
  { journeyId: 'journey-of-joseph', targetLessons: 14, gap: 'Published with 11 drafted text-only lessons (sold into slavery through his death); the remaining 3 would need real Canaan/Egypt footage/locations, which do not exist in the catalog yet.' },
  { journeyId: 'pauls-missionary-journeys', targetLessons: 21, gap: 'Published with 18 drafted text-only lessons (the first journey through his epistles); the remaining 3 would need real Asia Minor/Greece/Rome footage/locations, which do not exist in the catalog yet.' },
  { journeyId: 'women-of-the-bible', targetLessons: 30, gap: 'Published with 14 drafted text-only lessons hand-picked across four eras (Hagar, Tamar, Deborah, Ruth, Hannah, Bathsheba, Esther); the remaining 16 would need additional named women drafted (e.g. Mary, Mary Magdalene, Rahab) or real footage at their locations.' },
  { journeyId: 'miracles-of-jesus', targetLessons: 30, gap: 'Published today with 10 real, distinct miracle stops across 5 locations (reusing every miracle currently in the catalog); the rest need new approved locations/footage (e.g. Nain, Bethesda, the Gerasene region).' },
  { journeyId: 'parables-of-jesus', targetLessons: 30, gap: 'Complete: all 30 targeted parables are drafted as real text-only canonical events (no location needed). Still draft review status (docs/15) like every event in this file, pending a named reviewer.' },
  { journeyId: 'seven-churches-of-revelation', targetLessons: 7, gap: 'Complete: all 7 letters are drafted as real text-only canonical events (no location needed). Still draft review status (docs/15) like every event in this file, pending a named reviewer.' },
];

/** How many of a journey's TARGET lessons already have a real, reusable canonical event behind them (never a count of fabricated placeholders). */
export function reusableLessonCount(journeyId: string): number {
  const journey = journeyById(journeyId);
  return journey ? eventsForJourney(journey).length : 0;
}

export function curriculumSummary(): { journeyId: string; title: string; target: number; reusable: number; published: boolean }[] {
  return CURRICULUM_TARGETS.map((t) => {
    const j = journeyById(t.journeyId);
    return { journeyId: t.journeyId, title: j?.title ?? t.journeyId, target: t.targetLessons, reusable: reusableLessonCount(t.journeyId), published: j?.published ?? false };
  });
}
