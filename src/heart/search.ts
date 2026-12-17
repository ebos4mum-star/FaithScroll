import { SEARCH_ALIASES, TOPICS, type Topic } from './topics';

const fold = (s: string) => s.toLowerCase().trim();

/**
 * Offline natural-language topic search (§7): matches the topic's own title/aliases, then the curated cross-topic phrases
 * (e.g. "stressed" -> Anxiety, Worry, Peace), then falls back to a plain substring match. No external service, no inference
 * about the user's condition — purely local keyword lookup over fixed, reviewed aliases.
 */
export function searchTopics(query: string): Topic[] {
  const q = fold(query);
  if (q.length < 2) return [];
  const hits = new Map<string, number>();
  const bump = (id: string, weight: number) => hits.set(id, Math.max(hits.get(id) ?? 0, weight));

  for (const t of TOPICS) {
    if (fold(t.title) === q) bump(t.id, 3);
    else if (fold(t.title).includes(q)) bump(t.id, 2);
    if (t.aliases.some((a) => fold(a) === q)) bump(t.id, 3);
    else if (t.aliases.some((a) => fold(a).includes(q) || q.includes(fold(a)))) bump(t.id, 2);
  }
  for (const entry of SEARCH_ALIASES) {
    const phrase = fold(entry.phrase);
    if (phrase === q || phrase.includes(q) || q.includes(phrase)) for (const id of entry.topicIds) bump(id, 2.5);
  }
  return [...hits.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => TOPICS.find((t) => t.id === id)!).filter(Boolean);
}
