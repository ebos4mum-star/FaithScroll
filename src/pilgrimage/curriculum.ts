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
  { journeyId: 'genesis-to-revelation', targetLessons: 366, gap: 'Complete: reaches the 366 target exactly, reusing all 366 canonical events currently in the app, in full chronological order (timeline() order, mechanically assembled, not hand-curated) — creation through Revelation\'s closing words. Closing the other 11 journeys\' gaps (2026 consumer-development pass) added 68 new text-only canonical events system-wide, which this journey mechanically inherited to reach its own target without any dedicated content of its own. A single further event (Jesus and the Samaritan woman at Jacob\'s Well, John 4) was added afterward, during Reel-sourcing work, once a real coverage gap was confirmed, taking the total from 365 to 366. Still draft review status (docs/15) like every event in this file, pending a named reviewer.' },
  { journeyId: 'bibles-big-story', targetLessons: 90, gap: 'Complete: 90 stops, exactly the target, deliberately curated across all 12 eras (not mechanical reuse of every event, unlike Genesis to Revelation) — one major turning point per era, from creation to "Come, Lord Jesus." Every stop also appears in Genesis to Revelation or another journey, so nothing here needed separate review.' },
  { journeyId: 'footsteps-of-jesus', targetLessons: 41, gap: 'Complete: reaches the 41 target exactly — 14 located stops plus 27 text-only lessons (birth through ascension, including the flight to Egypt, Nazareth\'s rejection, the calling of the first disciples and of Matthew, the Lord\'s Prayer, Peter\'s confession, the triumphal entry, the cleansing of the temple, the washing of feet, the trial before Pilate and Herod, doubting Thomas and Peter\'s restoration), each a genuine Scripture/history/reflection lesson with no video required. Jesus and the Samaritan woman at Jacob\'s Well (John 4) was added afterward, during Reel-sourcing work, once a real coverage gap was confirmed, taking the total from 40 to 41. Still draft review status (docs/15), pending a named reviewer.' },
  { journeyId: 'moses-and-the-exodus', targetLessons: 30, gap: "Complete: reaches the 30 target exactly — the original 27 drafted lessons (birth of Moses through his death at Nebo) plus 3 new text-only lessons closing the final stretch of Deuteronomy and Numbers (Aaron's staff budding, Moses commissioning Joshua, and the Song of Moses). Still draft review status (docs/15), pending a named reviewer." },
  { journeyId: 'journey-of-abraham', targetLessons: 21, gap: "Published with 14 genuinely Abraham-specific lessons (the call of Abram through his own death, Genesis 12-25) — every real narrative beat of his own lifetime already covered, scripture-ref by scripture-ref, with none left to add without duplicating existing coverage. 7 short of the 21 target: a 2026 editorial-fit review found and removed an earlier reuse of 7 Jacob/Esau lessons here, since Jacob's own story happens after Abraham's death and does not genuinely belong in a journey named for Abraham himself (docs/31 Phase 18) — the remaining 7 would need new, Abraham-specific lessons (e.g. New Testament passages reflecting on his faith) not yet drafted, not a generational stretch or further reuse." },
  { journeyId: 'kingdom-of-david', targetLessons: 21, gap: "Complete: reaches the 21 target exactly — the original 19 lessons (Hannah's prayer through David's census) plus 2 of David's own psalms (Psalm 23's shepherd song, Psalm 51's prayer of repentance after Nathan's confrontation), already drafted and already used elsewhere in the app, genuinely about David himself rather than his successor (a 2026 editorial-fit review replaced an earlier Solomon-succession reuse here for exactly that reason — docs/31 Phase 18). Still draft review status (docs/15), pending a named reviewer." },
  { journeyId: 'journey-of-joseph', targetLessons: 14, gap: 'Complete: reaches the 14 target exactly — the original 11 lessons (sold into slavery through his death) plus 3 new text-only lessons on angles the Genesis narrative itself had already fully covered (Joseph managing the famine in Genesis 47, Psalm 105\'s retelling of his story, and Stephen\'s retelling of it in Acts 7). Still draft review status (docs/15), pending a named reviewer.' },
  { journeyId: 'pauls-missionary-journeys', targetLessons: 21, gap: 'Complete: reaches the 21 target exactly — the original 18 lessons (the first journey through his epistles) plus 3 new text-only lessons closing real narrative gaps in Acts (Timothy joining the second journey, Thessalonica and Berea, and the farewell to the Ephesian elders at Miletus). Still draft review status (docs/15), pending a named reviewer.' },
  { journeyId: 'women-of-the-bible', targetLessons: 30, gap: 'Complete: reaches the 30 target exactly — the original 14 lessons plus 3 already-drafted lessons reused from elsewhere (the Song of Miriam, Rahab, Elijah and the widow at Zarephath) and 13 new text-only lessons naming additional women by name (Miriam\'s own story, the daughters of Zelophehad, Mary\'s annunciation, Elizabeth, Mary Magdalene, Martha and Mary of Bethany, the sinful woman who anointed Jesus, the bleeding woman, the Syrophoenician woman, the woman bent eighteen years, the widow\'s two coins, Lydia, and Priscilla). Still draft review status (docs/15), pending a named reviewer.' },
  { journeyId: 'miracles-of-jesus', targetLessons: 30, gap: 'Complete: reaches the 30 target exactly — the original 10 located miracle stops plus 20 new text-only miracle lessons (three shared with Women of the Bible: the bleeding woman, the Syrophoenician woman, and the woman bent eighteen years), each a genuine Scripture/history/reflection lesson with no new footage required. Still draft review status (docs/15), pending a named reviewer.' },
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
