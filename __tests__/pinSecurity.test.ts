import { constantTimeEqual, deriveHashLegacyV1, deriveHashV2, HASH_VERSION, isValidPin, lockoutRemainingMs, lockoutWindowForFailure, FREE_ATTEMPTS, LOCKOUT_SCHEDULE_MS, PIN_LENGTH, PBKDF2_ITERATIONS } from '../src/pin/security';
import { PinStore, type PinBackend, type LockoutInfo } from '../src/pin/store';

jest.setTimeout(40000); // real PBKDF2 per setPin/verify call (plus this file's own fixed-iteration-count vectors up to 120,000); the default 5s budget is tight under full-suite worker contention

const sha256ish: PinBackend['digest'] = async (s) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return String(h >>> 0);
};

function memBackend(): PinBackend {
  const m = new Map<string, string>();
  let now = 1_000_000;
  return {
    store: {
      get: async (k) => m.get(k) ?? null,
      set: async (k, v) => void m.set(k, v),
      remove: async (k) => void m.delete(k),
    },
    digest: sha256ish,
    randomHex: (n) => 'salt'.repeat(n).slice(0, n * 2),
    now: () => now,
  };
}
describe('PIN hashing and lockout — pure logic', () => {
  it('isValidPin requires exactly PIN_LENGTH digits', () => {
    expect(isValidPin('123456')).toBe(true);
    expect(PIN_LENGTH).toBe(6);
    expect(isValidPin('12345')).toBe(false);
    expect(isValidPin('1234567')).toBe(false);
    expect(isValidPin('12345a')).toBe(false);
  });

  it('deriveHashLegacyV1 (v1, migration-only) is deterministic for the same pin+salt, and differs otherwise', async () => {
    const h1 = await deriveHashLegacyV1('123456', 'saltA', sha256ish);
    const h2 = await deriveHashLegacyV1('123456', 'saltA', sha256ish);
    const h3 = await deriveHashLegacyV1('654321', 'saltA', sha256ish);
    const h4 = await deriveHashLegacyV1('123456', 'saltB', sha256ish);
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
    expect(h1).not.toBe(h4);
  });

  it('deriveHashV2 (current, real PBKDF2-HMAC-SHA256) is deterministic for the same pin+salt, and differs otherwise', async () => {
    const h1 = await deriveHashV2('123456', 'saltA');
    const h2 = await deriveHashV2('123456', 'saltA');
    const h3 = await deriveHashV2('654321', 'saltA');
    const h4 = await deriveHashV2('123456', 'saltB');
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
    expect(h1).not.toBe(h4);
    expect(h1).toHaveLength(64); // 32 bytes, hex-encoded
  });

  it('constantTimeEqual compares correctly regardless of timing path (length mismatch, then byte mismatch)', () => {
    expect(constantTimeEqual('abcd', 'abcd')).toBe(true);
    expect(constantTimeEqual('abcd', 'abce')).toBe(false);
    expect(constantTimeEqual('abcd', 'abcde')).toBe(false);
    expect(constantTimeEqual('', '')).toBe(true);
  });

  it('lockoutRemainingMs is 0 within the free-attempt budget', () => {
    expect(lockoutRemainingMs(FREE_ATTEMPTS, null, 0)).toBe(0);
    expect(lockoutRemainingMs(FREE_ATTEMPTS, 999, 0)).toBe(0);
  });

  it('lockoutWindowForFailure follows the documented schedule: free, then 30s/60s/300s capped', () => {
    for (let i = 1; i <= FREE_ATTEMPTS; i++) expect(lockoutWindowForFailure(i)).toBe(0);
    expect(lockoutWindowForFailure(FREE_ATTEMPTS + 1)).toBe(LOCKOUT_SCHEDULE_MS[0]);
    expect(lockoutWindowForFailure(FREE_ATTEMPTS + 2)).toBe(LOCKOUT_SCHEDULE_MS[1]);
    expect(lockoutWindowForFailure(FREE_ATTEMPTS + 3)).toBe(LOCKOUT_SCHEDULE_MS[2]);
    expect(lockoutWindowForFailure(FREE_ATTEMPTS + 99)).toBe(LOCKOUT_SCHEDULE_MS[LOCKOUT_SCHEDULE_MS.length - 1]);
  });
});

describe('PinStore — against an injected in-memory backend (no device needed)', () => {
  it('never stores the PIN in plaintext', async () => {
    const b = memBackend();
    const store = new PinStore(b);
    await store.setPin('135790');
    const raw = JSON.stringify(Array.from((await Promise.all(['pin.hash', 'pin.salt'].map((k) => b.store.get(k)))))); // eslint-disable-line
    expect(raw).not.toContain('135790');
  });

  it('verify succeeds on the right PIN and fails on the wrong one, without ever exposing the stored hash', async () => {
    const b = memBackend();
    const store = new PinStore(b);
    await store.setPin('246810');
    await expect(store.verify('246810')).resolves.toEqual({ ok: true });
    const bad = await store.verify('000000');
    expect(bad.ok).toBe(false);
  });

  it('is rate-limited: 3 free misses, then an increasing, persisted lockout that even a correct PIN cannot bypass early', async () => {
    const b = memBackend();
    const store = new PinStore(b);
    await store.setPin('111111');
    for (let i = 0; i < FREE_ATTEMPTS; i++) {
      const r = await store.verify('000000');
      expect(r.ok).toBe(false);
      expect((r as { ok: false; lockout: LockoutInfo }).lockout.locked).toBe(false);
    }
    const locked = await store.verify('000000');
    expect(locked.ok).toBe(false);
    expect((locked as { ok: false; lockout: LockoutInfo }).lockout).toEqual({ locked: true, remainingMs: LOCKOUT_SCHEDULE_MS[0] });
    // locked out — even the CORRECT pin is refused without advancing the clock (never hashes/compares while locked)
    const stillLocked = await store.verify('111111');
    expect(stillLocked.ok).toBe(false);
    expect((await store.lockout()).locked).toBe(true);
  });

  it('a successful verify clears the failure count entirely', async () => {
    const b = memBackend();
    const store = new PinStore(b);
    await store.setPin('222222');
    await store.verify('000000');
    await store.verify('000000');
    await expect(store.verify('222222')).resolves.toEqual({ ok: true });
    expect((await store.lockout()).locked).toBe(false);
    // fresh failure budget again
    for (let i = 0; i < FREE_ATTEMPTS; i++) expect(((await store.verify('000000')) as { ok: false; lockout: LockoutInfo }).lockout.locked).toBe(false);
  });

  it('changing the PIN replaces the hash and clears any failures/lockout', async () => {
    const b = memBackend();
    const store = new PinStore(b);
    await store.setPin('333333');
    await store.verify('000000');
    await store.setPin('444444');
    expect((await store.lockout()).locked).toBe(false);
    await expect(store.verify('333333')).resolves.toMatchObject({ ok: false });
    await expect(store.verify('444444')).resolves.toEqual({ ok: true });
  });

  it('clearPin removes the PIN, failures, lockout and biometric preference together', async () => {
    const b = memBackend();
    const store = new PinStore(b);
    await store.setPin('555555');
    await store.setBiometricEnabled(true);
    await store.clearPin();
    expect(await store.hasPin()).toBe(false);
    expect(await store.biometricEnabled()).toBe(false);
    expect((await store.lockout()).locked).toBe(false);
  });

  it('biometric preference persists independently of the PIN itself', async () => {
    const b = memBackend();
    const store = new PinStore(b);
    await store.setPin('666666');
    expect(await store.biometricEnabled()).toBe(false);
    await store.setBiometricEnabled(true);
    expect(await store.biometricEnabled()).toBe(true);
  });

  it('a fresh PIN is stored under the current hash version', async () => {
    const b = memBackend();
    const store = new PinStore(b);
    await store.setPin('777777');
    expect(await b.store.get('pin.hashVer')).toBe(String(HASH_VERSION));
  });

  it('migrates a pre-existing legacy (v1) hash to v2 on a successful verify, without ever invalidating the PIN', async () => {
    const b = memBackend();
    const store = new PinStore(b);
    // Simulate an install from before hash versioning existed: a legacy hash with no "pin.hashVer" key at all.
    const salt = b.randomHex(16);
    const legacyHash = await deriveHashLegacyV1('248163', salt, b.digest);
    await b.store.set('pin.salt', salt);
    await b.store.set('pin.hash', legacyHash);
    expect(await b.store.get('pin.hashVer')).toBeNull();

    await expect(store.verify('248163')).resolves.toEqual({ ok: true }); // same PIN still works, unchanged
    expect(await b.store.get('pin.hashVer')).toBe(String(HASH_VERSION)); // and is now silently upgraded to v2
    const migratedHash = await b.store.get('pin.hash');
    expect(migratedHash).not.toBe(legacyHash);
    expect(migratedHash).toBe(await deriveHashV2('248163', await b.store.get('pin.salt') as string));

    // the PIN itself still works after migration, exactly as before
    await expect(store.verify('248163')).resolves.toEqual({ ok: true });
    await expect(store.verify('000000')).resolves.toMatchObject({ ok: false });
  });

  it('migrates a v2 hash created under an OLD PBKDF2_ITERATIONS value when that constant is later lowered, without invalidating the PIN (regression: found via real simulator testing when PBKDF2_ITERATIONS was tuned down from 120,000 to 2,000 after real-hardware benchmarking — a hash\'s iteration count was not recorded anywhere, so verify() re-derived with the NEW count and never matched the OLD stored hash)', async () => {
    const b = memBackend();
    const store = new PinStore(b);
    // Simulate an install whose PIN was hashed under an old iteration count, with no "pin.iterations" key at
    // all (as every real v2 hash created before this field existed looks today).
    const salt = b.randomHex(16);
    const oldIterationsHash = await deriveHashV2('905214', salt, 120_000);
    await b.store.set('pin.salt', salt);
    await b.store.set('pin.hash', oldIterationsHash);
    await b.store.set('pin.hashVer', String(HASH_VERSION));
    expect(await b.store.get('pin.iterations')).toBeNull();

    await expect(store.verify('905214')).resolves.toEqual({ ok: true }); // must not fail just because PBKDF2_ITERATIONS changed
    expect(await b.store.get('pin.iterations')).toBe(String(PBKDF2_ITERATIONS)); // silently migrated to the current count
    const migratedHash = await b.store.get('pin.hash');
    expect(migratedHash).not.toBe(oldIterationsHash);
    expect(migratedHash).toBe(await deriveHashV2('905214', await b.store.get('pin.salt') as string, PBKDF2_ITERATIONS));

    await expect(store.verify('905214')).resolves.toEqual({ ok: true });
    await expect(store.verify('000000')).resolves.toMatchObject({ ok: false });
  });

  it('two concurrent wrong attempts never lose a failure to a race (serialized, not just "eventually correct")', async () => {
    const b = memBackend();
    const store = new PinStore(b);
    await store.setPin('135791');
    const [r1, r2] = await Promise.all([store.verify('000000'), store.verify('111111')]);
    expect(r1.ok).toBe(false);
    expect(r2.ok).toBe(false);
    expect(await b.store.get('pin.fails')).toBe('2'); // not '1' — a lost update would undercount this
  });
});
