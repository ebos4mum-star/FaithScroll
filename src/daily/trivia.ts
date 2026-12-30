import type { TriviaQuestion } from '../data/trivia';

export type FeedItem<P> = { kind: 'post'; post: P } | { kind: 'trivia'; question: TriviaQuestion };

/**
 * Occasionally interleave one unanswered trivia question after every `every` posts, preferring a question
 * about the pack just shown. Optional (enabled=false returns posts only); never repeats an answered question.
 */
export function interleaveTrivia<P extends { pack: { id: string } }>(posts: P[], questions: TriviaQuestion[], answered: Set<string>, enabled: boolean, every = 5): FeedItem<P>[] {
  const items: FeedItem<P>[] = [];
  const left = questions.filter((q) => !answered.has(q.id));
  posts.forEach((post, i) => {
    items.push({ kind: 'post', post });
    if (enabled && (i + 1) % every === 0 && i + 1 < posts.length && left.length) {
      const idx = Math.max(0, left.findIndex((q) => q.packId === post.pack.id));
      items.push({ kind: 'trivia', question: left.splice(idx, 1)[0] });
    }
  });
  return items;
}
