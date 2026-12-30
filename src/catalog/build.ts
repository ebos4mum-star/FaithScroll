import type { EventReview, Post } from '../types';
import type { TriviaQuestion } from '../data/trivia';
import type { EncouragementCard } from '../heart/cards';
import { isCardApproved, isEventApproved } from '../content/review';
import { canonical, sha256 } from './hash';
import { CATALOG_FORMAT, CATALOG_SCHEMA, type CatalogFiles, type ItemBody, type Manifest, type ManifestItem } from './types';

export function setHashOf(items: { kind: string; id: string; hash: string }[]): string {
  return sha256(items.map((i) => `${i.kind}:${i.id}:${i.hash}`).sort().join('\n'));
}

/**
 * Pure generator for a versioned static catalog. The output is plain files (manifest.json + items/…) that any static host can serve.
 * Item file names include the content hash, so they are immutable and cache-friendly.
 */
export function buildCatalog(input: {
  posts: Post[]; trivia: TriviaQuestion[];
  /** Item 3 — only a canonical event id's reviewer sign-off travels, and only once it is actually complete
   * (CT-01): a build never publishes a partial attestation, even if the input somehow had one. */
  eventReviews?: { id: string; review: EventReview }[];
  /** Item 3 — full cards, and only ones that are actually approved; an unapproved card is silently skipped,
   * never published "by accident" through the catalog. */
  cards?: EncouragementCard[];
  removed?: Manifest['removed']; version: number; now?: string; minAppVersion?: string; validDays?: number;
}): CatalogFiles {
  const files: Record<string, string> = {};
  const items: ManifestItem[] = [];
  const add = (body: ItemBody, id: string) => {
    const text = canonical(body);
    const hash = sha256(text);
    const path = `items/${body.kind}/${id}.${hash.slice(0, 12)}.json`;
    files[path] = text;
    items.push({ kind: body.kind, id, hash, path });
  };
  for (const post of input.posts) add({ kind: 'post', post }, post.id);
  for (const question of input.trivia) add({ kind: 'trivia', question }, question.id);
  for (const er of input.eventReviews ?? []) { if (isEventApproved(er.review)) add({ kind: 'event-review', id: er.id, review: er.review }, er.id); }
  for (const card of input.cards ?? []) { if (isCardApproved(card.review)) add({ kind: 'card', card }, card.id); }
  const ids = new Set(items.map((i) => `${i.kind}:${i.id}`));
  const removed = (input.removed ?? []).filter((r) => !ids.has(`${r.kind}:${r.id}`));
  const manifest: Manifest = {
    format: CATALOG_FORMAT, schema: CATALOG_SCHEMA, version: input.version, generatedAt: input.now ?? new Date().toISOString(),
    expiresAt: new Date(Date.parse(input.now ?? new Date().toISOString()) + (input.validDays ?? 180) * 86400_000).toISOString(),
    minAppVersion: input.minAppVersion ?? '1.0.0', items: items.sort((a, b) => (a.kind + a.id).localeCompare(b.kind + b.id)), removed, setHash: setHashOf(items),
  };
  files['manifest.json'] = JSON.stringify(manifest, null, 2);
  return { manifest, files };
}
