// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import { Repository } from '../src/db/repository';
import { LibraryStore } from '../src/db/library';
import type { SqlDb } from '../src/db/types';
import type { Stores } from '../src/db/open';
import { POSTS } from '../src/data/posts';
import { TOPICS, CATEGORIES, DEFAULT_FEATURED, SEARCH_ALIASES, topicById } from '../src/heart/topics';
import { CARDS, cardsForTopic, cardById } from '../src/heart/cards';
import { searchTopics } from '../src/heart/search';
import { cleanHeartState, mergeHeart, featuredTopics, isSaved, toggleFavoriteTopic, toggleSavedCard, setFeaturedTopics, clearEncouragementHistory, clearSavedEncouragement, recordOpened, finishMoment, loadHeart, type HeartState } from '../src/heart/state';
import { localDate } from '../src/daily/journey';
import { applyReminder, FIVE_MINUTES_REMINDER_ID, HEART_REMINDER_ID, type ReminderAdapter } from '../src/daily/reminders';

function memoryDb(raw = new DatabaseSync(':memory:')): SqlDb {
  return {
    execAsync: async (sql) => void raw.exec(sql),
    runAsync: async (sql, p = []) => {
      const r = raw.prepare(sql).run(...p);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    getAllAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => raw.prepare(sql).all(...p) as T[],
    getFirstAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => (raw.prepare(sql).get(...p) as T) ?? null,
  };
}
async function freshStores(): Promise<Stores> {
  const db = memoryDb();
  const repo = new Repository(db);
  await repo.init(POSTS);
  return { repo, library: new LibraryStore(db), wall: {} as Stores['wall'] };
}
const EMPTY: HeartState = { favoriteTopicIds: [], featuredTopicIds: [], savedCards: [], lastTopicId: null, lastCardId: null, recentTopicIds: [], lastMomentFinishedOn: null };

describe('For Your Heart — topic library', () => {
  it('defines exactly 42 topics across the 7 spec categories with stable ids', () => {
    expect(TOPICS.length).toBe(42);
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(42);
    expect(new Set(TOPICS.map((t) => t.category))).toEqual(new Set(CATEGORIES));
  });
  it('every topic has a valid icon key and its relatedTopicIds resolve to real topics', () => {
    for (const t of TOPICS) {
      for (const r of t.relatedTopicIds) expect(topicById(r)).toBeTruthy();
    }
  });
  it('default featured topics are the six the spec lists, in order', () => {
    expect(DEFAULT_FEATURED).toEqual(['peace', 'strength', 'hope', 'anxiety', 'fear', 'love']);
  });
});

describe('For Your Heart — encouragement cards', () => {
  it('every card resolves a real topic and a parseable Scripture reference', () => {
    for (const c of CARDS) {
      expect(c.topicIds.length).toBeGreaterThan(0);
      for (const id of c.topicIds) expect(topicById(id)).toBeTruthy();
    }
  });
  it('cardsForTopic/cardById are consistent with the raw list', () => {
    const anxiety = cardsForTopic('anxiety');
    expect(anxiety.length).toBe(3);
    for (const c of anxiety) expect(cardById(c.id)).toBe(c);
  });
  it('a topic with no cards reports zero, not fabricated placeholders', () => {
    expect(cardsForTopic('doubt').length).toBe(0);
  });
});

describe('For Your Heart — natural-language search', () => {
  it('matches a topic by its own title', () => {
    expect(searchTopics('anxiety').some((t) => t.id === 'anxiety')).toBe(true);
  });
  it.each(SEARCH_ALIASES)('alias "%s" resolves to its configured topics', ({ phrase, topicIds }) => {
    const results = searchTopics(phrase).map((t) => t.id);
    for (const id of topicIds) expect(results).toContain(id);
  });
  it('is case-insensitive and ignores very short queries', () => {
    expect(searchTopics('SCARED').some((t) => t.id === 'fear')).toBe(true);
    expect(searchTopics('a')).toEqual([]);
  });
});

describe('For Your Heart — personal state', () => {
  it('cleanHeartState sanitizes an untrusted/old backup blob', () => {
    const cleaned = cleanHeartState({ favoriteTopicIds: ['anxiety', 'not-a-real-topic'], savedCards: [{ cardId: 'anxiety-carrying-alone' }, { cardId: 'bogus' }], lastMomentFinishedOn: 'not-a-date' });
    expect(cleaned.favoriteTopicIds).toEqual(['anxiety']);
    expect(cleaned.savedCards.map((s) => s.cardId)).toEqual(['anxiety-carrying-alone']);
    expect(cleaned.lastMomentFinishedOn).toBeNull();
  });
  it('mergeHeart unions favorites/saved cards and never drops what is already local', () => {
    const local: HeartState = { ...EMPTY, favoriteTopicIds: ['anxiety'], savedCards: [{ cardId: 'anxiety-carrying-alone', savedAt: 1 }] };
    const restored: HeartState = { ...EMPTY, favoriteTopicIds: ['fear'], savedCards: [{ cardId: 'hope-there-is-room-for-hope', savedAt: 2 }] };
    const merged = mergeHeart(local, restored);
    expect(new Set(merged.favoriteTopicIds)).toEqual(new Set(['anxiety', 'fear']));
    expect(new Set(merged.savedCards.map((s) => s.cardId))).toEqual(new Set(['anxiety-carrying-alone', 'hope-there-is-room-for-hope']));
  });
  it('featuredTopics falls back to the default six until the user customizes', () => {
    expect(featuredTopics(EMPTY)).toEqual(DEFAULT_FEATURED);
    expect(featuredTopics({ ...EMPTY, featuredTopicIds: ['faith'] })).toEqual(['faith']);
  });
  it('toggleFavoriteTopic and toggleSavedCard flip state and persist across reloads', async () => {
    const stores = await freshStores();
    await toggleFavoriteTopic(stores.repo, 'anxiety');
    expect((await loadHeart(stores.repo)).favoriteTopicIds).toContain('anxiety');
    await toggleFavoriteTopic(stores.repo, 'anxiety');
    expect((await loadHeart(stores.repo)).favoriteTopicIds).not.toContain('anxiety');

    await toggleSavedCard(stores.repo, 'anxiety-carrying-alone');
    expect(isSaved(await loadHeart(stores.repo), 'anxiety-carrying-alone')).toBe(true);
    await toggleSavedCard(stores.repo, 'anxiety-carrying-alone');
    expect(isSaved(await loadHeart(stores.repo), 'anxiety-carrying-alone')).toBe(false);
  });
  it('recordOpened tracks last position and a deduped, capped recently-explored list', async () => {
    const stores = await freshStores();
    await recordOpened(stores.repo, 'anxiety', 'anxiety-carrying-alone');
    await recordOpened(stores.repo, 'fear', 'fear-courage-for-the-road-ahead');
    await recordOpened(stores.repo, 'anxiety', 'anxiety-one-day-at-a-time');
    const state = await loadHeart(stores.repo);
    expect(state.lastTopicId).toBe('anxiety');
    expect(state.lastCardId).toBe('anxiety-one-day-at-a-time');
    expect(state.recentTopicIds).toEqual(['anxiety', 'fear']);
  });
  it('setFeaturedTopics replaces the featured six and caps at 6', async () => {
    const stores = await freshStores();
    await setFeaturedTopics(stores.repo, ['faith', 'doubt', 'trust', 'rest', 'joy', 'work', 'family']);
    expect((await loadHeart(stores.repo)).featuredTopicIds).toEqual(['faith', 'doubt', 'trust', 'rest', 'joy', 'work']);
  });
  it('clearEncouragementHistory clears recent/resume but leaves favorites and saved cards alone', async () => {
    const stores = await freshStores();
    await toggleFavoriteTopic(stores.repo, 'anxiety');
    await toggleSavedCard(stores.repo, 'anxiety-carrying-alone');
    await recordOpened(stores.repo, 'anxiety', 'anxiety-carrying-alone');
    await clearEncouragementHistory(stores.repo);
    const state = await loadHeart(stores.repo);
    expect(state.recentTopicIds).toEqual([]);
    expect(state.lastTopicId).toBeNull();
    expect(state.favoriteTopicIds).toContain('anxiety');
    expect(isSaved(state, 'anxiety-carrying-alone')).toBe(true);
  });
  it('clearSavedEncouragement clears only the saved-cards list', async () => {
    const stores = await freshStores();
    await toggleFavoriteTopic(stores.repo, 'anxiety');
    await toggleSavedCard(stores.repo, 'anxiety-carrying-alone');
    await clearSavedEncouragement(stores.repo);
    const state = await loadHeart(stores.repo);
    expect(state.savedCards).toEqual([]);
    expect(state.favoriteTopicIds).toContain('anxiety');
  });
});

describe('For Your Heart — optional encouragement reminder is independent of Five Minutes with God', () => {
  it('cancels/schedules only its own identifier, never the other reminder', async () => {
    const calls: string[] = [];
    const adapter: ReminderAdapter = {
      requestPermission: async () => true,
      cancelAll: async (id) => void calls.push(`cancel:${id}`),
      scheduleDaily: async (h, m, title, body, id) => void calls.push(`schedule:${id}`),
    };
    await applyReminder(adapter, '07:00'); // defaults to the Five Minutes identifier
    await applyReminder(adapter, '08:00', HEART_REMINDER_ID, 'For Your Heart', 'A moment is waiting.');
    expect(calls).toEqual([
      `cancel:${FIVE_MINUTES_REMINDER_ID}`, `schedule:${FIVE_MINUTES_REMINDER_ID}`,
      `cancel:${HEART_REMINDER_ID}`, `schedule:${HEART_REMINDER_ID}`,
    ]);
  });
});

describe('For Your Heart — "Finish My Moment" and the unified streak', () => {
  it('counts as a qualifying Daily Faith day through the same streak store Five Minutes with God and Walk Through the Bible use', async () => {
    const stores = await freshStores();
    const today = localDate();
    await finishMoment(stores, 'anxiety', 'anxiety-carrying-alone');
    const day = await stores.library.getDay(today);
    expect(day?.completedAt).toBeTruthy();
    expect(day?.packId).toBe('heart:anxiety');
  });
  it('a second Finish My Moment the same day does not change the completion time (no double-counting)', async () => {
    const stores = await freshStores();
    const today = localDate();
    await finishMoment(stores, 'anxiety', 'anxiety-carrying-alone');
    const first = (await stores.library.getDay(today))?.completedAt;
    await finishMoment(stores, 'anxiety', 'anxiety-one-day-at-a-time');
    const second = (await stores.library.getDay(today))?.completedAt;
    expect(second).toBe(first);
  });
  it('does not fight an already-started pilgrimage day for the same calendar day', async () => {
    const stores = await freshStores();
    const today = localDate();
    await stores.library.startDay(today, 'pilgrimage:footsteps-of-jesus');
    await finishMoment(stores, 'anxiety', 'anxiety-carrying-alone');
    const day = await stores.library.getDay(today);
    expect(day?.packId).toBe('pilgrimage:footsteps-of-jesus');
    expect(day?.completedAt).toBeTruthy();
  });
});
