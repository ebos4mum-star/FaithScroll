import { journeyById } from './journeys';
import { eventsForJourney } from './events';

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
  { journeyId: 'genesis-to-revelation', targetLessons: 365, gap: 'Needs a reviewed Old Testament geography/history library (Mesopotamia, Egypt, Sinai, the kingdom era) that does not exist yet; only the Gospel-era slice of this target is currently reusable.' },
  { journeyId: 'bibles-big-story', targetLessons: 90, gap: 'Same Old Testament gap as Genesis to Revelation, at a higher level; needs its own lesson sequencing once that library exists.' },
  { journeyId: 'footsteps-of-jesus', targetLessons: 40, gap: 'Published with 11 real stops today (10 located + 1 text-only parable); the remaining 29 need new approved Gospel-era footage/locations (e.g. Nazareth, Caesarea Philippi, Emmaus) not yet in the catalog.' },
  { journeyId: 'moses-and-the-exodus', targetLessons: 30, gap: 'No approved Egypt/Sinai/wilderness locations or Reels exist in the catalog yet; nothing to reuse.' },
  { journeyId: 'journey-of-abraham', targetLessons: 21, gap: 'No approved Ur/Haran/Canaan locations or Reels exist in the catalog yet; nothing to reuse.' },
  { journeyId: 'kingdom-of-david', targetLessons: 21, gap: "Bethlehem and Jerusalem already have approved content and appear in Footsteps of Jesus; David's own narrative events (anointing, Goliath, the ark, the throne) are not yet drafted as distinct canonical events." },
  { journeyId: 'journey-of-joseph', targetLessons: 14, gap: 'No approved Canaan/Egypt locations tell Joseph\'s specific story yet; nothing to reuse.' },
  { journeyId: 'pauls-missionary-journeys', targetLessons: 21, gap: 'No approved Asia Minor/Greece/Rome locations or Reels exist in the catalog yet; nothing to reuse.' },
  { journeyId: 'women-of-the-bible', targetLessons: 30, gap: 'Several of its places (Bethlehem, Cana, Jerusalem, Galilee) already have approved content; a themed "women" angle on those events has not been drafted, and most named women (Ruth, Esther, Deborah) have no location in the catalog at all.' },
  { journeyId: 'miracles-of-jesus', targetLessons: 30, gap: 'Published today with 10 real, distinct miracle stops across 5 locations (reusing every miracle currently in the catalog); the rest need new approved locations/footage (e.g. Nain, Bethesda, the Gerasene region).' },
  { journeyId: 'parables-of-jesus', targetLessons: 30, gap: 'Complete: all 30 targeted parables are drafted as real text-only canonical events (no location needed). Still draft review status (docs/15) like every event in this file, pending a named reviewer.' },
  { journeyId: 'seven-churches-of-revelation', targetLessons: 7, gap: 'No approved Ephesus/Smyrna/Pergamum/Thyatira/Sardis/Philadelphia/Laodicea locations or Reels exist in the catalog yet; nothing to reuse.' },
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
