import { isCardApproved } from '../content/review';
import type { CardReview } from '../types';
import { TOPICS, type Topic } from './topics';

/**
 * Encouragement cards for For Your Heart (FaithScroll V1 §10).
 *
 * Production publication gate (mirrors ../content/review.ts, used for location packs): a card is live only once
 * `isCardApproved(card.review)` is true — a named human reviewer has signed both a biblical-accuracy and a
 * theological-review attestation, with a real name and a YYYY-MM-DD date. Nothing in this app can set that
 * attestation: it is recorded by a person, in source, the same way PackReview is for location packs.
 *
 * All draft content (unreviewed, including the original 9 content examples) lives in ./draftCards.ts, a
 * DEVELOPMENT-ONLY module — loaded only when `__DEV__` or `EXPO_PUBLIC_DEV_CONTENT=1` (same gate as
 * ../data/posts.ts), so a production bundle never contains it (the bundler drops the whole `require`). A
 * production build therefore ships only cards that have actually been approved; today that is none, so every
 * topic correctly shows "Being prepared" until a reviewer approves specific cards by editing their `review` field
 * in ./draftCards.ts (or, once approved, promoting them below into APPROVED_CARDS, which always ships).
 *
 * The underlying Scripture quotation itself is never stored here: it is resolved at render time from the canonical
 * WEB dataset (see ../scripture/bible.ts getPassage), so the quoted text always matches the bundled dataset exactly.
 */
export interface EncouragementCard {
  id: string;
  /** A card may belong to more than one topic (a single narrative can speak to several needs). */
  topicIds: string[];
  title: string;
  /** e.g. "1 Peter 5:7" or "Mark 4:35-41" — resolved live against the WEB dataset, never duplicated here. */
  scriptureRef: string;
  encouragement: string;
  context?: string;
  prayer?: string;
  reflection?: string;
  /** Existing catalog pack id (src/data/locations.ts) — only set when a real, already-published location genuinely matches. */
  relatedLocationId?: string;
  /** Existing journey id (src/pilgrimage/journeys.ts). */
  relatedJourneyId?: string;
  /** Absent = draft, not reviewed. See isCardApproved. */
  review?: CardReview;
}

/** Cards reviewed and approved by a named human reviewer, with real sign-off dates. Always ships, dev and production alike. Empty until a reviewer approves one. */
const APPROVED_CARDS: EncouragementCard[] = [];

type Dev = typeof import('./draftCards');
const dev: Dev | null = (__DEV__ || process.env.EXPO_PUBLIC_DEV_CONTENT === '1') ? (require('./draftCards') as Dev) : null;

/** True only when this build carries the draft encouragement-card content (for development and consumer-preview testing). */
export const HAS_DEV_HEART_CONTENT = dev !== null;

/** Every draft, approved or not — for dev/test rendering only. Never imported by anything that ships in production. */
export const ALL_DRAFT_CARDS: EncouragementCard[] = dev?.DRAFT_CARDS ?? [];

/**
 * The live card list. Development/test builds show every draft (approved or not) so the full experience can be
 * built and verified before review; a production build (no dev content) shows only APPROVED_CARDS, which ships
 * unconditionally. Deduplicated by id so a card promoted into APPROVED_CARDS is never shown twice in dev.
 */
export const CARDS: EncouragementCard[] = HAS_DEV_HEART_CONTENT
  ? [...APPROVED_CARDS, ...ALL_DRAFT_CARDS.filter((c) => !APPROVED_CARDS.some((a) => a.id === c.id))]
  : APPROVED_CARDS.filter((c) => isCardApproved(c.review));

/**
 * Item 3 — catalog-delivered cards (src/catalog/store.ts cards(), synced via src/catalog/sync.ts), applied here
 * so a reviewed card can appear in production without a new native app release. Unlike an event (whose draft
 * text already ships in every build), a card's draft content is dev-only in the bundle (see HAS_DEV_HEART_CONTENT
 * above), so the catalog must carry the whole card, not just a review flag — sync.ts's validateRemoteCard
 * already re-checks isCardApproved before this is ever called, so every card here is a real, complete sign-off,
 * never a fabricated one (CT-01). Mutates a module-level array that CARDS/cardsForTopic/cardById/
 * customizableTopics all already read, so every consumer sees it on its next read with no new plumbing.
 */
const CATALOG_CARDS: EncouragementCard[] = [];
export function applyCatalogCards(cards: EncouragementCard[]): void {
  CATALOG_CARDS.length = 0;
  CATALOG_CARDS.push(...cards.filter((c) => isCardApproved(c.review)));
}
/** Approved (static) + catalog-delivered cards, deduplicated by id (a catalog update always wins over a static one). */
const liveCards = (): EncouragementCard[] => {
  const byId = new Map(APPROVED_CARDS.map((c) => [c.id, c]));
  for (const c of CATALOG_CARDS) byId.set(c.id, c);
  return [...byId.values()];
};

export const cardsForTopic = (topicId: string): EncouragementCard[] => CARDS.filter((c) => c.topicIds.includes(topicId)).concat(
  HAS_DEV_HEART_CONTENT ? [] : liveCards().filter((c) => !CARDS.some((x) => x.id === c.id) && c.topicIds.includes(topicId)),
);
export const cardById = (id: string): EncouragementCard | null => CARDS.find((c) => c.id === id) ?? liveCards().find((c) => c.id === id) ?? null;

/**
 * Topics a person can choose to feature on Today. In dev/test builds every topic qualifies (so the full set can be
 * exercised before review); in production only a topic that already has at least one live (approved) card
 * qualifies — featuring an empty "Being prepared" topic on Today would be exactly the exposed-empty-topic
 * production bug this gate exists to prevent.
 */
export const customizableTopics = (): Topic[] => TOPICS.filter((t) => HAS_DEV_HEART_CONTENT || cardsForTopic(t.id).length > 0);
