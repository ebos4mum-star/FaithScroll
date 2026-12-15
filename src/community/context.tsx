import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getStores } from '../db/open';
import { getCommunity, nullCommunity } from './index';
import { migrateLegacyTokens, platformKeyValueStore } from './secureStore';
import { GUIDELINES_VERSION } from './guidelines';
import type { CommunityService, Profile, Session } from './types';

export interface CommunityCtx {
  community: CommunityService;
  /** null = guest. Guests keep every educational and private local feature. */
  session: Session | null;
  profile: Profile | null;
  ready: boolean;
  /** Whether this device's user has read the community guidelines (stored locally). */
  guidelinesOk: boolean;
  acceptGuidelines: () => Promise<void>;
  refresh: () => Promise<void>;
}
export const CommunityContext = createContext<CommunityCtx>({ community: nullCommunity, session: null, profile: null, ready: true, guidelinesOk: true, acceptGuidelines: async () => {}, refresh: async () => {} });
export const useCommunity = () => useContext(CommunityContext);

/** Sign-in state is the only account data kept; tokens live in the OS secure store (see secureStore.ts). */
export function CommunityProvider({ children }: { children: React.ReactNode }) {
  const [community, setCommunity] = useState<CommunityService>(nullCommunity);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);
  const [guidelinesOk, setGuidelinesOk] = useState(false);
  const acceptGuidelines = useCallback(async () => { setGuidelinesOk(true); const { repo } = await getStores(); await repo.setPref('community.guidelines', String(GUIDELINES_VERSION)); }, []);

  const load = useCallback(async (c: CommunityService) => {
    const s = await c.getSession().catch(() => null);
    setSession(s);
    setProfile(s ? await c.getMyProfile().catch(() => null) : null);
  }, []);

  useEffect(() => {
    let off = () => {};
    let alive = true;
    getStores().then(async ({ repo }) => {
      setGuidelinesOk((await repo.getPref('community.guidelines')) === String(GUIDELINES_VERSION));
      // Sign-in tokens live in the OS secure store, never in SQLite. A plaintext session from an older build is moved once and deleted.
      const secure = platformKeyValueStore();
      const legacy = (await repo.prefKeys('sb.').catch(() => [])).map((k) => k.slice(3));
      if (legacy.length) await migrateLegacyTokens(repo, secure, legacy).catch(() => {});
      const c = await getCommunity(secure);
      if (!alive) return;
      setCommunity(c);
      await load(c);
      off = c.onAuthChange((s) => { setSession(s); void load(c); });
    }).catch(() => {}).finally(() => alive && setReady(true));
    return () => { alive = false; off(); };
  }, [load]);

  const refresh = useCallback(() => load(community), [community, load]);
  const value = useMemo(() => ({ community, session, profile, ready, guidelinesOk, acceptGuidelines, refresh }), [community, session, profile, ready, guidelinesOk, acceptGuidelines, refresh]);
  return <CommunityContext.Provider value={value}>{children}</CommunityContext.Provider>;
}
