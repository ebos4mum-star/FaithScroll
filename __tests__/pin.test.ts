import { changePin, clearPin, generateRecoveryKey, isPinSet, recoverWithKey, setPin, tryUnlock, type SecretStore } from '../src/security/pin';

function fakeStore(): SecretStore {
  const map = new Map<string, string>();
  return {
    getItem: async (k) => map.get(k) ?? null,
    setItem: async (k, v) => { map.set(k, v); },
    deleteItem: async (k) => { map.delete(k); },
  };
}

describe('PIN security (app-lock, not database encryption)', () => {
  it('is not set until setPin is called', async () => {
    const store = fakeStore();
    expect(await isPinSet(store)).toBe(false);
    await setPin(store, '123456', generateRecoveryKey());
    expect(await isPinSet(store)).toBe(true);
  });

  it('never stores the PIN in plaintext', async () => {
    const store = fakeStore();
    await setPin(store, '483920', generateRecoveryKey());
    const raw = await store.getItem('faithscroll.pin.v1');
    expect(raw).not.toBeNull();
    expect(raw).not.toContain('483920');
  });

  it('unlocks with the correct PIN and rejects a wrong one', async () => {
    const store = fakeStore();
    await setPin(store, '111222', generateRecoveryKey());
    expect((await tryUnlock(store, '111222')).ok).toBe(true);
    expect((await tryUnlock(store, '000000')).ok).toBe(false);
  });

  it('two different PINs hash to different digests even with the same underlying salt generator', async () => {
    const a = fakeStore(); const b = fakeStore();
    await setPin(a, '111111', generateRecoveryKey());
    await setPin(b, '222222', generateRecoveryKey());
    expect(await a.getItem('faithscroll.pin.v1')).not.toBe(await b.getItem('faithscroll.pin.v1'));
  });

  it('throttles after repeated failed attempts instead of allowing unlimited guesses', async () => {
    const store = fakeStore();
    await setPin(store, '555555', generateRecoveryKey());
    let now = 1_000_000;
    let lastLockedForMs = 0;
    for (let i = 0; i < 5; i++) {
      const r = await tryUnlock(store, '000000', now);
      lastLockedForMs = r.lockedForMs ?? 0;
    }
    const sixth = await tryUnlock(store, '000000', now);
    expect(sixth.ok).toBe(false);
    expect(sixth.lockedForMs).toBeGreaterThan(0);
    // Still locked out a moment later, even with the correct PIN.
    expect((await tryUnlock(store, '555555', now + 100)).ok).toBe(false);
    // But not once the lockout window has passed.
    expect((await tryUnlock(store, '555555', now + sixth.lockedForMs! + 1)).ok).toBe(true);
  });

  it('a successful unlock resets the failed-attempt counter', async () => {
    const store = fakeStore();
    await setPin(store, '999999', generateRecoveryKey());
    await tryUnlock(store, '000000');
    await tryUnlock(store, '000000');
    expect((await tryUnlock(store, '999999')).ok).toBe(true);
    // Attempt count was reset: three more wrong guesses should not yet trigger the throttle.
    await tryUnlock(store, '000000');
    await tryUnlock(store, '000000');
    const r = await tryUnlock(store, '000000');
    expect(r.lockedForMs).toBeUndefined();
  });

  it('generateRecoveryKey produces a high-entropy, consistently formatted key', () => {
    const k1 = generateRecoveryKey();
    const k2 = generateRecoveryKey();
    expect(k1).not.toBe(k2);
    expect(k1).toMatch(/^[A-Z0-9]{4}(-[A-Z0-9]{4}){3}$/);
  });

  it('recovery replaces the PIN, preserves nothing destructive, and issues a fresh recovery key', async () => {
    const store = fakeStore();
    const key = generateRecoveryKey();
    await setPin(store, '123123', key);
    const ok = await recoverWithKey(store, key, '456456');
    expect(ok).toBe(true);
    expect((await tryUnlock(store, '456456')).ok).toBe(true);
    expect((await tryUnlock(store, '123123')).ok).toBe(false);
    // The old recovery key must not still work after rotation.
    const again = await recoverWithKey(store, key, '789789');
    expect(again).toBe(false);
  });

  it('recovery is case-insensitive and trims whitespace (how a user is likely to retype it)', async () => {
    const store = fakeStore();
    const key = generateRecoveryKey();
    await setPin(store, '321321', key);
    expect(await recoverWithKey(store, ` ${key.toLowerCase()} `, '112233')).toBe(true);
  });

  it('a wrong recovery key never replaces the PIN', async () => {
    const store = fakeStore();
    await setPin(store, '654321', generateRecoveryKey());
    expect(await recoverWithKey(store, 'WRONG-KEYX-0000-0000', '000111')).toBe(false);
    expect((await tryUnlock(store, '654321')).ok).toBe(true);
  });

  it('changePin requires the current PIN and keeps the same recovery key', async () => {
    const store = fakeStore();
    const key = generateRecoveryKey();
    await setPin(store, '111000', key);
    expect(await changePin(store, 'wrong0', '222000')).toBe(false);
    expect(await changePin(store, '111000', '222000')).toBe(true);
    expect((await tryUnlock(store, '222000')).ok).toBe(true);
    // The recovery key from setup still works after a plain PIN change.
    expect(await recoverWithKey(store, key, '333000')).toBe(true);
  });

  it('clearPin removes the PIN, recovery key and throttle state entirely', async () => {
    const store = fakeStore();
    await setPin(store, '246810', generateRecoveryKey());
    await clearPin(store);
    expect(await isPinSet(store)).toBe(false);
    expect((await tryUnlock(store, '246810')).ok).toBe(false);
  });
});
