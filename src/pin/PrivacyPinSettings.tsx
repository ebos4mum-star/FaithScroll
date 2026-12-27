import React, { useState } from 'react';
import { Alert, StyleSheet, Switch, Text, View } from 'react-native';
import { Button, Empty, Section } from '../ui/kit';
import { colors, lazyStyles, space, type } from '../theme';
import { usePin } from './PinContext';
import { GardenStoryScreen, type PinFlowMode } from './GardenStoryScreen';

/**
 * Settings → Privacy & PIN. Free for every user — never a subscription feature. Creating, changing or
 * disabling the PIN each runs the real storybook flow (GardenStoryScreen), not a preview.
 */
export function PrivacyPinScreen() {
  const pin = usePin();
  const [flow, setFlow] = useState<PinFlowMode | null>(null);

  if (!pin.ready) return <Empty text="Loading…" />;
  if (flow) return <GardenStoryScreen mode={flow} onDone={() => setFlow(null)} onBack={() => setFlow(null)} />;

  return (
    <View style={{ flex: 1, padding: space.lg }}>
      <Section title="Protect your private space">
        <Text style={st.body}>
          A PIN protects your private prayers, personal reflections, Bible notes and Spiritual Time Capsule on
          this device. It is completely free — privacy and security are never a subscription feature.
        </Text>
        <Text style={st.fine}>
          Your PIN is never stored as plain text and never leaves this device. It is kept, using a derived
          key, in the system's own secure storage (the iOS Keychain or Android Keystore) — the same place the
          device protects its most sensitive values. We do not have access to it, and cannot recover it for
          you; "Forgot PIN" lets you set a new one after your device itself confirms it's you, but it cannot
          show you the old one.
        </Text>
      </Section>
      {!pin.hasPin ? (
        <Button label="Create a PIN" onPress={() => setFlow('create')} />
      ) : (
        <>
          <Section title="Manage your PIN">
            <Button label="Change PIN" onPress={() => setFlow('change')} />
            <View style={{ height: space.sm }} />
            <Button label="Turn off PIN protection" kind="danger" onPress={() => setFlow('disable')} />
          </Section>
          {pin.biometricAvailable && (
            <Section title="Biometric unlock">
              <View style={st.row}>
                <View style={{ flex: 1 }}>
                  <Text style={st.rowT}>{pin.biometricKind === 'face' ? 'Use Face ID' : 'Use fingerprint'}</Text>
                  <Text style={st.fine}>A faster way in, always falling back to your PIN.</Text>
                </View>
                <Switch value={pin.biometricEnabled} onValueChange={(v) => void pin.setBiometricEnabled(v)} accessibilityLabel={pin.biometricKind === 'face' ? 'Use Face ID' : 'Use fingerprint'} />
              </View>
            </Section>
          )}
          <Section title="Locked out?">
            <Text style={st.fine}>
              "Forgot PIN" clears your old PIN after your device confirms it's you, and lets you set a new
              one. Your private records themselves are never deleted or touched by this.
            </Text>
            <View style={{ height: space.sm }} />
            <Button label="Forgot PIN?" kind="ghost" onPress={() => Alert.alert('Reset your PIN?', 'Your device will confirm it\u2019s you, then you can set a new PIN. Your prayers, reflections, notes and Time Capsule are never affected.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Continue', onPress: () => setFlow('reset') }])} />
          </Section>
        </>
      )}
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  body: { fontSize: type.bodyLg, color: colors.text, lineHeight: 21, marginBottom: space.sm },
  fine: { fontSize: type.caption, color: colors.textFaint, lineHeight: 17 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  rowT: { fontSize: type.body, color: colors.text, fontWeight: '600' },
}));
