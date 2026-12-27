/**
 * PIN security core: hashing, verification and lockout, kept free of React and of any concrete storage or
 * crypto backend so it is fully unit-testable (see __tests__/pinSecurity.test.ts) without a device. The
 * concrete backend (expo-secure-store via the Keychain/Keystore, expo-crypto for hashing/randomness) is
 * injected by src/pin/store.ts.
 *
 * Honesty note (docs/PIN_SECURITY_PROPOSAL.md point 1): Expo's crypto module exposes only a single-round
 * digest, not a dedicated KDF (no PBKDF2/Argon2). `deriveHash` below iterates SHA-256 HASH_ROUNDS times with a
 * random salt as a practical substitute, but this is not a standards-audited KDF. The actual security boundary
 * here is the OS Keychain (iOS, `kSecAttrAccessibleWhenUnlockedThisDeviceOnly`) / Keystore (Android) protecting
 * the stored salt+hash from being read at all without the device being unlocked (and, in practice, jailbroken
 * or rooted) — not the iteration count, which only slows an attacker who has already extracted the hash.
 */

export const PIN_LENGTH = 6;
/** Sequential native-bridge hash calls, so this is kept small enough to stay fast (well under a second) while
 *  still being meaningfully slower than a single hash for anyone who extracts the stored hash. */
export const HASH_ROUNDS = 600;

/** 3 free attempts, then an increasing delay, capped at 5 minutes — docs/PIN_SECURITY_PROPOSAL.md point 3. */
export const FREE_ATTEMPTS = 3;
export const LOCKOUT_SCHEDULE_MS = [30_000, 60_000, 300_000];

export interface Digest { (input: string): Promise<string> }
export interface RandomHex { (byteCount: number): string }

export async function deriveHash(pin: string, salt: string, digest: Digest, rounds = HASH_ROUNDS): Promise<string> {
  let h = `${salt}:${pin}`;
  for (let i = 0; i < rounds; i++) h = await digest(h);
  return h;
}

export function isValidPin(pin: string): boolean {
  return /^\d+$/.test(pin) && pin.length === PIN_LENGTH;
}

/** Pure: given how many failures have happened (beyond the free attempts) and when the last one was, how much
 *  longer (ms) must the caller wait? 0 means not locked. Exported so the schedule is independently testable. */
export function lockoutRemainingMs(failCount: number, lockUntilMs: number | null, nowMs: number): number {
  if (failCount <= FREE_ATTEMPTS) return 0;
  if (lockUntilMs === null) return 0;
  return Math.max(0, lockUntilMs - nowMs);
}

/** Pure: the lockout window (ms) a NEW failure at this count should impose, or 0 if still within free attempts. */
export function lockoutWindowForFailure(failCountAfterThisFailure: number): number {
  if (failCountAfterThisFailure <= FREE_ATTEMPTS) return 0;
  const idx = Math.min(failCountAfterThisFailure - FREE_ATTEMPTS - 1, LOCKOUT_SCHEDULE_MS.length - 1);
  return LOCKOUT_SCHEDULE_MS[idx];
}
