import { Platform } from 'react-native';
import type { KeyValueStore } from '../community/index';
import { memoryKeyValueStore, secureKeyValueStore, type SecureBackend } from '../community/secureStore';
import { deriveHash, isValidPin, lockoutRemainingMs, lockoutWindowForFailure, type Digest } from './security';

const KEYS = { salt: 'pin.salt', hash: 'pin.hash', fails: 'pin.fails', lockUntil: 'pin.lockUntil', bio: 'pin.bio' };

/** The OS keychain/keystore, dedicated storage keys (separate from the community session's) so turning off
 *  community features, clearing a session, etc. never touches PIN state. iOS uses
 *  `kSecAttrAccessibleWhenUnlockedThisDeviceOnly` (no iCloud Keychain sync, never readable while locked) via
 *  expo-secure-store's default `keychainAccessible` option for that attribute. */
export function platformPinStore(): KeyValueStore {
  if (Platform.OS === 'web') return memoryKeyValueStore(); // no OS keychain on web; PIN protection is a no-op there, never persisted in the clear
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const S = require('expo-secure-store') as SecureBackend & { WHEN_UNLOCKED_THIS_DEVICE_ONLY?: string; isAvailableAsync?: () => Promise<boolean> };
    if (typeof S?.getItemAsync === 'function') {
      const opts = { keychainAccessible: S.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
      const wrapped: SecureBackend = {
        getItemAsync: (k) => S.getItemAsync(k),
        setItemAsync: (k, v) => (S as unknown as { setItemAsync: (k: string, v: string, o?: unknown) => Promise<void> }).setItemAsync(k, v, opts),
        deleteItemAsync: (k) => S.deleteItemAsync(k),
      };
      return secureKeyValueStore(wrapped);
    }
  } catch { /* fall through */ }
  return memoryKeyValueStore();
}

/** `expo-crypto`'s SHA-256 digest, lazily required so this module (and anything depending on it) stays
 *  importable under Jest/web without the native module present. */
export function platformDigest(): Digest {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const C = require('expo-crypto') as { digestStringAsync: (alg: string, data: string) => Promise<string>; CryptoDigestAlgorithm: { SHA256: string } };
    if (typeof C?.digestStringAsync === 'function') return (s) => C.digestStringAsync(C.CryptoDigestAlgorithm.SHA256, s);
  } catch { /* fall through */ }
  // Jest/web fallback: not cryptographically used for anything beyond local test assertions (expo-crypto backs
  // every real build), but keeps this module's shape consistent without a native module.
  return async (s) => {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
    return String(h >>> 0);
  };
}

export function platformRandomHex(byteCount: number): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const C = require('expo-crypto') as { getRandomBytes: (n: number) => Uint8Array };
    if (typeof C?.getRandomBytes === 'function') return Array.from(C.getRandomBytes(byteCount)).map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch { /* fall through */ }
  let s = '';
  for (let i = 0; i < byteCount; i++) s += Math.floor(Math.random() * 256).toString(16).padStart(2, '0');
  return s;
}

export interface PinBackend { store: KeyValueStore; digest: Digest; randomHex: (n: number) => string; now: () => number }

export function platformPinBackend(): PinBackend {
  return { store: platformPinStore(), digest: platformDigest(), randomHex: platformRandomHex, now: () => Date.now() };
}

export type LockoutInfo = { locked: false } | { locked: true; remainingMs: number };

/** The actual read/write operations the PIN flow needs, built on top of the pure logic in security.ts and an
 *  injected backend — this is the unit-tested seam (see __tests__/pinSecurity.test.ts), exercised against a
 *  fake in-memory backend there and against `platformPinBackend()` on a real device. */
export class PinStore {
  constructor(private b: PinBackend) {}

  async hasPin(): Promise<boolean> { return (await this.b.store.get(KEYS.hash)) !== null; }

  async setPin(pin: string): Promise<void> {
    if (!isValidPin(pin)) throw new Error('invalid_pin');
    const salt = this.b.randomHex(16);
    const hash = await deriveHash(pin, salt, this.b.digest);
    await this.b.store.set(KEYS.salt, salt);
    await this.b.store.set(KEYS.hash, hash);
    await this.clearFailures();
  }

  async clearPin(): Promise<void> {
    await this.b.store.remove(KEYS.salt);
    await this.b.store.remove(KEYS.hash);
    await this.clearFailures();
    await this.b.store.remove(KEYS.bio);
  }

  async lockout(): Promise<LockoutInfo> {
    const fails = Number(await this.b.store.get(KEYS.fails)) || 0;
    const lockUntilRaw = await this.b.store.get(KEYS.lockUntil);
    const lockUntil = lockUntilRaw ? Number(lockUntilRaw) : null;
    const remaining = lockoutRemainingMs(fails, lockUntil, this.b.now());
    return remaining > 0 ? { locked: true, remainingMs: remaining } : { locked: false };
  }

  /** Verifies the PIN, honoring any active lockout (never hashes/compares while locked, so a locked-out caller
   *  cannot use timing or repeated attempts to learn anything). Records the failure and any new lockout window
   *  on a mismatch; clears failures on a match. */
  async verify(pin: string): Promise<{ ok: true } | { ok: false; lockout: LockoutInfo }> {
    const l = await this.lockout();
    if (l.locked) return { ok: false, lockout: l };
    const salt = await this.b.store.get(KEYS.salt);
    const hash = await this.b.store.get(KEYS.hash);
    if (!salt || !hash) return { ok: false, lockout: { locked: false } };
    const candidate = await deriveHash(pin, salt, this.b.digest);
    if (candidate === hash) { await this.clearFailures(); return { ok: true }; }
    const fails = (Number(await this.b.store.get(KEYS.fails)) || 0) + 1;
    await this.b.store.set(KEYS.fails, String(fails));
    const windowMs = lockoutWindowForFailure(fails);
    if (windowMs > 0) await this.b.store.set(KEYS.lockUntil, String(this.b.now() + windowMs));
    return { ok: false, lockout: windowMs > 0 ? { locked: true, remainingMs: windowMs } : { locked: false } };
  }

  async clearFailures(): Promise<void> {
    await this.b.store.remove(KEYS.fails);
    await this.b.store.remove(KEYS.lockUntil);
  }

  async setBiometricEnabled(enabled: boolean): Promise<void> {
    if (enabled) await this.b.store.set(KEYS.bio, '1'); else await this.b.store.remove(KEYS.bio);
  }
  async biometricEnabled(): Promise<boolean> { return (await this.b.store.get(KEYS.bio)) === '1'; }
}
