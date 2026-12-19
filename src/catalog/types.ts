import type { EventReview, Post } from '../types';
import type { TriviaQuestion } from '../data/trivia';
import type { EncouragementCard } from '../heart/cards';

export const CATALOG_FORMAT = 'faithscroll-catalog';
export const CATALOG_SCHEMA = 1;

// Item 3 — finishing the signed-catalog pipeline for Walk Through the Bible and For Your Heart, the same
// Ed25519-signed, withdrawable, offline-safe delivery 'post'/'trivia' already have:
// - 'event-review' delivers only a reviewer's sign-off (src/types.ts EventReview) for one canonical event id.
//   The lesson text itself already ships in every build (src/pilgrimage/curriculumEvents.ts has no dev gate),
//   so only its review status needs to travel without a new release — see src/pilgrimage/events.ts
//   applyCatalogEventReviews.
// - 'card' delivers a full EncouragementCard (its draft text is dev-only in the bundle, unlike events, so the
//   catalog must carry the whole card, not just a review flag) — see src/heart/cards.ts applyCatalogCards.
export type ItemKind = 'post' | 'trivia' | 'event-review' | 'card';
export interface ManifestItem { kind: ItemKind; id: string; hash: string; /** relative to the catalog base URL */ path: string }
export interface Manifest {
  format: typeof CATALOG_FORMAT; schema: number;
  /** Monotonically increasing integer. */
  version: number; generatedAt: string;
  /** Oldest app version able to read this catalog (semver "x.y.z"). */
  minAppVersion: string;
  items: ManifestItem[];
  /** Items intentionally withdrawn (unpublished/removed). Clients hide them everywhere, including bundled copies. */
  removed: { kind: ItemKind; id: string }[];
  /** ISO time after which clients ignore this manifest (freeze/replay protection). The owner must re-sign before it passes. */
  expiresAt?: string;
  /** sha256 over the sorted "kind:id:hash" lines of `items`; detects an inconsistent or truncated manifest. */
  setHash: string;
}
export type ItemBody = { kind: 'post'; post: Post } | { kind: 'trivia'; question: TriviaQuestion }
  | { kind: 'event-review'; id: string; review: EventReview } | { kind: 'card'; card: EncouragementCard };
export interface CatalogFiles { manifest: Manifest; files: Record<string, string> }
