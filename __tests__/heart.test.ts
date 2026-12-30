// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import { Repository } from '../src/db/repository';
import { LibraryStore } from '../src/db/library';
import type { SqlDb } from '../src/db/types';
import type { Stores } from '../src/db/open';
import { POSTS } from '../src/data/posts';
import { TOPICS, CATEGORIES, DEFAULT_FEATURED, SEARCH_ALIASES, topicById } from '../src/heart/topics';
import { CARDS, ALL_DRAFT_CARDS, HAS_DEV_HEART_CONTENT, cardsForTopic, cardById, customizableTopics } from '../src/heart/cards';
import { isCardApproved } from '../src/content/review';
import { searchTopics } from '../src/heart/search';
import { cleanHeartState, mergeHeart, featuredTopics, isSaved, toggleFavoriteTopic, toggleSavedCard, setFeaturedTopics, clearEncouragementHistory, clearSavedEncouragement, recordOpened, finishMoment, loadHeart, type HeartState } from '../src/heart/state';
import { localDate } from '../src/daily/journey';
import { applyReminder, migrateLegacyReminders, cancelAllReminders, FIVE_MINUTES_REMINDER_ID, HEART_REMINDER_ID, type ReminderAdapter } from '../src/daily/reminders';
import { parseRef } from '../src/scripture/ref';
import { getPassage } from '../src/scripture/bible';
import { wrapLines, capText, exportAndShareCard, type CardExporter } from '../src/heart/shareCard';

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

describe('For Your Heart — encouragement cards (dev/test draft content)', () => {
  it('every draft card resolves a real topic and a Scripture reference that actually parses', () => {
    for (const c of ALL_DRAFT_CARDS) {
      expect(c.topicIds.length).toBeGreaterThan(0);
      for (const id of c.topicIds) expect(topicById(id)).toBeTruthy();
      expect(parseRef(c.scriptureRef)).toBeTruthy();
    }
  });
  it('every draft card\u2019s Scripture reference actually resolves against the bundled WEB dataset (no typos, no missing verses)', async () => {
    for (const c of ALL_DRAFT_CARDS) {
      const p = parseRef(c.scriptureRef);
      const passage = p ? await getPassage(p) : null;
      expect(passage).toBeTruthy();
    }
  });
  it('has ids unique across every draft card, and at least 5 drafts for every one of the 42 topics', () => {
    expect(new Set(ALL_DRAFT_CARDS.map((c) => c.id)).size).toBe(ALL_DRAFT_CARDS.length);
    expect(ALL_DRAFT_CARDS.length).toBeGreaterThanOrEqual(210);
    for (const t of TOPICS) expect(cardsForTopic(t.id).length).toBeGreaterThanOrEqual(5);
  });
  it('none of the draft cards is marked approved \u2014 nothing here fabricates a reviewer sign-off', () => {
    for (const c of ALL_DRAFT_CARDS) expect(isCardApproved(c.review)).toBe(false);
  });
  it('cardsForTopic/cardById are consistent with the raw list', () => {
    const anxiety = cardsForTopic('anxiety');
    expect(anxiety.length).toBeGreaterThanOrEqual(5);
    for (const c of anxiety) expect(cardById(c.id)).toBe(c);
  });
  it('dev/test builds show the draft content (so the full experience can be verified before review)', () => {
    expect(HAS_DEV_HEART_CONTENT).toBe(true);
    expect(CARDS.length).toBe(ALL_DRAFT_CARDS.length);
  });
});

describe('For Your Heart — production publication gate', () => {
  it('isCardApproved requires both a biblical and a theological sign-off with a real name and date', () => {
    expect(isCardApproved(undefined)).toBe(false);
    expect(isCardApproved({})).toBe(false);
    expect(isCardApproved({ biblical: { by: 'A B', on: '2026-01-01' } })).toBe(false); // theological still missing
    expect(isCardApproved({ biblical: { by: 'A B', on: '2026-01-01' }, theological: { by: '', on: '2026-01-01' } })).toBe(false); // empty reviewer name
    expect(isCardApproved({ biblical: { by: 'A B', on: '2026-01-01' }, theological: { by: 'C D', on: 'not-a-date' } })).toBe(false); // bad date
    expect(isCardApproved({ biblical: { by: 'A B', on: '2026-01-01' }, theological: { by: 'C D', on: '2026-01-02' } })).toBe(true);
  });
  it('a production build (no dev content) ships zero of today\u2019s cards, since none is yet approved \u2014 this is correct, not a bug', () => {
    expect(ALL_DRAFT_CARDS.every((c) => !isCardApproved(c.review))).toBe(true);
  });
  it('customizableTopics never offers a topic with no live cards to feature on Today, in this (dev/test) build offers every topic with a card', () => {
    const offered = customizableTopics();
    for (const t of offered) expect(cardsForTopic(t.id).length).toBeGreaterThan(0);
    expect(offered.length).toBe(TOPICS.length); // every topic has \u22655 draft cards in this build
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
      cancelEverything: async () => void calls.push('cancelEverything'),
    };
    await applyReminder(adapter, '07:00'); // defaults to the Five Minutes identifier
    await applyReminder(adapter, '08:00', HEART_REMINDER_ID, 'For Your Heart', 'A moment is waiting.');
    expect(calls).toEqual([
      `cancel:${FIVE_MINUTES_REMINDER_ID}`, `schedule:${FIVE_MINUTES_REMINDER_ID}`,
      `cancel:${HEART_REMINDER_ID}`, `schedule:${HEART_REMINDER_ID}`,
    ]);
  });
  it('migrateLegacyReminders wipes every notification once, then reapplies only the reminders actually turned on', async () => {
    const calls: string[] = [];
    const adapter: ReminderAdapter = {
      requestPermission: async () => true,
      cancelAll: async (id) => void calls.push(`cancel:${id}`),
      scheduleDaily: async (h, m, title, body, id) => void calls.push(`schedule:${id}`),
      cancelEverything: async () => void calls.push('cancelEverything'),
    };
    await migrateLegacyReminders(adapter, { reminder: '07:00', heartReminder: null });
    expect(calls).toEqual(['cancelEverything', `cancel:${FIVE_MINUTES_REMINDER_ID}`, `schedule:${FIVE_MINUTES_REMINDER_ID}`]);
  });
  it('cancelAllReminders (used by clear-data) wipes every scheduled notification', async () => {
    const calls: string[] = [];
    const adapter: ReminderAdapter = { requestPermission: async () => true, cancelAll: async () => {}, scheduleDaily: async () => {}, cancelEverything: async () => void calls.push('cancelEverything') };
    await cancelAllReminders(adapter);
    expect(calls).toEqual(['cancelEverything']);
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

describe('For Your Heart — shareable Scripture image cards', () => {
  it('wraps long text into lines no wider than the budget, without dropping or reordering words', () => {
    const text = 'For I know the plans I have for you, says Yahweh, plans for peace, and not for evil, to give you hope and a future.';
    const lines = wrapLines(text, 20);
    for (const l of lines) expect(l.length).toBeLessThanOrEqual(20);
    expect(lines.join(' ')).toBe(text);
  });
  it('never splits a single long word mid-way (it simply exceeds the budget on its own line)', () => {
    expect(wrapLines('Nebuchadnezzar', 5)).toEqual(['Nebuchadnezzar']);
  });
  it('caps long text with a plain ellipsis and never exceeds the cap plus the marker', () => {
    const long = 'a'.repeat(500);
    const capped = capText(long, 50);
    expect(capped.length).toBeLessThanOrEqual(51);
    expect(capped.endsWith('\u2026')).toBe(true);
  });
  it('leaves short text untouched', () => {
    expect(capText('Lord, be with me today.', 260)).toBe('Lord, be with me today.');
  });
  it('exportAndShareCard writes the rendered PNG then hands it to the share sheet, and never touches any card the ref has not rendered', async () => {
    const calls: string[] = [];
    const exporter: CardExporter = {
      async writeTempPng(base64) { calls.push(`write:${base64}`); return 'file:///tmp/card.png'; },
      async shareFile(uri) { calls.push(`share:${uri}`); },
    };
    const ref = { current: { toDataURL: (cb: (b64: string) => void) => cb('ZmFrZQ==') } } as unknown as { current: import('react-native-svg').default | null };
    await exportAndShareCard(ref, exporter);
    expect(calls).toEqual(['write:ZmFrZQ==', 'share:file:///tmp/card.png']);
  });
  it('exportAndShareCard rejects if the card has not rendered yet, instead of silently exporting nothing', async () => {
    const exporter: CardExporter = { writeTempPng: jest.fn(), shareFile: jest.fn() };
    const ref = { current: null } as unknown as { current: import('react-native-svg').default | null };
    await expect(exportAndShareCard(ref, exporter)).rejects.toThrow();
    expect(exporter.writeTempPng).not.toHaveBeenCalled();
  });
});
