import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Repository } from '../db/repository';
import { recoverWithKey, tryUnlock, type UnlockResult } from './pin';
import { deviceSecretStore } from './secureStore';
import { availableBiometricKind, authenticateWithBiometrics, type BiometricKind } from './biometrics';
import { isBiometricEnabled } from './settings';
import { Icon } from '../ui/Icon';
import { Button } from '../ui/kit';
import { colors, radius, serif, space, type } from '../theme';
import { PinDots, PinKeypad } from './PinPad';

/** Only shown while the app is locked, i.e. only to users who have voluntarily enabled PIN protection. */
export function PinUnlockScreen({ repo, onUnlocked }: { repo: Repository; onUnlocked: () => void }) {
  const [entry, setEntry] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [lockedForMs, setLockedForMs] = useState(0);
  const [biometricKind, setBiometricKind] = useState<BiometricKind>(null);
  const [recovering, setRecovering] = useState(false);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!(await isBiometricEnabled(repo))) return;
      const kind = await availableBiometricKind();
      if (!alive || !kind) return;
      setBiometricKind(kind);
      const ok = await authenticateWithBiometrics('Unlock FaithScroll');
      if (alive && ok) onUnlocked();
    })();
    return () => { alive = false; };
    // Offer biometrics once automatically when the unlock screen first appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (lockedForMs <= 0) return;
    const t = setInterval(() => setLockedForMs((v) => Math.max(0, v - 1000)), 1000);
    return () => clearInterval(t);
  }, [lockedForMs]);

  const digit = async (d: string) => {
    if (entry.length >= 6 || lockedForMs > 0) return;
    const next = entry + d;
    setEntry(next);
    if (next.length === 6) {
      setVerifying(true);
      // A secure-storage read failure here must read as "try again", never as a match: it is caught, not thrown,
      // and never reaches onUnlocked().
      let failedToCheck = false;
      const r = await tryUnlock(deviceSecretStore, next).catch((): UnlockResult => { failedToCheck = true; return { ok: false }; });
      setVerifying(false);
      setEntry('');
      if (r.ok) { onUnlocked(); return; }
      if (r.lockedForMs) { setLockedForMs(r.lockedForMs); setError(null); }
      else setError(failedToCheck ? "Couldn't check your PIN. Please try again." : 'Incorrect PIN. Try again.');
    }
  };

  if (recovering) return <RecoveryPanel onBack={() => setRecovering(false)} onUnlocked={onUnlocked} />;

  const seconds = Math.ceil(lockedForMs / 1000);
  return (
    <View style={s.page} accessibilityViewIsModal>
      <View style={s.center}>
        <Text style={s.brand}>FaithScroll</Text>
        <Icon name="shield" size={32} color={colors.gold} />
        <Text style={s.h1}>Enter your PIN</Text>
        {lockedForMs > 0 ? (
          <Text style={s.error}>Too many attempts. Try again in {seconds}s.</Text>
        ) : (
          <>
            <PinDots length={6} filled={entry.length} />
            {verifying && <ActivityIndicator color={colors.gold} style={{ marginTop: space.sm }} />}
            {error && <Text style={s.error}>{error}</Text>}
          </>
        )}
      </View>
      <PinKeypad onDigit={(d) => void digit(d)} onDelete={() => setEntry((e) => e.slice(0, -1))} disabled={lockedForMs > 0 || verifying} />
      <View style={s.links}>
        {biometricKind && <Pressable onPress={() => void authenticateWithBiometrics('Unlock FaithScroll').then((ok) => ok && onUnlocked())} accessibilityRole="button"><Text style={s.link}>Use {biometricKind === 'face' ? 'Face ID' : biometricKind === 'fingerprint' ? 'fingerprint' : 'biometrics'}</Text></Pressable>}
        <Pressable onPress={() => setRecovering(true)} accessibilityRole="button"><Text style={s.link}>Forgot PIN?</Text></Pressable>
      </View>
    </View>
  );
}

function RecoveryPanel({ onBack, onUnlocked }: { onBack: () => void; onUnlocked: () => void }) {
  const [key, setKey] = useState('');
  const [pin1, setPin1] = useState('');
  const [pin2, setPin2] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (pin1.length !== 6 || pin1 !== pin2) { setError('Enter the same new six-digit PIN twice.'); return; }
    setBusy(true);
    try {
      const ok = await recoverWithKey(deviceSecretStore, key, pin1);
      if (!ok) { setError('That recovery key is not correct.'); return; }
      onUnlocked();
    } catch {
      setError("Couldn't reset your PIN. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={s.page}>
      <Pressable onPress={onBack} accessibilityRole="button" style={s.cancel}><Text style={s.link}>Back</Text></Pressable>
      <View style={s.center}>
        <Icon name="pin" size={32} color={colors.gold} />
        <Text style={s.h1}>Recover with your key</Text>
        <Text style={s.body}>FaithScroll cannot retrieve a forgotten PIN remotely — your recovery key is the only way back in. Your existing records are preserved; this only replaces your PIN.</Text>
        <TextInput value={key} onChangeText={setKey} autoCapitalize="characters" autoCorrect={false} placeholder="XXXX-XXXX-XXXX-XXXX" placeholderTextColor={colors.textFaint} style={s.input} accessibilityLabel="Recovery key" />
        <TextInput value={pin1} onChangeText={setPin1} keyboardType="number-pad" maxLength={6} secureTextEntry placeholder="New six-digit PIN" placeholderTextColor={colors.textFaint} style={s.input} accessibilityLabel="New PIN" />
        <TextInput value={pin2} onChangeText={setPin2} keyboardType="number-pad" maxLength={6} secureTextEntry placeholder="Confirm new PIN" placeholderTextColor={colors.textFaint} style={s.input} accessibilityLabel="Confirm new PIN" />
        {error && <Text style={s.error}>{error}</Text>}
        {busy && <ActivityIndicator color={colors.gold} />}
      </View>
      <Button label="Reset PIN" onPress={() => void submit()} disabled={!key.trim() || pin1.length !== 6 || busy} />
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: space.xl, paddingTop: space.xxl, paddingBottom: space.xl, justifyContent: 'space-between' },
  cancel: { alignSelf: 'flex-start' },
  center: { alignItems: 'center', gap: space.sm, marginTop: space.xl },
  brand: { fontFamily: serif, fontSize: type.title, color: colors.text, marginBottom: space.md },
  h1: { fontFamily: serif, fontSize: type.bodyLg, color: colors.text, textAlign: 'center' },
  body: { color: colors.textDim, fontSize: type.body, textAlign: 'center' },
  error: { color: colors.danger, fontSize: type.small },
  links: { flexDirection: 'row', justifyContent: 'center', gap: space.xl, marginTop: space.lg },
  link: { color: colors.gold, fontSize: type.body, fontWeight: '600' },
  input: { backgroundColor: colors.surface, borderRadius: radius.md, padding: space.md, color: colors.text, fontSize: type.body, width: '100%', textAlign: 'center' },
});
