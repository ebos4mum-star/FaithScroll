import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { isValidPin } from './security';
import { platformPinBackend, PinStore, type LockoutInfo } from './store';
import { authenticateWithBiometrics, biometricAvailable, type BiometricKind } from './biometric';

export interface PinCtx {
  /** False until the OS keychain has been read once at launch; nothing protected should render before this. */
  ready: boolean;
  hasPin: boolean;
  /** True while content behind a ProtectedGate must not render. Starts true whenever `hasPin` is true, and is
   *  set again the instant the app leaves the foreground (see ProtectedGate's cover, which also mounts here). */
  locked: boolean;
  lockout: LockoutInfo;
  biometricAvailable: boolean;
  biometricKind: BiometricKind;
  biometricEnabled: boolean;
  /** The one-time "the app just left the foreground" flag the root cover reads, kept separate from `locked`
   *  so re-locking on background and the gated screens' own lock state can be reasoned about independently. */
  coveredNow: boolean;
  createPin: (pin: string) => Promise<void>;
  /** Verifies without unlocking — used mid-flow (e.g. confirming the current PIN before a change), still
   *  counts toward the failure/lockout schedule like any other attempt. */
  verifyPin: (pin: string) => Promise<{ ok: boolean; lockout: LockoutInfo }>;
  unlock: (pin: string) => Promise<{ ok: boolean; lockout: LockoutInfo }>;
  unlockWithBiometric: () => Promise<boolean>;
  changePin: (oldPin: string, newPin: string) => Promise<boolean>;
  disablePin: (pin: string) => Promise<boolean>;
  /** "Forgot PIN": never recovers the old PIN (there is nothing to recover it against). Requires the device's
   *  own biometric/passcode check to succeed first, then clears the old PIN and sets a new one — the old PIN
   *  and any lockout state are discarded, but no personal record is touched (docs/PIN_SECURITY_PROPOSAL.md #6). */
  resetPinAfterDeviceAuth: (newPin: string) => Promise<boolean>;
  setBiometricEnabled: (on: boolean) => Promise<void>;
  lock: () => void;
}

const noop = async () => { /* unconfigured */ };
/** Default (no PinProvider ancestor): behaves as "no PIN configured" rather than "still loading" — this is
 *  what every existing screen-level test renders against (they mount e.g. <Reflections/> directly, without
 *  wrapping every call site in a PinProvider), so content behaves exactly as it did before PIN protection
 *  existed. The real app always wraps everything in PinProvider (see App.tsx), which starts `ready: false`
 *  until the Keychain/Keystore has actually been read. */
export const PinContext = createContext<PinCtx>({
  ready: true, hasPin: false, locked: false, lockout: { locked: false }, biometricAvailable: false, biometricKind: 'none', biometricEnabled: false, coveredNow: false,
  createPin: noop, verifyPin: async () => ({ ok: false, lockout: { locked: false } }), unlock: async () => ({ ok: false, lockout: { locked: false } }), unlockWithBiometric: async () => false,
  changePin: async () => false, disablePin: async () => false, resetPinAfterDeviceAuth: async () => false, setBiometricEnabled: noop, lock: () => {},
});
export const usePin = () => useContext(PinContext);

export function PinProvider({ children }: { children: React.ReactNode }) {
  const store = useMemo(() => new PinStore(platformPinBackend()), []);
  const [ready, setReady] = useState(false);
  const [hasPin, setHasPin] = useState(false);
  const [locked, setLocked] = useState(false);
  const [lockout, setLockoutState] = useState<LockoutInfo>({ locked: false });
  const [bioAvail, setBioAvail] = useState<{ available: boolean; kind: BiometricKind }>({ available: false, kind: 'none' });
  const [biometricEnabled, setBiometricEnabledState] = useState(false);
  const [coveredNow, setCoveredNow] = useState(false);
  const appState = useRef<AppStateStatus>((AppState.currentState as AppStateStatus) ?? 'active');

  useEffect(() => {
    let alive = true;
    (async () => {
      // Biometric detection is best-effort and isolated from the PIN-critical reads below: a failure there
      // (e.g. an unexpected native-module error on a build that hasn't been rebuilt for expo-local-authentication)
      // must never prevent the app from knowing whether a PIN exists and must be enforced.
      const bioResult = await biometricAvailable().catch(() => ({ available: false, kind: 'none' as const }));
      const [has, l, bioOn] = await Promise.all([store.hasPin(), store.lockout(), store.biometricEnabled()]);
      if (!alive) return;
      setHasPin(has);
      setLocked(has); // a PIN that exists starts locked every cold launch
      setLockoutState(l);
      setBioAvail(bioResult);
      setBiometricEnabled(bioOn);
      setReady(true);
    })();
    return () => { alive = false; };
  }, [store]);

  // Re-lock the instant the app leaves the foreground (never on a grace period — docs/PIN_SECURITY_PROPOSAL.md
  // #4 "appropriate" locking, read conservatively), and show the cover from 'inactive' onward on iOS, which
  // fires BEFORE the app-switcher snapshot is taken, so the OS captures the cover, not protected content.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      const prev = appState.current;
      appState.current = next;
      if (next !== 'active') { setCoveredNow(true); if (hasPin) setLocked(true); }
      else if (prev !== 'active') setCoveredNow(false);
    });
    return () => sub.remove();
  }, [hasPin]);

  const createPin = useCallback(async (pin: string) => {
    if (!isValidPin(pin)) throw new Error('invalid_pin');
    await store.setPin(pin);
    setHasPin(true);
    setLocked(false);
    setLockoutState({ locked: false });
  }, [store]);

  const verifyPin = useCallback(async (pin: string) => {
    const r = await store.verify(pin);
    setLockoutState(r.ok ? { locked: false } : r.lockout);
    return { ok: r.ok, lockout: r.ok ? { locked: false } as LockoutInfo : r.lockout };
  }, [store]);

  const unlock = useCallback(async (pin: string) => {
    const r = await verifyPin(pin);
    if (r.ok) setLocked(false);
    return r;
  }, [verifyPin]);

  const unlockWithBiometric = useCallback(async () => {
    if (!biometricEnabled || !bioAvail.available) return false;
    const l = await store.lockout();
    if (l.locked) { setLockoutState(l); return false; } // never offer biometrics as a way around a PIN lockout
    const ok = await authenticateWithBiometrics('Unlock your private space');
    if (ok) { await store.clearFailures(); setLocked(false); setLockoutState({ locked: false }); }
    return ok;
  }, [biometricEnabled, bioAvail.available, store]);

  const changePin = useCallback(async (oldPin: string, newPin: string) => {
    const r = await store.verify(oldPin);
    setLockoutState(r.ok ? { locked: false } : r.lockout);
    if (!r.ok) return false;
    await store.setPin(newPin);
    return true;
  }, [store]);

  const disablePin = useCallback(async (pin: string) => {
    const r = await store.verify(pin);
    setLockoutState(r.ok ? { locked: false } : r.lockout);
    if (!r.ok) return false;
    await store.clearPin();
    setHasPin(false);
    setLocked(false);
    setBiometricEnabledState(false);
    return true;
  }, [store]);

  const resetPinAfterDeviceAuth = useCallback(async (newPin: string) => {
    if (!isValidPin(newPin)) return false;
    const ok = await authenticateWithBiometrics('Confirm it\u2019s you to reset your PIN');
    if (!ok) return false;
    await store.setPin(newPin);
    setHasPin(true);
    setLocked(false);
    setLockoutState({ locked: false });
    return true;
  }, [store]);

  const setBiometricEnabled = useCallback(async (on: boolean) => {
    await store.setBiometricEnabled(on && bioAvail.available);
    setBiometricEnabledState(on && bioAvail.available);
  }, [store, bioAvail.available]);

  const lock = useCallback(() => { if (hasPin) setLocked(true); }, [hasPin]);

  const value = useMemo<PinCtx>(() => ({
    ready, hasPin, locked, lockout, biometricAvailable: bioAvail.available, biometricKind: bioAvail.kind, biometricEnabled, coveredNow,
    createPin, verifyPin, unlock, unlockWithBiometric, changePin, disablePin, resetPinAfterDeviceAuth, setBiometricEnabled, lock,
  }), [ready, hasPin, locked, lockout, bioAvail, biometricEnabled, coveredNow, createPin, verifyPin, unlock, unlockWithBiometric, changePin, disablePin, resetPinAfterDeviceAuth, setBiometricEnabled, lock]);

  return <PinContext.Provider value={value}>{children}</PinContext.Provider>;
}
