import type { Post } from '../types';
import type { TriviaQuestion } from '../data/trivia';

export const CATALOG_FORMAT = 'faithscroll-catalog';
export const CATALOG_SCHEMA = 1;

export type ItemKind = 'post' | 'trivia';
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
export type ItemBody = { kind: 'post'; post: Post } | { kind: 'trivia'; question: TriviaQuestion };
export interface CatalogFiles { manifest: Manifest; files: Record<string, string> }
