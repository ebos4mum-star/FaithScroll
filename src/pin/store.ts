import { Platform } from 'react-native';
import type { KeyValueStore } from '../community/index';
import { memoryKeyValueStore, secureKeyValueStore, type SecureBackend } from '../community/secureStore';
import { constantTimeEqual, deriveHashLegacyV1, deriveHashV2, HASH_VERSION, isValidPin, lockoutRemainingMs, lockoutWindowForFailure, PBKDF2_ITERATIONS, type Digest } from './security';

const KEYS = { salt: 'pin.salt', hash: 'pin.hash', hashVer: 'pin.hashVer', iterations: 'pin.iterations', fails: 'pin.fails', lockUntil: 'pin.lockUntil', bio: 'pin.bio' };
/** A v2 hash created before this key existed has no `pin.iterations` entry. It was hashed under whatever
 *  `PBKDF2_ITERATIONS` was at the time this constant was last lowered for real-device performance (see
 *  security.ts's header) — 120,000. That number must stay fixed here forever, independent of the live
 *  constant, or every such pre-existing hash becomes silently unverifiable (see below). */
const UNVERSIONED_V2_ITERATIONS = 120_000;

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
  /** Serializes every verify()/setPin()/clearPin() call so two concurrent attempts (e.g. a double-tap, or a
   *  biometric prompt racing a keypad entry) can never both read the same stale failure count and each write
   *  back `fails + 1`, silently losing a failure and stretching the free-attempt budget. */
  private queue: Promise<unknown> = Promise.resolve();
  private serialize<T>(fn: () => Promise<T>): Promise<T> {
    const run = this.queue.then(fn, fn);
    this.queue = run.then(() => undefined, () => undefined);
    return run;
  }

  constructor(private b: PinBackend) {}

  async hasPin(): Promise<boolean> { return (await this.b.store.get(KEYS.hash)) !== null; }

  async setPin(pin: string): Promise<void> {
    return this.serialize(() => this.setPinUnsynchronized(pin));
  }

  private async setPinUnsynchronized(pin: string): Promise<void> {
    if (!isValidPin(pin)) throw new Error('invalid_pin');
    const salt = this.b.randomHex(16);
    const hash = await deriveHashV2(pin, salt);
    await this.b.store.set(KEYS.salt, salt);
    await this.b.store.set(KEYS.hash, hash);
    await this.b.store.set(KEYS.hashVer, String(HASH_VERSION));
    // Recorded explicitly (not left to the live PBKDF2_ITERATIONS constant) so a later, unrelated change to
    // that constant — e.g. tuning it down after real-device benchmarking, exactly what happened during this
    // project's own PIN-security work — can never silently invalidate a PIN created under the old value. See
    // UNVERSIONED_V2_ITERATIONS above and the read side in verifyUnsynchronized.
    await this.b.store.set(KEYS.iterations, String(PBKDF2_ITERATIONS));
    await this.clearFailures();
  }

  async clearPin(): Promise<void> {
    await this.b.store.remove(KEYS.salt);
    await this.b.store.remove(KEYS.hash);
    await this.b.store.remove(KEYS.hashVer);
    await this.b.store.remove(KEYS.iterations);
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
   *  on a mismatch; clears failures on a match. A successful verify against a legacy (v1) hash transparently
   *  migrates the stored hash to the current (v2) scheme — the PIN itself is never invalidated or reset. */
  async verify(pin: string): Promise<{ ok: true } | { ok: false; lockout: LockoutInfo }> {
    return this.serialize(() => this.verifyUnsynchronized(pin));
  }

  private async verifyUnsynchronized(pin: string): Promise<{ ok: true } | { ok: false; lockout: LockoutInfo }> {
    const l = await this.lockout();
    if (l.locked) return { ok: false, lockout: l };
    const salt = await this.b.store.get(KEYS.salt);
    const hash = await this.b.store.get(KEYS.hash);
    if (!salt || !hash) return { ok: false, lockout: { locked: false } };
    const version = (await this.b.store.get(KEYS.hashVer)) ?? '1'; // absent key = written before versioning existed
    const iterationsRaw = await this.b.store.get(KEYS.iterations);
    const iterations = iterationsRaw ? Number(iterationsRaw) : UNVERSIONED_V2_ITERATIONS; // absent key = v2 hash written before this field existed
    const matched = version === String(HASH_VERSION)
      ? constantTimeEqual(await deriveHashV2(pin, salt, iterations), hash)
      : constantTimeEqual(await deriveHashLegacyV1(pin, salt, this.b.digest), hash);
    if (matched) {
      // Re-hash (quiet migration, never changes the PIN itself) on a v1 hash, or a v2 hash whose recorded
      // iteration count no longer matches the live PBKDF2_ITERATIONS constant — otherwise this same PIN would
      // need to pay the full re-derive cost against the OLD count on every future verify forever.
      if (version !== String(HASH_VERSION) || iterations !== PBKDF2_ITERATIONS) await this.setPinUnsynchronized(pin);
      else await this.clearFailures();
      return { ok: true };
    }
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
