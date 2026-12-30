/**
 * Thin, lazily-required wrapper over expo-local-authentication. Biometrics are always a convenience layered
 * on top of the PIN (docs/PIN_SECURITY_PROPOSAL.md point 5), never a replacement — callers fall back to the PIN
 * keypad whenever this reports unavailable, or `authenticate()` returns false for any reason (cancelled,
 * failed, lockout, no module present, running on web). Device testing (an actual Face ID/Touch ID prompt)
 * needs a native rebuild of the dev client; this file keeps the app buildable and unit-testable without one.
 */
export type BiometricKind = 'face' | 'fingerprint' | 'none';

export interface BiometricModule {
  hasHardwareAsync(): Promise<boolean>;
  isEnrolledAsync(): Promise<boolean>;
  supportedAuthenticationTypesAsync(): Promise<number[]>;
  authenticateAsync(options: { promptMessage: string; cancelLabel?: string; disableDeviceFallback?: boolean }): Promise<{ success: boolean }>;
}

function loadModule(): BiometricModule | null {
  try {
    // expo-local-authentication's own JS wrapper calls expo-modules-core's THROWING
    // `requireNativeModule('ExpoLocalAuthentication')` at its own top level, which is not reliably caught by a
    // plain try/catch around `require(...)` here (a genuine crash was observed in the simulator before this
    // fix: an "Uncaught Error: Cannot find native module 'ExpoLocalAuthentication'" redbox, even though this
    // call sat inside a try/catch — confirmed by reading expo-modules-core's own requireNativeModule.ts, whose
    // throwing variant exists precisely so a missing native module is never silently swallowed). Checking with
    // the non-throwing `requireOptionalNativeModule` FIRST, before ever requiring the full JS package, avoids
    // triggering that throwing path at all when the module genuinely isn't linked (as in this dev client,
    // before any native rebuild for expo-local-authentication).
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const core = require('expo-modules-core') as { requireOptionalNativeModule?: (name: string) => unknown };
    if (typeof core?.requireOptionalNativeModule !== 'function' || !core.requireOptionalNativeModule('ExpoLocalAuthentication')) return null;
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const M = require('expo-local-authentication') as BiometricModule;
    return typeof M?.hasHardwareAsync === 'function' ? M : null;
  } catch { return null; }
}

/** Whether the device has usable biometric hardware with at least one enrolled face/fingerprint right now. */
export async function biometricAvailable(): Promise<{ available: boolean; kind: BiometricKind }> {
  const m = loadModule();
  if (!m) return { available: false, kind: 'none' };
  try {
    const [hw, enrolled, types] = await Promise.all([m.hasHardwareAsync(), m.isEnrolledAsync(), m.supportedAuthenticationTypesAsync()]);
    if (!hw || !enrolled) return { available: false, kind: 'none' };
    // AuthenticationType: 1 = fingerprint, 2 = facial recognition (expo-local-authentication's enum values).
    const kind: BiometricKind = types.includes(2) ? 'face' : types.includes(1) ? 'fingerprint' : 'none';
    return { available: kind !== 'none', kind };
  } catch { return { available: false, kind: 'none' }; }
}

/** Runs the platform biometric prompt. Resolves `false` (never throws) on cancel, failure, lockout, or when
 *  the module/hardware is unavailable, so callers can always fall back to the PIN keypad.
 *
 *  `disableDeviceFallback` is deliberately left at its library default (false — device passcode IS offered
 *  as a fallback). An earlier draft set this to `true`; that would have made "Forgot PIN" permanently
 *  unreachable for any owner without enrolled Face ID/Touch ID (no server account exists to recover through
 *  instead), which is a real data-loss trap, not a security improvement — the device passcode is itself a
 *  first-class OS authentication factor (the same one gating Keychain/Keystore access), so allowing it here
 *  does not weaken what "device authentication" means for docs/PIN_SECURITY_PROPOSAL.md #6. */
export async function authenticateWithBiometrics(promptMessage: string): Promise<boolean> {
  const m = loadModule();
  if (!m) return false;
  try {
    const r = await m.authenticateAsync({ promptMessage, cancelLabel: 'Use PIN instead' });
    return !!r?.success;
  } catch { return false; }
}
