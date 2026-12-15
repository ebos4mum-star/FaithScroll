import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getStores } from '../db/open';
import { getCommunity, nullCommunity } from './index';
import type { CommunityService, Profile, Session } from './types';

export interface CommunityCtx {
  community: CommunityService;
  /** null = guest. Guests keep every educational and private local feature. */
  session: Session | null;
  profile: Profile | null;
  ready: boolean;
  refresh: () => Promise<void>;
}
export const CommunityContext = createContext<CommunityCtx>({ community: nullCommunity, session: null, profile: null, ready: true, refresh: async () => {} });
export const useCommunity = () => useContext(CommunityContext);

/** Sign-in state is the only account data kept; tokens live in the on-device SQLite prefs (key prefix "sb."). */
export function CommunityProvider({ children }: { children: React.ReactNode }) {
  const [community, setCommunity] = useState<CommunityService>(nullCommunity);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);

  const load = useCallback(async (c: CommunityService) => {
    const s = await c.getSession().catch(() => null);
    setSession(s);
    setProfile(s ? await c.getMyProfile().catch(() => null) : null);
  }, []);

  useEffect(() => {
    let off = () => {};
    let alive = true;
    getStores().then(async ({ repo }) => {
      const c = await getCommunity({ get: (k) => repo.getPref('sb.' + k), set: (k, v) => repo.setPref('sb.' + k, v), remove: (k) => repo.deletePref('sb.' + k) });
      if (!alive) return;
      setCommunity(c);
      await load(c);
      off = c.onAuthChange((s) => { setSession(s); void load(c); });
    }).catch(() => {}).finally(() => alive && setReady(true));
    return () => { alive = false; off(); };
  }, [load]);

  const refresh = useCallback(() => load(community), [community, load]);
  const value = useMemo(() => ({ community, session, profile, ready, refresh }), [community, session, profile, ready, refresh]);
  return <CommunityContext.Provider value={value}>{children}</CommunityContext.Provider>;
}
