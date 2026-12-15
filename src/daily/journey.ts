import type { LocationPack, Post } from '../types';
import { featuresOf } from '../reco/engine';

export const JOURNEY_STEPS = ['scripture', 'watch', 'teaching', 'prayer', 'reflect'] as const;
export type JourneyStep = (typeof JOURNEY_STEPS)[number];
export const STEP_LABEL: Record<JourneyStep, string> = { scripture: 'Scripture', watch: 'Watch', teaching: 'Teaching', prayer: 'Prayer', reflect: 'Reflect' };
export const STEP_MINUTES: Record<JourneyStep, number> = { scripture: 1, watch: 1, teaching: 1, prayer: 1, reflect: 1 };

export interface Journey { date: string; pack: LocationPack; post: Post | null; scripture: LocationPack['scripture'][number]; reflectionPrompt: string }

/** YYYY-MM-DD in the device's local time zone. */
export function localDate(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function hash(s: string): number {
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

export function buildJourney(date: string, pack: LocationPack, posts: Post[]): Journey {
  const post = posts.find((p) => p.pack.id === pack.id) ?? null;
  const scripture = pack.scripture[hash(date + pack.id) % pack.scripture.length];
  const prompts = [pack.reflection, ...(pack.reflectionQuestions ?? [])].filter((x): x is string => !!x);
  const reflectionPrompt = prompts.length ? prompts[hash(date + pack.id + 'q') % prompts.length] : `What is one thing from ${pack.name} you can carry into today?`;
  return { date, pack, post, scripture, reflectionPrompt };
}

export const isComplete = (steps: Record<string, boolean>): boolean => JOURNEY_STEPS.every((s) => steps[s]);
