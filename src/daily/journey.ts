import type { LocationPack, Post } from '../types';
import { READING_PLAN } from './readingPlan';
import { featuresOf } from '../reco/engine';

export const JOURNEY_STEPS = ['scripture', 'watch', 'teaching', 'prayer', 'reflect'] as const;
export type JourneyStep = (typeof JOURNEY_STEPS)[number];
export const STEP_LABEL: Record<JourneyStep, string> = { scripture: 'Scripture', watch: 'Watch', teaching: 'Teaching', prayer: 'Prayer', reflect: 'Reflect' };
/** The same five steps for a reading journey: Watch becomes a quiet second reading, Teaching becomes the chapter around the passage. */
export const READING_STEP_LABEL: Record<JourneyStep, string> = { scripture: 'Scripture', watch: 'Pause', teaching: 'In context', prayer: 'Prayer', reflect: 'Reflect' };
export const STEP_MINUTES: Record<JourneyStep, number> = { scripture: 1, watch: 1, teaching: 1, prayer: 1, reflect: 1 };

/**
 * `pack` is null for a "reading" journey: a passage from the reading plan with neutral prompts, used when there is no published story. It needs
 * no catalog, no video and no editorial text, so Five Minutes with God works from the first launch.
 */
export interface Journey { date: string; pack: LocationPack | null; post: Post | null; scripture: { reference: string; summary: string }; reflectionPrompt: string }

/** Stored as the journey's pack id for a reading journey, so history and personal records keep working with the existing tables. */
export const REF_PREFIX = 'ref:';
export const isReadingId = (id: string) => id.startsWith(REF_PREFIX);

export const READING_PROMPTS = [
  'What is one word or phrase from this passage that stays with you? Why might it?',
  'Who is speaking in this passage, and to whom? What stands out to you?',
  'What does this passage show you about God? What does it show you about people?',
  'Is there something here to thank God for, to ask God about, or to do today?',
  'Read the passage once more slowly. What do you notice that you missed the first time?',
];
export const READING_PRAYER_STEPS = ['Be still for a moment and ask God to speak to you through what you read.', 'Thank God for something in this passage.', 'Bring to God what is on your heart today, in your own words.', 'Finish by listening quietly for a minute.'];

/** YYYY-MM-DD in the device's local time zone. */
export function localDate(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/**
 * Deterministic pick: a pack the user has not completed recently, preferring interest matches.
 * Same date + same inputs => same journey, so reopening the app never changes today's journey.
 */
export function pickJourneyPack(date: string, posts: Post[], interests: string[], completedPackIdsByRecency: string[]): LocationPack {
  const packs = [...new Map(posts.map((p) => [p.pack.id, p.pack])).values()];
  const recent = new Set(completedPackIdsByRecency.slice(0, Math.max(0, packs.length - 3)));
  let pool = packs.filter((k) => !recent.has(k.id));
  if (!pool.length) pool = packs;
  const ints = interests.map((i) => i.toLowerCase());
  const matching = ints.length ? pool.filter((k) => ints.some((i) => featuresOf({ pack: k } as Post).some((f) => f.includes(i)))) : [];
  const final = matching.length ? matching : pool;
  return final[hash(date) % final.length];
}

/** A passage the person has not read recently, the same all day. `pastIds` are earlier journeys' ids, newest first. */
export function pickReadingRef(date: string, pastIds: string[]): string {
  const past = pastIds.filter(isReadingId).map((x) => x.slice(REF_PREFIX.length));
  const recent = new Set(past.slice(0, Math.max(0, READING_PLAN.length - 10)));
  const pool = READING_PLAN.filter((r) => !recent.has(r));
  const list = pool.length ? pool : READING_PLAN;
  return list[hash(date + 'reading') % list.length];
}
export function buildReadingJourney(date: string, reference: string): Journey {
  return { date, pack: null, post: null, scripture: { reference, summary: '' }, reflectionPrompt: READING_PROMPTS[hash(date + reference) % READING_PROMPTS.length] };
}

export function buildJourney(date: string, pack: LocationPack, posts: Post[]): Journey {
  const post = posts.find((p) => p.pack.id === pack.id) ?? null;
  const scripture = pack.scripture[hash(date + pack.id) % pack.scripture.length];
  const prompts = [pack.reflection, ...(pack.reflectionQuestions ?? [])].filter((x): x is string => !!x);
  const reflectionPrompt = prompts.length ? prompts[hash(date + pack.id + 'q') % prompts.length] : `What is one thing from ${pack.name} you can carry into today?`;
  return { date, pack, post, scripture, reflectionPrompt };
}

export const isComplete = (steps: Record<string, boolean>): boolean => JOURNEY_STEPS.every((s) => steps[s]);
