// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');
import { Repository } from '../src/db/repository';
import type { SqlDb } from '../src/db/types';
import { POSTS } from '../src/data/posts';
import { AUTO_LOCK_MS, getAutoLock, isBiometricEnabled, isPinEnabled, markPrivacyInviteShown, privacyInviteShown, setAutoLock, setBiometricEnabled, setPinEnabled } from '../src/security/settings';
import { offerPrivacyInvite, onPrivacyInviteOffered } from '../src/security/privacyInvite';

function memoryDb(raw = new DatabaseSync(':memory:')): SqlDb {
  return {
    execAsync: async (sql) => void raw.exec(sql),
    runAsync: async (sql, p = []) => {
      const r = raw.prepare(sql).run(...p);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    getAllAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => raw.prepare(sql).all(...p) as T[],
    getFirstAsync: async <T,>(sql: string, p: (string | number | null)[] = []) => (raw.prepare(sql).get(...p) as T) ?? null,
  };
}
async function fresh() {
  const repo = new Repository(memoryDb());
  await repo.init(POSTS);
  return repo;
}

describe('security settings (non-secret, plain SQLite prefs — never the PIN or recovery key)', () => {
  it('defaults to disabled, immediate auto-lock, no biometrics, invite not yet shown', async () => {
    const repo = await fresh();
    expect(await isPinEnabled(repo)).toBe(false);
    expect(await getAutoLock(repo)).toBe('immediate');
    expect(await isBiometricEnabled(repo)).toBe(false);
    expect(await privacyInviteShown(repo)).toBe(false);
  });

  it('persists each setting independently', async () => {
    const repo = await fresh();
    await setPinEnabled(repo, true);
    await setAutoLock(repo, '5m');
    await setBiometricEnabled(repo, true);
    expect(await isPinEnabled(repo)).toBe(true);
    expect(await getAutoLock(repo)).toBe('5m');
    expect(await isBiometricEnabled(repo)).toBe(true);
  });

  it('auto-lock durations are in ascending order and "immediate" is zero', () => {
    expect(AUTO_LOCK_MS.immediate).toBe(0);
    expect(AUTO_LOCK_MS['1m']).toBeLessThan(AUTO_LOCK_MS['5m']);
    expect(AUTO_LOCK_MS['5m']).toBeLessThan(AUTO_LOCK_MS['15m']);
  });

  it('markPrivacyInviteShown is permanent', async () => {
    const repo = await fresh();
    await markPrivacyInviteShown(repo);
    expect(await privacyInviteShown(repo)).toBe(true);
  });
});

describe('offerPrivacyInvite (the one-time contextual invitation after a successful private save)', () => {
  it('fires its listeners the first time, and marks itself shown', async () => {
    const repo = await fresh();
    let fired = 0;
    const off = onPrivacyInviteOffered(() => { fired++; });
    await offerPrivacyInvite(repo);
    off();
    expect(fired).toBe(1);
    expect(await privacyInviteShown(repo)).toBe(true);
  });

  it('never fires again once shown', async () => {
    const repo = await fresh();
    let fired = 0;
    const off = onPrivacyInviteOffered(() => { fired++; });
    await offerPrivacyInvite(repo);
    await offerPrivacyInvite(repo);
    await offerPrivacyInvite(repo);
    off();
    expect(fired).toBe(1);
  });

  it('never fires once PIN protection is already on', async () => {
    const repo = await fresh();
    await setPinEnabled(repo, true);
    let fired = 0;
    const off = onPrivacyInviteOffered(() => { fired++; });
    await offerPrivacyInvite(repo);
    off();
    expect(fired).toBe(0);
    // And it does not mark itself shown either, so if the user later disables PIN protection it can still appear once.
    expect(await privacyInviteShown(repo)).toBe(false);
  });
});
