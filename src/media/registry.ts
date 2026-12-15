import type { MediaRef, ProviderAdapter, ProviderId } from '../types';
import { youtube } from './providers/youtube';
import { tiktok } from './providers/tiktok';
import { instagram } from './providers/instagram';
import { facebook } from './providers/facebook';

export const providers: Record<ProviderId, ProviderAdapter> = { youtube, tiktok, instagram, facebook };

/** Resolve any supported public URL to a MediaRef, or null. */
export function parseMediaUrl(url: string): MediaRef | null {
  for (const p of Object.values(providers)) {
    const ref = p.parse(url);
    if (ref) return ref;
  }
  return null;
}

export function adapterFor(ref: MediaRef): ProviderAdapter {
  return providers[ref.provider];
}
