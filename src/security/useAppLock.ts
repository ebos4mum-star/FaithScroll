import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { Repository } from '../db/repository';
import { AUTO_LOCK_MS, getAutoLock, isPinEnabled } from './settings';

/**
 * Explicit security states (never inferred from two booleans — that previously let "not yet determined" and
 * "protection is off" read the same way, which is how protected content could in principle render, even if only
 * for a frame, before the app had actually learned whether PIN protection was on).
 *
 *  - initializing: still finding out whether PIN protection is on. The caller must render neither the unlock
 *    screen nor real content here — a splash/blank frame only.
 *  - disabled: PIN protection was never turned on. Real content renders.
 *  - locked: PIN protection is on and not yet unlocked this session (or re-locked after backgrounding). Only
 *    the unlock screen renders.
 *  - unlocked: PIN protection is on and the correct PIN/biometric was already given this session.
 *  - error: reading whether PIN protection is on failed (e.g. a secure-storage fault). This is deliberately NOT
 *    treated as "disabled" — a storage failure must never silently expose protected content — so the caller
 *    renders a safe recovery screen instead of the app.
 */
export type LockState = 'initializing' | 'disabled' | 'locked' | 'unlocked' | 'error';

export function useAppLock(repo: Repository | null): { state: LockState; unlock: () => void; lock: () => void; retry: () => void } {
  const [state, setState] = useState<LockState>('initializing');
  const backgroundedAt = useRef<number | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    if (!repo) return;
    let alive = true;
    setState('initializing');
    isPinEnabled(repo)
      .then((on) => { if (alive) setState(on ? 'locked' : 'disabled'); })
      .catch(() => { if (alive) setState('error'); });
    return () => { alive = false; };
  }, [repo, retryNonce]);

  useEffect(() => {
    if ((state !== 'locked' && state !== 'unlocked') || !repo) return;
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'background' || next === 'inactive') {
        backgroundedAt.current = Date.now();
      } else if (next === 'active' && backgroundedAt.current !== null) {
        const elapsed = Date.now() - backgroundedAt.current;
        backgroundedAt.current = null;
        getAutoLock(repo)
          .then((v) => { if (elapsed >= AUTO_LOCK_MS[v]) setState('locked'); })
          .catch(() => setState('locked')); // a storage fault while re-checking must re-lock, never leave it unlocked
      }
    });
    return () => sub.remove();
  }, [state, repo]);

  return {
    state,
    unlock: () => setState((s) => (s === 'locked' ? 'unlocked' : s)),
    lock: () => setState((s) => (s === 'unlocked' ? 'locked' : s)),
    retry: () => setRetryNonce((n) => n + 1),
  };
}
