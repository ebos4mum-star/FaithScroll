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
 *  the module/hardware is unavailable, so callers can always fall back to the PIN keypad. */
export async function authenticateWithBiometrics(promptMessage: string): Promise<boolean> {
  const m = loadModule();
  if (!m) return false;
  try {
    const r = await m.authenticateAsync({ promptMessage, cancelLabel: 'Use PIN instead', disableDeviceFallback: true });
    return !!r?.success;
  } catch { return false; }
}
