import type { Post } from '../types';
import type { PostSnapshot } from './types';

/** Capture the references a note must keep, from a catalog post. */
export function snapshotFromPost(post: Post): PostSnapshot {
  return {
    postId: post.id,
    mediaKey: `${post.media.provider}:${post.media.id}`,
    postTitle: post.title,
    mediaProvider: post.media.provider,
    mediaFormat: post.media.format,
    mediaUrl: post.media.url,
    creatorName: post.creator.name,
    creatorUrl: post.creator.profileUrl ?? null,
    biblicalLocation: post.biblicalLocation,
    scripture: post.pack.scripture.map((s) => s.reference),
    topics: [...post.pack.topics],
  };
}

export function parseTopics(input: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of input.split(/[,;\n]/)) {
    const t = raw.trim().replace(/\s+/g, ' ').slice(0, 40);
    const k = t.toLowerCase();
    if (t && !seen.has(k)) {
      seen.add(k);
      out.push(t);
    }
  }
  return out.slice(0, 12);
}

export function newUid(): string {
  const r = () => Math.floor(Math.random() * 0x100000000).toString(16).padStart(8, '0');
  return `n-${Date.now().toString(36)}-${r()}${r()}`;
}
