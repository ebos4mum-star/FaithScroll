import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import type { Repository } from '../db/repository';
import { Alert } from '../ui/alert';
import { changePin, clearPin, tryUnlock } from '../security/pin';
import { deviceSecretStore, pinSupported } from '../security/secureStore';
import { availableBiometricKind, type BiometricKind } from '../security/biometrics';
import { type AutoLock, getAutoLock, isBiometricEnabled, isPinEnabled, setAutoLock, setBiometricEnabled, setPinEnabled } from '../security/settings';
import { PinSetupFlow } from '../security/PinSetup';
import { Button, Card, Page, Pill, ScreenTitle } from '../ui/kit';
import { Icon, type IconName } from '../ui/Icon';
import { Column } from '../feed/Publication';
import { colors, lazyStyles, radius, space, type } from '../theme';

const AUTO_LOCK_LABEL: Record<AutoLock, string> = { immediate: 'Immediately', '1m': 'After 1 minute', '5m': 'After 5 minutes', '15m': 'After 15 minutes' };

/** §9 Privacy and Security — a section inside the existing Settings menu, not a new tab. */
export function SecurityScreen({ repo, onLockNow, onSecurityChanged }: { repo: Repository; onLockNow: () => void; onSecurityChanged: () => void }) {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [autoLock, setAutoLockState] = useState<AutoLock>('immediate');
  const [biometricOn, setBiometricOn] = useState(false);
  const [biometricKind, setBiometricKind] = useState<BiometricKind>(null);
  const [setup, setSetup] = useState(false);
  const [disabling, setDisabling] = useState(false);
  const [changing, setChanging] = useState(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  // The confirm form appends below the fold (after Change PIN / biometrics / auto-lock / Lock Now / Disable
  // cards); without this, a tap meant for it could land on the tab bar underneath the still-unscrolled page.
  useEffect(() => { if (disabling) scrollRef.current?.scrollToEnd({ animated: true }); }, [disabling]);

  const load = useCallback(() => {
    Promise.all([isPinEnabled(repo), getAutoLock(repo), isBiometricEnabled(repo), availableBiometricKind()]).then(([e, al, b, kind]) => {
      setEnabled(e); setAutoLockState(al); setBiometricOn(b); setBiometricKind(kind);
    });
  }, [repo]);
  useEffect(() => { load(); }, [load]);

  if (!pinSupported()) {
    return (
      <Page><Column>
        <ScreenTitle title="Privacy & Security" />
        <Card><Text style={s.body}>PIN protection needs secure device storage that is not available on this platform (web). Your personal records stay on this device either way; they are simply not behind a PIN here.</Text></Card>
      </Column></Page>
    );
  }
  if (enabled === null) return null;

  // Enabling or disabling the PIN here must take effect immediately in the running app, not only after a relaunch:
  // onSecurityChanged tells the top-level lock-state machine (App.tsx's useAppLock) to re-check isPinEnabled() right
  // now, so Lock Now and backgrounding-based auto-lock actually work for the rest of this session.
  if (setup) return <PinSetupFlow repo={repo} onCancel={() => setSetup(false)} onDone={() => { setSetup(false); load(); onSecurityChanged(); }} />;
  if (changing) return <Page><Column><ScreenTitle title="Change PIN" /><ChangePinFlow onCancel={() => setChanging(false)} onDone={() => { setChanging(false); load(); }} /></Column></Page>;

  return (
    <Page ref={scrollRef}><Column>
      <ScreenTitle title="Privacy & Security" subtitle="Protect your private spiritual space" />
      <Card>
        <Row icon="shield" title="PIN Protection" value={enabled ? 'On' : 'Off'} />
        <Text style={s.body}>{enabled ? 'Your private prayers, reflections and Scripture notes are protected.' : 'Optional. Not required to use FaithScroll or purchase Plus.'}</Text>
        {!enabled && <Button label="Enable PIN Protection" onPress={() => setSetup(true)} />}
      </Card>

      {enabled && (
        <>
          <Card>
            <Text style={s.label}>Change PIN</Text>
            <Button label="Change PIN" kind="ghost" onPress={() => setChanging(true)} />
          </Card>

          {biometricKind && (
            <Card>
              <Row icon="shield" title={biometricKind === 'face' ? 'Face ID' : biometricKind === 'fingerprint' ? 'Fingerprint' : 'Biometric authentication'} value="" right={
                <Switch value={biometricOn} onValueChange={(v) => { setBiometricOn(v); void setBiometricEnabled(repo, v); }} />
              } />
            </Card>
          )}

          <Card>
            <Text style={s.label}>Automatic locking</Text>
            <View style={s.row}>
              {(Object.keys(AUTO_LOCK_LABEL) as AutoLock[]).map((v) => (
                <Pill key={v} label={AUTO_LOCK_LABEL[v]} on={autoLock === v} onPress={() => { setAutoLockState(v); void setAutoLock(repo, v); }} />
              ))}
            </View>
          </Card>

          <Card>
            <Button label="Lock Now" kind="ghost" onPress={onLockNow} />
          </Card>

          <Card>
            <Button label="Disable PIN Protection" kind="danger" onPress={() => setDisabling(true)} />
          </Card>

          {disabling && <DisableConfirm onCancel={() => setDisabling(false)} onDisabled={() => { setDisabling(false); load(); onSecurityChanged(); }} repo={repo} />}
        </>
      )}
    </Column></Page>
  );
}

function Row({ icon, title, value, right }: { icon: IconName; title: string; value: string; right?: React.ReactNode }) {
  return (
    <View style={s.row}>
      <Icon name={icon} size={18} color={colors.gold} />
      <Text style={s.rowT}>{title}</Text>
      {right ?? (value ? <Text style={s.rowV}>{value}</Text> : null)}
    </View>
  );
}

function DisableConfirm({ repo, onCancel, onDisabled }: { repo: Repository; onCancel: () => void; onDisabled: () => void }) {
  const [entry, setEntry] = useState('');
  const [busy, setBusy] = useState(false);
  const confirm = async () => {
    setBusy(true);
    try {
      const r = await tryUnlock(deviceSecretStore, entry);
      if (!r.ok) { Alert.alert('Incorrect PIN', 'Enter your current PIN to disable protection.'); return; }
      await clearPin(deviceSecretStore);
      await setPinEnabled(repo, false);
      onDisabled();
    } catch {
      Alert.alert("Couldn't check your PIN", 'Please try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card>
      <Text style={s.label}>Enter your PIN to disable protection</Text>
      <PinEntryField value={entry} onChange={setEntry} />
      {busy && <ActivityIndicator color={colors.gold} />}
      <View style={s.row}>
        <Button label="Cancel" kind="ghost" onPress={onCancel} disabled={busy} />
        <Button label="Disable" kind="danger" onPress={() => void confirm()} disabled={entry.length !== 6 || busy} />
      </View>
    </Card>
  );
}

function ChangePinFlow({ onCancel, onDone }: { onCancel: () => void; onDone: () => void }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirmNext, setConfirmNext] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (next.length !== 6 || next !== confirmNext) { setError("New PINs don't match."); return; }
    setBusy(true);
    try {
      const ok = await changePin(deviceSecretStore, current, next);
      if (!ok) { setError('Incorrect current PIN.'); return; }
      onDone();
    } catch {
      setError("Couldn't change your PIN. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card>
      <Text style={s.label}>Current PIN</Text>
      <PinEntryField value={current} onChange={setCurrent} />
      <Text style={s.label}>New PIN</Text>
      <PinEntryField value={next} onChange={setNext} />
      <Text style={s.label}>Confirm new PIN</Text>
      <PinEntryField value={confirmNext} onChange={setConfirmNext} />
      {error && <Text style={s.error}>{error}</Text>}
      {busy && <ActivityIndicator color={colors.gold} />}
      <View style={s.row}>
        <Button label="Cancel" kind="ghost" onPress={onCancel} disabled={busy} />
        <Button label="Save" onPress={() => void submit()} disabled={current.length !== 6 || next.length !== 6 || busy} />
      </View>
    </Card>
  );
}

function PinEntryField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <TextInput value={value} onChangeText={(v) => onChange(v.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" secureTextEntry maxLength={6} style={s.input} accessibilityLabel="PIN" />;
}

const s = lazyStyles(() => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  rowT: { color: colors.text, fontSize: type.body, flex: 1 },
  rowV: { color: colors.textDim, fontSize: type.body },
  label: { color: colors.text, fontSize: type.small, fontWeight: '700', marginBottom: space.xs },
  body: { color: colors.textDim, fontSize: type.body },
  error: { color: colors.danger, fontSize: type.small },
  input: { backgroundColor: colors.surfaceHi, color: colors.text, fontSize: type.body, padding: space.sm, borderRadius: radius.sm, marginBottom: space.sm, textAlign: 'center' },
}));
