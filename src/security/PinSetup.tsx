import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Repository } from '../db/repository';
import { generateRecoveryKey, setPin } from './pin';
import { deviceSecretStore } from './secureStore';
import { availableBiometricKind, authenticateWithBiometrics, type BiometricKind } from './biometrics';
import { setAutoLock, setBiometricEnabled, setPinEnabled } from './settings';
import { Icon } from '../ui/Icon';
import { Alert } from '../ui/alert';
import { Button, ScreenTitle } from '../ui/kit';
import { colors, radius, serif, space, type } from '../theme';
import { PinDots, PinKeypad } from './PinPad';

type Step = 'create' | 'confirm' | 'recovery' | 'biometric' | 'done';

/** Screens 1-5 of §6: Create → Confirm → Recovery → Biometric → Protection enabled. Cancellable at any point
 * before the final screen, at which point nothing has changed yet. */
export function PinSetupFlow({ repo, onCancel, onDone }: { repo: Repository; onCancel: () => void; onDone: () => void }) {
  const [step, setStep] = useState<Step>('create');
  const [first, setFirst] = useState('');
  const [entry, setEntry] = useState('');
  const [mismatch, setMismatch] = useState(false);
  const [recoveryKey] = useState(() => generateRecoveryKey());
  const [recoveryConfirmed, setRecoveryConfirmed] = useState(false);
  const [biometricKind, setBiometricKindState] = useState<BiometricKind>(null);
  const [busy, setBusy] = useState(false);
  React.useEffect(() => { if (step === 'biometric') availableBiometricKind().then(setBiometricKindState); }, [step]);

  const digit = (d: string) => {
    if (entry.length >= 6) return;
    const next = entry + d;
    setEntry(next);
    setMismatch(false);
    if (next.length === 6) {
      if (step === 'create') { setFirst(next); setEntry(''); setStep('confirm'); }
      else if (step === 'confirm') {
        if (next === first) setStep('recovery');
        else { setMismatch(true); setTimeout(() => { setEntry(''); setMismatch(false); }, 600); }
      }
    }
  };
  const del = () => setEntry((e) => e.slice(0, -1));

  if (step === 'create' || step === 'confirm') {
    const confirming = step === 'confirm';
    return (
      <View style={s.page}>
        <Pressable onPress={onCancel} accessibilityRole="button" accessibilityLabel="Cancel" style={s.cancel}><Text style={s.cancelT}>Cancel</Text></Pressable>
        <View style={s.center}>
          <Icon name="shield" size={36} color={colors.gold} />
          <Text style={s.h1}>{confirming ? 'Confirm your PIN' : 'Create your PIN'}</Text>
          <Text style={s.body}>{confirming ? 'Enter the same six digits again.' : 'Protect your private spiritual space with six numbers only you know.'}</Text>
          <PinDots length={6} filled={entry.length} />
          {mismatch && <Text style={s.error}>Those PINs don't match. Try again.</Text>}
        </View>
        <PinKeypad onDigit={digit} onDelete={del} />
      </View>
    );
  }

  if (step === 'recovery') {
    return (
      <View style={s.page}>
        <View style={s.center}>
          <Icon name="pin" size={36} color={colors.gold} />
          <Text style={s.h1}>Your recovery key</Text>
          <Text style={s.body}>FaithScroll cannot reset a forgotten PIN by email or phone. Save this key somewhere safe — it is the only way back in if you forget your PIN.</Text>
          <View style={s.keyBox}><Text style={s.keyT} selectable accessibilityLabel="Recovery key">{recoveryKey}</Text></View>
          <Pressable onPress={() => setRecoveryConfirmed((v) => !v)} accessibilityRole="checkbox" accessibilityState={{ checked: recoveryConfirmed }} style={s.checkRow}>
            <View style={[s.check, recoveryConfirmed && s.checkOn]}>{recoveryConfirmed && <Icon name="check" size={14} color={colors.onGold} />}</View>
            <Text style={s.checkT}>I have saved this recovery key</Text>
          </Pressable>
        </View>
        <Button label="Continue" onPress={() => setStep('biometric')} disabled={!recoveryConfirmed} />
      </View>
    );
  }

  if (step === 'biometric') {
    const label = biometricKind === 'face' ? 'Face ID' : biometricKind === 'fingerprint' ? 'Fingerprint unlock' : biometricKind === 'iris' ? 'Iris unlock' : null;
    const finish = async (useBiometric: boolean) => {
      setBusy(true);
      try {
        // setPin (the secure-storage write) always runs before setPinEnabled, so an interruption here leaves PIN
        // protection off — never a half-finished state where protection reads "on" but no credential exists,
        // which would lock the person out with nothing to unlock with.
        await setPin(deviceSecretStore, first, recoveryKey);
        await setPinEnabled(repo, true);
        await setAutoLock(repo, 'immediate');
        await setBiometricEnabled(repo, useBiometric);
        setStep('done');
      } catch {
        Alert.alert("Couldn't finish setup", 'Please try again.');
      } finally { setBusy(false); }
    };
    return (
      <View style={s.page}>
        <View style={s.center}>
          <Icon name="shield" size={36} color={colors.gold} />
          <Text style={s.h1}>{label ? `Use ${label}?` : 'Biometric unlock'}</Text>
          <Text style={s.body}>{label ? `You can unlock FaithScroll with ${label} instead of typing your PIN every time.` : 'No biometric authentication is available on this device. You can still protect your space with your PIN.'}</Text>
          {busy && <ActivityIndicator color={colors.gold} style={{ marginTop: space.md }} />}
        </View>
        {label ? (
          <>
            <Button label={`Enable ${label}`} onPress={() => void authenticateWithBiometrics(`Enable ${label} for FaithScroll`).then((ok) => finish(ok))} disabled={busy} />
            <Button label="Skip" kind="ghost" onPress={() => void finish(false)} disabled={busy} />
          </>
        ) : (
          <Button label="Continue" onPress={() => void finish(false)} disabled={busy} />
        )}
      </View>
    );
  }

  return (
    <View style={s.page}>
      <View style={s.center}>
        <Icon name="shield" size={40} color={colors.gold} />
        <Text style={s.h1}>Your private space is protected.</Text>
        <Text style={s.body}>Your personal prayers, reflections and Scripture notes are now protected by your chosen security settings.</Text>
      </View>
      <Button label="Done" onPress={onDone} />
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: space.xl, paddingTop: space.xxl, paddingBottom: space.xl, justifyContent: 'space-between' },
  cancel: { alignSelf: 'flex-end' },
  cancelT: { color: colors.textDim, fontSize: type.body },
  center: { alignItems: 'center', gap: space.md, marginTop: space.xxl },
  h1: { fontFamily: serif, fontSize: type.title, color: colors.text, textAlign: 'center' },
  body: { color: colors.textDim, fontSize: type.body, textAlign: 'center', paddingHorizontal: space.lg },
  error: { color: colors.danger, fontSize: type.small },
  keyBox: { backgroundColor: colors.surface, borderRadius: radius.lg, paddingVertical: space.lg, paddingHorizontal: space.xl, marginTop: space.md },
  keyT: { fontFamily: serif, fontSize: type.bodyLg, letterSpacing: 1, color: colors.gold, textAlign: 'center' },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.lg },
  check: { width: 22, height: 22, borderRadius: radius.sm, borderWidth: 1.5, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.gold, borderColor: colors.gold },
  checkT: { color: colors.text, fontSize: type.body },
});
