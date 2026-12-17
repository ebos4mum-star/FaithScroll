import type { Repository } from '../db/repository';

/** Non-secret PIN-related settings. These live in the plain SQLite `prefs` table (same as appearance, language,
 * etc.) — never the PIN itself or the recovery key, which only ever live in the keychain/keystore (see pin.ts). */

export type AutoLock = 'immediate' | '1m' | '5m' | '15m';
export const AUTO_LOCK_MS: Record<AutoLock, number> = { immediate: 0, '1m': 60_000, '5m': 5 * 60_000, '15m': 15 * 60_000 };

const K = {
  enabled: 'security.pinEnabled',
  autoLock: 'security.autoLock',
  biometricEnabled: 'security.biometricEnabled',
  inviteShown: 'security.privacyInviteShown',
};

export async function isPinEnabled(repo: Repository): Promise<boolean> {
  return (await repo.getPref(K.enabled)) === '1';
}
export async function setPinEnabled(repo: Repository, on: boolean): Promise<void> {
  await repo.setPref(K.enabled, on ? '1' : '0');
}
export async function getAutoLock(repo: Repository): Promise<AutoLock> {
  const v = await repo.getPref(K.autoLock);
  return v === '1m' || v === '5m' || v === '15m' ? v : 'immediate';
}
export async function setAutoLock(repo: Repository, v: AutoLock): Promise<void> {
  await repo.setPref(K.autoLock, v);
}
export async function isBiometricEnabled(repo: Repository): Promise<boolean> {
  return (await repo.getPref(K.biometricEnabled)) === '1';
}
export async function setBiometricEnabled(repo: Repository, on: boolean): Promise<void> {
  await repo.setPref(K.biometricEnabled, on ? '1' : '0');
}
/** True once the one-time contextual privacy invitation has been shown (dismissed or accepted — either way, it
 * never shows again on its own; the user can still start PIN setup manually from Settings at any time). */
export async function privacyInviteShown(repo: Repository): Promise<boolean> {
  return (await repo.getPref(K.inviteShown)) === '1';
}
export async function markPrivacyInviteShown(repo: Repository): Promise<void> {
  await repo.setPref(K.inviteShown, '1');
}
