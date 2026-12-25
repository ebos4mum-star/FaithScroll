import { cardsForTopic, type EncouragementCard } from './cards';
import type { MultiDayProgress } from '../db/library';

/**
 * Optional multi-day spiritual experience for a For Your Heart topic (Round 3 -- the owner's "optional
 * multi-day devotional experience" item, previously audited and recorded as genuinely not built, see docs/32
 * §6). A "day" is simply one of the topic's own existing cardsForTopic() cards, in their existing order --
 * no new editorial content is written here, only sequencing and self-paced progress over what already
 * exists. Production behaviour follows the same already-established card gating: a topic with zero live
 * cards (today, every topic in production, until a reviewer approves one) correctly offers no journey at all.
 */
export interface MultiDayDay { index: number; card: EncouragementCard }

/** A topic's days, in order. Empty when the topic has no live cards. Never fabricates a day. */
export function multiDayDays(topicId: string): MultiDayDay[] {
  return cardsForTopic(topicId).map((card, index) => ({ index, card }));
}

/** A journey is only offered as "multi-day" once a topic has at least 2 cards; a single card is just "Begin My Moment". */
export const hasMultiDayJourney = (topicId: string): boolean => multiDayDays(topicId).length >= 2;

export function nextUnstartedDay(days: MultiDayDay[], progress: MultiDayProgress | null): MultiDayDay | null {
  const done = new Set(progress?.completedDays ?? []);
  return days.find((d) => !done.has(d.index)) ?? null;
}

export const isMultiDayComplete = (days: MultiDayDay[], progress: MultiDayProgress | null): boolean =>
  days.length > 0 && days.every((d) => (progress?.completedDays ?? []).includes(d.index));

/** "A" or "An" before a day count, by how the number is actually spoken (e.g. 8 -> "eight", 11 -> "eleven",
 * both vowel-sound; 5 -> "five", 10 -> "ten", consonant-sound). Covers the realistic range of cards per topic. */
export function article(n: number): 'A' | 'An' {
  const vowelSoundOnes = new Set([8, 11, 18]);
  const last = n % 100 < 20 ? n % 100 : n % 10;
  return vowelSoundOnes.has(last) ? 'An' : 'A';
}
