import { Platform } from 'react-native';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getStores } from '../db/open';
import { getCommunity, nullCommunity } from './index';
import { migrateLegacyTokens, platformKeyValueStore } from './secureStore';
import { GUIDELINES_VERSION } from './guidelines';
import { clearAuthStorage, expiryReason, markSignedIn, noteActivity, readClock } from './webSession';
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
  /** Set when the browser ended the session on its own (idle/age limit), so the account screen can say why. */
  notice?: string | null;
}
export const CommunityContext = createContext<CommunityCtx>({ community: nullCommunity, session: null, profile: null, ready: true, guidelinesOk: true, acceptGuidelines: async () => {}, refresh: async () => {}, notice: null });
export const useCommunity = () => useContext(CommunityContext);

/** Sign-in state is the only account data kept; tokens live in the OS secure store (see secureStore.ts). */
export function CommunityProvider({ children }: { children: React.ReactNode }) {
  const [community, setCommunity] = useState<CommunityService>(nullCommunity);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);
  const [guidelinesOk, setGuidelinesOk] = useState(false);
  // Records acceptance both locally (instant, so the prompt never reappears needlessly) and on the server
  // (the actual enforcement for publishing a comment/reply -- see src/community/supabase.ts acceptCommunityGuidelines).
  const acceptGuidelines = useCallback(async () => {
    setGuidelinesOk(true);
    const { repo } = await getStores();
    await repo.setPref('community.guidelines', String(GUIDELINES_VERSION));
    await community.acceptCommunityGuidelines().catch(() => {});
  }, [community]);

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

  // Browser only: end the session after 30 minutes idle (or 30 days when "keep me signed in" is on). Phones keep the OS secure store behaviour.
  const [notice, setNotice] = useState<string | null>(null);
  const signedIn = !!session;
  useEffect(() => {
    if (Platform.OS !== 'web' || !signedIn || typeof window === 'undefined') return;
    markSignedIn();
    let last = 0;
    const bump = () => { const n = Date.now(); if (n - last > 15_000) { last = n; noteActivity(); } };
    const events = ['pointerdown', 'keydown', 'scroll', 'visibilitychange'] as const;
    events.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    const check = () => {
      const why = expiryReason({ ...readClock(), now: Date.now() });
      if (!why) return;
      setNotice(why === 'idle' ? 'You were signed out after 30 minutes of inactivity.' : 'You were signed out after 30 days. Please sign in again.');
      void community.signOut().catch(() => {}).finally(() => { clearAuthStorage(); void load(community); });
    };
    check();
    const t = setInterval(check, 30_000);
    return () => { events.forEach((e) => window.removeEventListener(e, bump)); clearInterval(t); };
  }, [signedIn, community, load]);
  const value = useMemo(() => ({ community, session, profile, ready, guidelinesOk, acceptGuidelines, refresh, notice }), [community, session, profile, ready, guidelinesOk, acceptGuidelines, refresh, notice]);
  return <CommunityContext.Provider value={value}>{children}</CommunityContext.Provider>;
}
