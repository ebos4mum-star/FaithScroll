import { CommunityError, type CommunityService } from './types';
import { buildEnv } from '../config/buildEnv';
import type { SupabaseCommunity } from './supabase';
import { createDemoCommunity } from './demo';

export * from './types';
export * from './guard';

/** Backend settings come from build-time public env vars. Absent = community features are off (guests lose nothing). */
export function communityConfig(env: Record<string, string | undefined> = buildEnv()): { url: string; anonKey: string } | null {
  const url = env.EXPO_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey || !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url)) return null;
  return { url, anonKey };
}

/** Used when no backend is configured: same interface, every remote call refuses, nothing is sent anywhere. */
export const nullCommunity: CommunityService = new Proxy({ status: 'unconfigured' } as CommunityService, {
  get: (t, k) => (k === 'then' || typeof k === 'symbol' ? undefined : k === 'status' ? 'unconfigured' : k === 'onAuthChange' ? () => () => {} : k === 'getSession' ? async () => null : () => Promise.reject(new CommunityError('unavailable', 'Community features are not available in this build.'))),
});

export interface KeyValueStore { get(k: string): Promise<string | null>; set(k: string, v: string): Promise<void>; remove(k: string): Promise<void> }

let instance: CommunityService | null = null;
/** Lazily creates the real client only when configured. Session tokens are kept in the OS secure store (see secureStore.ts), never in SQLite. */
export async function getCommunity(store: KeyValueStore, env?: Record<string, string | undefined>): Promise<CommunityService> {
  if (instance) return instance;
  // Private preview build only: an in-page fictional community so every social feature can be tried without a server.
  if (process.env.EXPO_PUBLIC_PREVIEW === '1') { return (instance = createDemoCommunity()); }
  const cfg = communityConfig(env);
  if (!cfg) return (instance = nullCommunity);
  const { createClient } = await import('@supabase/supabase-js');
  const { SupabaseCommunity: Impl } = await import('./supabase');
  const client = createClient(cfg.url, cfg.anonKey, {
    auth: { storage: { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v), removeItem: (k) => store.remove(k) }, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
  });
  const impl: SupabaseCommunity = new Impl(client);
  return (instance = impl);
}
export function resetCommunityForTests() { instance = null; }
