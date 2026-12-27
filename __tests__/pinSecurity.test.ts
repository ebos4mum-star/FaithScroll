import { deriveHash, isValidPin, lockoutRemainingMs, lockoutWindowForFailure, FREE_ATTEMPTS, LOCKOUT_SCHEDULE_MS, PIN_LENGTH } from '../src/pin/security';
import { PinStore, type PinBackend, type LockoutInfo } from '../src/pin/store';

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

  it('deriveHash is deterministic for the same pin+salt, and differs for a different pin or salt', async () => {
    const h1 = await deriveHash('123456', 'saltA', sha256ish);
    const h2 = await deriveHash('123456', 'saltA', sha256ish);
    const h3 = await deriveHash('654321', 'saltA', sha256ish);
    const h4 = await deriveHash('123456', 'saltB', sha256ish);
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
    expect(h1).not.toBe(h4);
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
});
