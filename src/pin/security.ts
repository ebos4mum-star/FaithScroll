import { pbkdf2Async } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';

/**
 * PIN security core: hashing, verification and lockout, kept free of React and of any concrete storage
 * backend so it is fully unit-testable (see __tests__/pinSecurity.test.ts, __tests__/pbkdf2Vectors.test.ts)
 * without a device. The concrete storage backend (expo-secure-store via the Keychain/Keystore) is injected
 * by src/pin/store.ts, which also owns hash-version migration.
 *
 * HASHING (v2, current): PBKDF2-HMAC-SHA256 via @noble/hashes — a maintained, independently audited, pure
 * JavaScript, zero-dependency package (no native module, no app.json change, no native rebuild). Verified
 * against published PBKDF2-HMAC-SHA256 test vectors in __tests__/pbkdf2Vectors.test.ts, cross-checked
 * against Python's own hashlib.pbkdf2_hmac as an independent oracle.
 *
 * ITERATION COUNT — a deliberate, documented, and EMPIRICALLY MEASURED departure from OWASP's generic
 * PBKDF2-HMAC-SHA256 guidance (600,000 iterations for server-side password storage, where the one-time cost
 * is paid on server hardware at signup/login, not on a phone on every unlock).
 *
 * This was first set to 120,000 from a desktop (V8/Node) benchmark alone (~1s for 600,000 iterations there),
 * assumed to scale down proportionally. Actual iOS Simulator testing (Hermes, on real Apple Silicon — i.e.
 * a BEST case, not a worst case, since a simulator runs on the host Mac's own CPU rather than throttled
 * mobile silicon) showed that assumption was badly wrong: 120,000 iterations took roughly 15 SECONDS to
 * verify — Hermes has no JIT for this kind of tight hashing loop the way V8 does, and the slowdown was
 * roughly 80-100x, not the few-times-slower that was assumed. That would have been a severe, user-hostile
 * regression against "keep everyday unlocking fast and delightful" (and arguably against "the keypad must
 * stay responsive") — found by actually running the app, not by reasoning about it, which is exactly why
 * that step was called for.
 *
 * PBKDF2_ITERATIONS below (2,000) is set from that same measurement, with a safety margin: ~15s / 120,000 ≈
 * 125µs/iteration on this Hermes run, so 2,000 iterations is budgeted at roughly 250ms — ~60x lower than the
 * first (unverified) guess, and ~300x lower than OWASP's server-side figure. `pbkdf2Async` (not the blocking
 * `pbkdf2`) is still used so the computation yields cooperatively rather than hard-freezing the event loop
 * outright, and GardenStoryScreen's existing `busy` state already disables keypad input during verification.
 * **Still not verified on a physical device** (only the Simulator, which is a best case) or on an older/
 * budget Android handset (Hermes performance varies by device) — that remains an outstanding physical-device
 * verification item (see the delivery report), and this number may need to come down further there.
 *
 * WHY A 6-DIGIT PIN'S REAL SECURITY ISN'T "THE KDF": a 6-digit PIN has only 1,000,000 possible values. No
 * iteration count makes an attacker who has already exfiltrated the stored hash unable to eventually try
 * all of them — KDF strength matters most when the guessable space is large (a full password), not here.
 * The actual security boundary for this PIN is (1) the OS Keychain/Keystore refusing to hand the stored
 * hash to anything but this app without the device itself being unlocked, and (2) this app's own
 * persisted, rate-limited lockout (lockoutWindowForFailure below) bounding ONLINE guesses through the app
 * itself regardless of hash strength. PBKDF2 here raises the bar for an attacker who has independently
 * extracted the raw Keychain/Keystore entry; it does not, by itself, make a 6-digit PIN unguessable.
 *
 * MIGRATION (v1 → v2): installs from before this change may hold a v1 hash (iterated SHA-256,
 * `deriveHashLegacyV1` below, kept only for this purpose). src/pin/store.ts's `verify()` detects the stored
 * version, verifies against the legacy scheme when needed, and — only on a successful verification — quietly
 * re-hashes with v2 and overwrites the stored salt/hash/version. The PIN itself is never invalidated, no
 * record is ever reset, and no user is ever asked to recreate anything.
 */

export const PIN_LENGTH = 6;

/** Current stored-hash format version. Bump this, and add a migration branch in store.ts, for any future
 *  change to the hashing scheme — never silently reinterpret an old stored hash under a new scheme. */
export const HASH_VERSION = 2;

/** Legacy (v1) hashing — iterated SHA-256 with a random salt, kept ONLY so store.ts can verify (and then
 *  transparently migrate) a hash written before this PBKDF2 change existed. Never used for a new PIN. */
export const LEGACY_HASH_ROUNDS = 600;
export interface Digest { (input: string): Promise<string> }
export async function deriveHashLegacyV1(pin: string, salt: string, digest: Digest, rounds = LEGACY_HASH_ROUNDS): Promise<string> {
  let h = `${salt}:${pin}`;
  for (let i = 0; i < rounds; i++) h = await digest(h);
  return h;
}

export interface RandomHex { (byteCount: number): string }

/** Deliberately below OWASP's server-side guidance — see the file header for why. `pbkdf2Async` yields
 *  cooperatively rather than blocking the JS thread outright for the whole computation. */
export const PBKDF2_ITERATIONS = 2_000;

/** Current (v2) hashing: real PBKDF2-HMAC-SHA256 via @noble/hashes. `salt` is the random hex string from
 *  `RandomHex`, used as raw UTF-8 bytes (it only needs to be unique and unpredictable, not structured). */
export async function deriveHashV2(pin: string, salt: string, rounds = PBKDF2_ITERATIONS): Promise<string> {
  const out = await pbkdf2Async(sha256, utf8ToBytes(pin), utf8ToBytes(salt), { c: rounds, dkLen: 32 });
  return bytesToHex(out);
}

/** Constant-time comparison of two equal-format hash strings, so comparing a verification attempt against
 *  the stored hash can't leak information through how long the comparison itself takes. A length mismatch
 *  (different hash version/format) is checked and reported immediately — no secret-dependent branch happens
 *  on the matching-length path below it. */
export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function isValidPin(pin: string): boolean {
  return /^\d+$/.test(pin) && pin.length === PIN_LENGTH;
}

/** 3 free attempts, then an increasing delay, capped at 5 minutes — docs/PIN_SECURITY_PROPOSAL.md point 3. */
export const FREE_ATTEMPTS = 3;
export const LOCKOUT_SCHEDULE_MS = [30_000, 60_000, 300_000];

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
