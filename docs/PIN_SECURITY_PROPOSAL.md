# PIN protection — secure implementation

Status: **implemented and live** (`src/pin/`). All eight numbered points below are built and covered by
`__tests__/pinSecurity.test.ts`, `__tests__/pbkdf2Vectors.test.ts` and `__tests__/pin.ui.test.tsx`; the visual
design (the My Secret Garden animated storybook, `src/pin/GardenStoryScreen.tsx` + `src/pin/garden/`) is wired
to the real logic below, not a standalone mockup (the earlier `PINPreview.tsx` mockup this doc originally
referred to has been deleted).

Point 1's derivation is PBKDF2-HMAC-SHA256 via `@noble/hashes` (a maintained, audited, pure-JS, zero-dependency
package — no native module, no native rebuild) rather than a bespoke scheme; see `src/pin/security.ts`'s own
header comment for why the iteration count is deliberately far below server-side password-hashing guidance,
and why that is the right tradeoff for a 6-digit, on-device, every-unlock check rather than a weakening of it.

**Explicitly out of scope, by design, for this threat model** (a spiritual-lifestyle app's "reasonable local
privacy against casual unauthorized access," not a high-security encrypted vault): no database/record
encryption, no cloud-backed recovery, no custom native security module. See "What PIN protection may claim"
below — this was true when first written and remains the honest, current description.

## Why this is separate from the visual work

FaithScroll previously had a custom PIN implementation that was removed. Silently restoring it, or shipping a
PIN screen backed by anything less than the design below, would mean telling a user their prayers and private
reflections are protected when they are not. This document exists so that claim is never made until it is true.

## Required components

1. **Storage.** The PIN is never stored in plaintext or in `AsyncStorage`/SQLite. On iOS, a PIN-derived key
   (PBKDF2 or Argon2, not raw storage) is kept in the Keychain with `kSecAttrAccessibleWhenUnlockedThisDeviceOnly`;
   on Android, the Keystore via `expo-secure-store` with `requireAuthentication` where supported. No cloud sync of
   the PIN or its derived key.
2. **Verification.** The entered PIN is hashed with the same derivation and compared to the stored hash. Never
   compared as plaintext, never logged, never included in crash reports or analytics.
3. **Attempt limiting.** A persisted, monotonically increasing failure counter (not resettable by killing the
   app) that introduces an increasing delay (e.g. 3 free attempts, then 30s, 1m, 5m, capped) before the next
   attempt is accepted. The counter resets only on a correct PIN or a completed recovery flow.
4. **Backgrounding and relocking.** The app records the timestamp it was backgrounded (`AppState` listener) and
   re-locks (returns to the Unlock screen) if more than a short, user-configurable grace period has elapsed when
   it returns to the foreground. The lock state is held outside of component state so a backgrounded-then-killed
   app is still locked on relaunch.
5. **Biometric authentication.** Where supported (Face ID / Touch ID / Android biometric), `expo-local-authentication`
   offers a biometric unlock as a *convenience* layered on top of the PIN, never a replacement for it — falling
   back to the PIN whenever biometrics are unavailable, cancelled, or fail.
6. **Recovery and reset.** Because there is no server account to recover against, "forgot PIN" cannot recover the
   old PIN — it can only let the user set a **new** one after a safe-enough re-verification step (at minimum,
   confirming they still hold the unlocked device and, where available, an OS-level biometric or device passcode
   check via `expo-local-authentication`'s `authenticateAsync`). Resetting the PIN this way must be disclosed as
   clearing the old PIN, not "recovering" it.
7. **Anti-bypass.** Every screen or route that should be gated by the PIN checks the actual lock state at render
   time (not just at app launch), so deep links, a backgrounded-app resume, or direct navigation cannot land on
   a protected screen while locked. This needs a single source of truth (e.g. a `locked` value in `session`/context)
   that every protected screen route reads, not a per-screen opt-in that is easy to miss.
8. **Preservation of personal records.** PIN protection gates *access* to the records (notes, highlights,
   bookmarks, private prayers); it must never gate or risk the records' own storage or backup/export. Turning
   the PIN off, or failing it, must never delete, corrupt or lock a user out of their own data permanently —
   only the recovery-reset path (point 6) is allowed to require starting the PIN over, and it must never touch
   the underlying records.

## What "PIN protection" may claim, once built

Only once the above is implemented and verified: that the PIN is stored using the platform's secure
storage, is never transmitted or synced, and that attempts are rate-limited. Until then, no in-app or
marketing copy may say PIN protection "encrypts" personal records, since the records themselves are not
separately encrypted by the PIN in this design — the PIN gates *access* to them, which is a materially
different (and should be clearly described) guarantee.

## Suggested order of work

1. Secure storage + verification + attempt limiting (points 1–3): the floor below which nothing ships.
2. Backgrounding/relocking + anti-bypass (points 4, 7): without these, the PIN is cosmetic.
3. Recovery/reset (point 6): required before this can ship to anyone who might actually lock themselves out.
4. Biometrics (point 5): convenience layer, can follow once 1–3 are solid.
