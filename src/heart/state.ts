import type { Stores } from '../db/open';
import type { Repository } from '../db/repository';
import { localDate } from '../daily/journey';
import { topicById, DEFAULT_FEATURED } from './topics';
import { cardById, type EncouragementCard } from './cards';

const KEY = 'heart.state';
export const HEART_PACK_PREFIX = 'heart:';
/** packId prefix for a private reflection written against one encouragement card (src/db/library reflections, kind 'free'). */
export const HEART_REFLECTION_PREFIX = 'heart-reflection:';
export const heartReflectionPackId = (topicId: string, cardId: string): string => `${HEART_REFLECTION_PREFIX}${topicId}:${cardId}`;
export const isHeartReflectionId = (id: string): boolean => id.startsWith(HEART_REFLECTION_PREFIX);
/** Parses a heart-reflection packId back into its card, for display ("Topic — Card title"). */
export const heartReflectionCard = (id: string): EncouragementCard | null => {
  if (!isHeartReflectionId(id)) return null;
  const cardId = id.slice(HEART_REFLECTION_PREFIX.length).split(':')[1];
  return cardId ? cardById(cardId) : null;
};

export interface SavedEncouragement { cardId: string; savedAt: number }
export interface HeartState {
  favoriteTopicIds: string[];
  /** User-customized featured topics for Daily Faith → Today. Falls back to DEFAULT_FEATURED when empty. */
  featuredTopicIds: string[];
  savedCards: SavedEncouragement[];
  /** Resume position: the last topic and card the user had open. */
  lastTopicId: string | null;
  lastCardId: string | null;
  /** Topics recently opened (most recent first, capped), for the "Recently explored" row. */
  recentTopicIds: string[];
  /** One qualifying "Finish My Moment" per local calendar day, so a session cannot inflate the streak by itself. */
  lastMomentFinishedOn: string | null;
}
const EMPTY: HeartState = { favoriteTopicIds: [], featuredTopicIds: [], savedCards: [], lastTopicId: null, lastCardId: null, recentTopicIds: [], lastMomentFinishedOn: null };

export function cleanHeartState(raw: unknown): HeartState {
  if (!raw || typeof raw !== 'object') return { ...EMPTY };
  const r = raw as Partial<HeartState>;
  const ids = (v: unknown) => Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && !!topicById(x)))] : [];
  const savedCards: SavedEncouragement[] = Array.isArray(r.savedCards)
    ? [...new Map((r.savedCards as Partial<SavedEncouragement>[])
        .filter((s): s is SavedEncouragement => typeof s?.cardId === 'string' && !!cardById(s.cardId))
        .map((s) => [s.cardId, { cardId: s.cardId, savedAt: Number(s.savedAt) || Date.now() }] as const)).values()]
    : [];
  return {
    favoriteTopicIds: ids(r.favoriteTopicIds),
    featuredTopicIds: ids(r.featuredTopicIds),
    savedCards,
    lastTopicId: typeof r.lastTopicId === 'string' && topicById(r.lastTopicId) ? r.lastTopicId : null,
    lastCardId: typeof r.lastCardId === 'string' && cardById(r.lastCardId) ? r.lastCardId : null,
    recentTopicIds: ids(r.recentTopicIds).slice(0, 10),
    lastMomentFinishedOn: typeof r.lastMomentFinishedOn === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.lastMomentFinishedOn) ? r.lastMomentFinishedOn : null,
  };
}

export async function loadHeart(repo: Repository): Promise<HeartState> {
  const raw = await repo.getPref(KEY).catch(() => null);
  if (!raw) return { ...EMPTY };
  try { return cleanHeartState(JSON.parse(raw)); } catch { return { ...EMPTY }; }
}
async function save(repo: Repository, state: HeartState): Promise<void> { await repo.setPref(KEY, JSON.stringify(state)); }
export const saveHeart = save;

/** Merges a restored heart state into the current one: favorites, featured picks and saved cards only ever grow. */
export function mergeHeart(current: HeartState, incoming: HeartState): HeartState {
  return {
    favoriteTopicIds: [...new Set([...current.favoriteTopicIds, ...incoming.favoriteTopicIds])],
    featuredTopicIds: current.featuredTopicIds.length ? current.featuredTopicIds : incoming.featuredTopicIds,
    savedCards: [...new Map([...current.savedCards, ...incoming.savedCards].map((s) => [s.cardId, s])).values()],
    lastTopicId: current.lastTopicId ?? incoming.lastTopicId,
    lastCardId: current.lastCardId ?? incoming.lastCardId,
    recentTopicIds: current.recentTopicIds.length ? current.recentTopicIds : incoming.recentTopicIds,
    lastMomentFinishedOn: current.lastMomentFinishedOn && incoming.lastMomentFinishedOn ? (current.lastMomentFinishedOn > incoming.lastMomentFinishedOn ? current.lastMomentFinishedOn : incoming.lastMomentFinishedOn) : (current.lastMomentFinishedOn ?? incoming.lastMomentFinishedOn),
  };
}

export const featuredTopics = (state: HeartState): string[] => (state.featuredTopicIds.length ? state.featuredTopicIds : DEFAULT_FEATURED);
export const isSaved = (state: HeartState, cardId: string): boolean => state.savedCards.some((s) => s.cardId === cardId);

export async function toggleFavoriteTopic(repo: Repository, topicId: string): Promise<HeartState> {
  const state = await loadHeart(repo);
  state.favoriteTopicIds = state.favoriteTopicIds.includes(topicId) ? state.favoriteTopicIds.filter((x) => x !== topicId) : [...state.favoriteTopicIds, topicId];
  await save(repo, state);
  return state;
}
export async function setFeaturedTopics(repo: Repository, topicIds: string[]): Promise<HeartState> {
  const state = await loadHeart(repo);
  state.featuredTopicIds = topicIds.slice(0, 6);
  await save(repo, state);
  return state;
}
export async function toggleSavedCard(repo: Repository, cardId: string): Promise<HeartState> {
  const state = await loadHeart(repo);
  state.savedCards = isSaved(state, cardId) ? state.savedCards.filter((s) => s.cardId !== cardId) : [{ cardId, savedAt: Date.now() }, ...state.savedCards];
  await save(repo, state);
  return state;
}
/** Clears "recently explored" and the resume position, without touching deliberate saves or favorites. */
export async function clearEncouragementHistory(repo: Repository): Promise<HeartState> {
  const state = await loadHeart(repo);
  state.recentTopicIds = [];
  state.lastTopicId = null;
  state.lastCardId = null;
  await save(repo, state);
  return state;
}
/** Clears every saved encouragement card (the deliberate "Save" list), leaving history and favorites untouched. */
export async function clearSavedEncouragement(repo: Repository): Promise<HeartState> {
  const state = await loadHeart(repo);
  state.savedCards = [];
  await save(repo, state);
  return state;
}
export async function recordOpened(repo: Repository, topicId: string, cardId: string | null): Promise<HeartState> {
  const state = await loadHeart(repo);
  state.lastTopicId = topicId;
  state.lastCardId = cardId;
  state.recentTopicIds = [topicId, ...state.recentTopicIds.filter((t) => t !== topicId)].slice(0, 10);
  await save(repo, state);
  return state;
}

/**
 * "Finish My Moment": a deliberate completion action, reusing the SAME unified Daily Faith streak as Five Minutes with God
 * and Walk Through the Bible (never a separate topic streak). At most one qualifying day per local calendar day — calling
 * this again today is a harmless no-op for the streak (`completeDay` only ever sets `completed_at` once).
 */
export async function finishMoment(stores: Stores, topicId: string, cardId: string): Promise<HeartState> {
  const state = await loadHeart(stores.repo);
  const today = localDate();
  if (state.lastMomentFinishedOn !== today) {
    state.lastMomentFinishedOn = today;
    await save(stores.repo, state);
  }
  await stores.library.startDay(today, `${HEART_PACK_PREFIX}${topicId}`).catch(() => {});
  await stores.library.completeDay(today).catch(() => {});
  return recordOpened(stores.repo, topicId, cardId);
}
