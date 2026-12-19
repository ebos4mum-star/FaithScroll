import type { MediaRef } from '../types';

/** Stable, safe key for following a creator on an embedded platform: "provider:handle" (matches the database constraint). */
export function creatorKey(p: { media: Pick<MediaRef, 'provider'>; creator: { name: string; profileUrl?: string } }): string {
  let handle = '';
  try {
    const path = p.creator.profileUrl ? new URL(p.creator.profileUrl).pathname : '';
    const m = path.match(/\/(?:@([^/]+)|(?:channel|user|c)\/([^/]+)|([^/]+))/);
    handle = m ? (m[1] ?? m[2] ?? m[3] ?? '') : '';
  } catch { /* fall through to name */ }
  if (!handle) handle = p.creator.name;
  const safe = handle.toLowerCase().replace(/^@/, '').replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
  return `${p.media.provider}:${safe || 'unknown'}`;
}
