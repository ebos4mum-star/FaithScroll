import { buildEnv } from '../config/buildEnv';
import { APP_VERSION } from '../appInfo';
import type { Repository } from '../db/repository';
import { applyCatalogEventReviews } from '../pilgrimage/events';
import { applyCatalogCards } from '../heart/cards';
import { CatalogStore } from './store';
import { parseTrustedKeys } from './signature';
import { httpTextFetcher, syncCatalog, type SyncResult } from './sync';

/**
 * Item 3 — applies whatever is already persisted in the on-device catalog store to the in-memory event/card
 * overlays (src/pilgrimage/events.ts, src/heart/cards.ts). Called unconditionally at every app start, BEFORE
 * any network sync and regardless of whether one runs this session, so offline access works exactly like the
 * rest of the catalog: once something has synced once, it stays available with no network at all, across app
 * restarts, until the device clears its own storage.
 */
export async function hydrateCatalogOverlays(repo: Repository): Promise<void> {
  const store = new CatalogStore(repo.db);
  const [eventReviews, cards] = await Promise.all([store.eventReviews(), store.cards()]);
  applyCatalogEventReviews(eventReviews);
  applyCatalogCards(cards);
}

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
    const r = await syncCatalog({ fetchText: opts.fetchText ?? httpTextFetcher(), baseUrl, store, appVersion: APP_VERSION, trustedKeys: parseTrustedKeys(env.EXPO_PUBLIC_CATALOG_PUBLIC_KEYS), allowUnsigned: env.EXPO_PUBLIC_CATALOG_ALLOW_UNSIGNED === '1', now: () => now });
    // Item 3 — a newly synced sign-off/card becomes visible immediately, not only after the next app restart.
    if (r.status === 'updated') await hydrateCatalogOverlays(repo).catch(() => {});
    return r;
  } catch { return null; }
}
