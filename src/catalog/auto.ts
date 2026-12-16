import { buildEnv } from '../config/buildEnv';
import { APP_VERSION } from '../appInfo';
import type { Repository } from '../db/repository';
import { CatalogStore } from './store';
import { parseTrustedKeys } from './signature';
import { httpTextFetcher, syncCatalog, type SyncResult } from './sync';

const MIN_INTERVAL_MS = 12 * 3600_000;

/** Catalog base URL (static hosting) from a build-time public env var. Absent => the bundled catalog is used and nothing is fetched. */
export function catalogBaseUrl(env: Record<string, string | undefined> = buildEnv()): string | null {
  const u = env.EXPO_PUBLIC_CATALOG_URL?.trim();
  return u && /^https:\/\//i.test(u) ? u : null;
}

/** At most one check per 12 hours; failures are silent and never block the app. Only the catalog itself is requested (no user data is sent). */
export async function maybeSyncCatalog(repo: Repository, opts: { force?: boolean; env?: Record<string, string | undefined>; fetchText?: (u: string) => Promise<string>; now?: () => number } = {}): Promise<SyncResult | null> {
  const env = opts.env ?? buildEnv();
  const baseUrl = catalogBaseUrl(env);
  if (!baseUrl) return null;
  const store = new CatalogStore(repo.db);
  const now = (opts.now ?? Date.now)();
  const st = await store.state();
  if (!opts.force && st.checkedAt && now - st.checkedAt < MIN_INTERVAL_MS) return null;
  try {
    return await syncCatalog({ fetchText: opts.fetchText ?? httpTextFetcher(), baseUrl, store, appVersion: APP_VERSION, trustedKeys: parseTrustedKeys(env.EXPO_PUBLIC_CATALOG_PUBLIC_KEYS), allowUnsigned: env.EXPO_PUBLIC_CATALOG_ALLOW_UNSIGNED === '1', now: () => now });
  } catch { return null; }
}
