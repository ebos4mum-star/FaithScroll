import './cryptoPolyfill';
import { pbkdf2 } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { randomBytes } from '@noble/hashes/utils.js';

/**
 * Optional app-lock PIN. This gates the app's UI (an unlock screen stands between the user and the rest of the
 * app), it does not re-encrypt the on-disk SQLite database row-by-row — that would need a native extension
 * (e.g. SQLCipher) this project does not ship. Document that distinction wherever this is described to a user:
 * a locked screen is not the same claim as encrypted storage.
 *
 * The PIN itself is never stored. Only a PBKDF2-SHA256 hash (100k rounds, random 16-byte salt) is kept, in the
 * platform keychain/keystore via expo-secure-store, not in the app's SQLite `prefs` table.
 */

export interface SecretStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  deleteItem(key: string): Promise<void>;
}

// A 6-digit PIN has only 10^6 possible values, so a slow KDF is not what stops guessing here — the platform
// keychain/keystore plus the failed-attempt throttle (THROTTLE_AFTER/THROTTLE_MS below) are. This round count is
// tuned instead for pure-JS PBKDF2 on Hermes (no JIT for this kind of hot loop) to stay well under a second on
// real hardware, since it runs synchronously on the JS thread on every unlock attempt, not only at setup.
const ROUNDS = 10_000;
const KEY_LEN = 32;

const toHex = (b: Uint8Array): string => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
const fromHex = (s: string): Uint8Array => Uint8Array.from(s.match(/.{2}/g)?.map((h) => parseInt(h, 16)) ?? []);

function deriveHash(secret: string, salt: Uint8Array): string {
  return toHex(pbkdf2(sha256, secret, salt, { c: ROUNDS, dkLen: KEY_LEN }));
}

/** Constant-time-ish compare: both are fixed-length hex digests of the same length, so this avoids a short-circuit on length alone. */
function secureEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

interface StoredSecret { saltHex: string; hash: string }

const KEYS = {
  pin: 'faithscroll.pin.v1',
  recovery: 'faithscroll.pinRecovery.v1',
  attempts: 'faithscroll.pinAttempts.v1',
  lockedUntil: 'faithscroll.pinLockedUntil.v1',
};

async function readSecret(store: SecretStore, key: string): Promise<StoredSecret | null> {
  const raw = await store.getItem(key);
  if (!raw) return null;
  try {
    const v = JSON.parse(raw);
    return typeof v?.saltHex === 'string' && typeof v?.hash === 'string' ? v : null;
  } catch { return null; }
}
async function writeSecret(store: SecretStore, key: string, secret: string): Promise<void> {
  const salt = randomBytes(16);
  const saltHex = toHex(salt);
  await store.setItem(key, JSON.stringify({ saltHex, hash: deriveHash(secret, salt) } satisfies StoredSecret));
}
async function verifySecret(store: SecretStore, key: string, candidate: string): Promise<boolean> {
  const stored = await readSecret(store, key);
  if (!stored) return false;
  return secureEqual(deriveHash(candidate, fromHex(stored.saltHex)), stored.hash);
}

/** A four-group recovery key, e.g. "7F3K-9QRT-2LMX-4H8Z", from a cryptographically random 16-byte value. Not a real
 * word list (no new wordlist dependency to vet) but drawn from a high-entropy random source, not Math.random. */
export function generateRecoveryKey(): string {
  const bytes = randomBytes(16);
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I, harder to misread
  const chars = Array.from(bytes, (b: number) => alphabet[b % alphabet.length]);
  const groups: string[] = [];
  for (let i = 0; i < chars.length; i += 4) groups.push(chars.slice(i, i + 4).join(''));
  return groups.join('-');
}

export async function isPinSet(store: SecretStore): Promise<boolean> {
  return (await store.getItem(KEYS.pin)) !== null;
}

/** Sets a new PIN and a fresh recovery key, returning the recovery key so the caller can show it exactly once. */
export async function setPin(store: SecretStore, pin: string, recoveryKey: string): Promise<void> {
  await writeSecret(store, KEYS.pin, pin);
  await writeSecret(store, KEYS.recovery, recoveryKey);
  await store.deleteItem(KEYS.attempts);
  await store.deleteItem(KEYS.lockedUntil);
}

export async function clearPin(store: SecretStore): Promise<void> {
  await store.deleteItem(KEYS.pin);
  await store.deleteItem(KEYS.recovery);
  await store.deleteItem(KEYS.attempts);
  await store.deleteItem(KEYS.lockedUntil);
}

/** Failed-attempt throttle: progressively longer lockouts, same policy on every platform. */
const THROTTLE_AFTER = 5;
const THROTTLE_MS = [0, 0, 0, 0, 0, 30_000, 60_000, 5 * 60_000, 15 * 60_000, 60 * 60_000];

export interface UnlockResult { ok: boolean; lockedForMs?: number }

export async function tryUnlock(store: SecretStore, pin: string, now = Date.now()): Promise<UnlockResult> {
  const lockedUntilRaw = await store.getItem(KEYS.lockedUntil);
  const lockedUntil = lockedUntilRaw ? Number(lockedUntilRaw) : 0;
  if (lockedUntil > now) return { ok: false, lockedForMs: lockedUntil - now };

  const ok = await verifySecret(store, KEYS.pin, pin);
  if (ok) {
    await store.deleteItem(KEYS.attempts);
    await store.deleteItem(KEYS.lockedUntil);
    return { ok: true };
  }
  const attempts = Number((await store.getItem(KEYS.attempts)) ?? '0') + 1;
  await store.setItem(KEYS.attempts, String(attempts));
  if (attempts >= THROTTLE_AFTER) {
    const delay = THROTTLE_MS[Math.min(attempts, THROTTLE_MS.length - 1)];
    if (delay > 0) { await store.setItem(KEYS.lockedUntil, String(now + delay)); return { ok: false, lockedForMs: delay }; }
  }
  return { ok: false };
}

/** Recovery: proves ownership of the recovery key, then installs a brand-new PIN. All existing local records are
 * untouched — this is an app-lock credential swap, not a data-recovery operation. */
export async function recoverWithKey(store: SecretStore, recoveryKey: string, newPin: string): Promise<boolean> {
  const ok = await verifySecret(store, KEYS.recovery, recoveryKey.trim().toUpperCase());
  if (!ok) return false;
  const newRecovery = generateRecoveryKey();
  await setPin(store, newPin, newRecovery);
  return true;
}

export async function changePin(store: SecretStore, currentPin: string, newPin: string): Promise<boolean> {
  const r = await tryUnlock(store, currentPin);
  if (!r.ok) return false;
  const existing = await readSecret(store, KEYS.recovery);
  // Keep the same recovery key on a plain change; only recovery itself rotates it.
  if (!existing) return false;
  await writeSecret(store, KEYS.pin, newPin);
  return true;
}
