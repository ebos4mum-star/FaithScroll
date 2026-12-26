import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../ui/Icon';
import { colors, lazyStyles, radius, serif, space, type } from '../theme';

/**
 * Brief §6: visual design previews only, for the PIN experience \u2014 NOT wired to any real PIN storage,
 * verification or session lock. No keys here are persisted or checked against anything; tapping the keypad
 * only drives this screen's own local, throwaway state so it can be screenshotted and reviewed looking real.
 * The previous custom PIN implementation was removed; this does not restore it. See docs/PIN_SECURITY_PROPOSAL.md
 * for the separate, not-yet-approved proposal covering actual secure storage, verification, attempt limiting,
 * relocking, biometrics and recovery \u2014 none of which exists yet, and none of which this file implements.
 */
export type PINVariant =
  | 'create' | 'confirm' | 'unlock' | 'incorrect' | 'mismatch'
  | 'attemptLimit' | 'recovery' | 'reset' | 'change' | 'disable';

const COPY: Record<PINVariant, { headline: string; body?: string }> = {
  create: { headline: 'Your faith. Your private space.', body: 'Protect your prayers, Bible notes, highlights and personal reflections with an optional PIN.' },
  confirm: { headline: 'Confirm your PIN.', body: 'Re-enter your six-digit PIN to confirm.' },
  unlock: { headline: 'Welcome back.', body: 'Enter your PIN to continue your journey.' },
  incorrect: { headline: 'Welcome back.', body: "That PIN didn't match. Try again." },
  mismatch: { headline: 'Confirm your PIN.', body: "Those PINs didn't match. Enter your new PIN again." },
  attemptLimit: { headline: 'Too many attempts.', body: 'Try again in a moment, or use account recovery.' },
  recovery: { headline: 'Recover access.', body: 'Verify it\u2019s you to reset your PIN. This never exposes your personal records to anyone else.' },
  reset: { headline: 'Create a new PIN.', body: 'Choose a new six-digit PIN for your private space.' },
  change: { headline: 'Change your PIN.', body: 'Enter a new six-digit PIN to replace your current one.' },
  disable: { headline: 'Turn off PIN protection?', body: 'Your private space will no longer require a PIN to open.' },
};

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '\u232b'];

/** Visual-only PIN screen preview. `variant` picks which of the brief's PIN states to show. */
export function PINPreview({ variant, onBack, onSkip }: { variant: PINVariant; onBack?: () => void; onSkip?: () => void }) {
  const [digits, setDigits] = useState(0);
  const copy = COPY[variant];
  const isDisable = variant === 'disable';
  const showKeypad = !isDisable && variant !== 'attemptLimit' && variant !== 'recovery';
  const press = (k: string) => {
    if (k === '\u232b') return setDigits((d) => Math.max(0, d - 1));
    if (k === '') return;
    setDigits((d) => Math.min(6, d + 1));
  };
  return (
    <View style={st.root}>
      <View style={st.topRow}>
        {onBack ? <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back" hitSlop={10}><Icon name="back" size={22} color={colors.text} /></Pressable> : <View style={{ width: 22 }} />}
        {onSkip && variant === 'create' ? <Pressable onPress={onSkip} accessibilityRole="button" accessibilityLabel="Skip for now"><Text style={st.skip}>Skip for now</Text></Pressable> : <View style={{ width: 90 }} />}
      </View>
      <View style={st.ring}><Icon name={isDisable ? 'help' : 'shield'} size={28} color={colors.gold} strokeWidth={1.5} /></View>
      <Text style={st.headline} accessibilityRole="header">{copy.headline}</Text>
      {copy.body && <Text style={st.body}>{copy.body}</Text>}
      {variant === 'mismatch' || variant === 'incorrect' ? <Text style={st.error} accessibilityRole="alert">{variant === 'incorrect' ? "That PIN didn't match." : "Those PINs didn't match."}</Text> : null}
      {!isDisable && variant !== 'attemptLimit' && variant !== 'recovery' && (
        <View style={st.dots}>{Array.from({ length: 6 }).map((_, i) => <View key={i} style={[st.dot, i < digits && st.dotOn, (variant === 'incorrect' || variant === 'mismatch') && st.dotErr]} />)}</View>
      )}
      {showKeypad && (
        <View style={st.pad}>
          {KEYS.map((k, i) => k ? (
            <Pressable key={i} style={st.key} onPress={() => press(k)} accessibilityRole="button" accessibilityLabel={k === '\u232b' ? 'Delete' : `Digit ${k}`}>
              <Text style={st.keyT}>{k}</Text>
            </Pressable>
          ) : <View key={i} style={st.key} />)}
        </View>
      )}
      {variant === 'unlock' && <Pressable accessibilityRole="button" accessibilityLabel="Forgot PIN?"><Text style={st.link}>Forgot PIN?</Text></Pressable>}
      {variant === 'attemptLimit' && <Text style={st.link}>Use account recovery</Text>}
      {variant === 'recovery' && <Pressable style={st.primary} accessibilityRole="button" accessibilityLabel="Continue"><Text style={st.primaryT}>Continue</Text></Pressable>}
      {isDisable && (
        <View style={{ flexDirection: 'row', gap: space.md, marginTop: space.lg }}>
          <Pressable style={st.primary} accessibilityRole="button" accessibilityLabel="Turn off"><Text style={st.primaryT}>Turn off</Text></Pressable>
          <Pressable style={st.secondary} accessibilityRole="button" accessibilityLabel="Cancel"><Text style={st.secondaryT}>Cancel</Text></Pressable>
        </View>
      )}
      <Text style={st.tagline}>Your spiritual journey is personal.</Text>
    </View>
  );
}

const FOREST = '#2B3C33';
const GOLD = '#E1C791';
const IVORY = '#FBF7EF';

const st = lazyStyles(() => StyleSheet.create({
  root: { flex: 1, backgroundColor: FOREST, alignItems: 'center', padding: space.xl, paddingTop: space.xxl },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  ring: { width: 56, height: 56, borderRadius: radius.pill, borderWidth: 1, borderColor: GOLD, alignItems: 'center', justifyContent: 'center', marginTop: space.xl },
  headline: { fontFamily: serif, fontSize: type.display, color: IVORY, textAlign: 'center', marginTop: space.lg },
  body: { fontSize: type.bodyLg, color: IVORY, opacity: 0.8, textAlign: 'center', marginTop: space.sm, lineHeight: 21, maxWidth: 320 },
  error: { fontSize: type.body, color: '#E8A68C', textAlign: 'center', marginTop: space.sm, fontWeight: '700' },
  dots: { flexDirection: 'row', gap: space.md, marginTop: space.xl },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: GOLD },
  dotOn: { backgroundColor: GOLD },
  dotErr: { borderColor: '#E8A68C' },
  pad: { flexDirection: 'row', flexWrap: 'wrap', width: 264, justifyContent: 'center', marginTop: space.xxl, gap: space.md },
  key: { width: 72, height: 72, borderRadius: radius.pill, backgroundColor: 'rgba(251,247,239,0.08)', alignItems: 'center', justifyContent: 'center' },
  keyT: { color: IVORY, fontSize: type.display, fontWeight: '600' },
  link: { color: GOLD, fontSize: type.body, fontWeight: '700', marginTop: space.xl },
  primary: { backgroundColor: GOLD, borderRadius: radius.pill, paddingVertical: space.md, paddingHorizontal: space.xl, marginTop: space.xl },
  primaryT: { color: '#1A1408', fontWeight: '700', fontSize: type.bodyLg },
  secondary: { borderWidth: 1, borderColor: GOLD, borderRadius: radius.pill, paddingVertical: space.md, paddingHorizontal: space.xl, marginTop: space.xl },
  secondaryT: { color: GOLD, fontWeight: '700', fontSize: type.bodyLg },
  skip: { color: IVORY, opacity: 0.8, fontSize: type.body, fontWeight: '600' },
  tagline: { position: 'absolute', bottom: space.xl, color: GOLD, fontSize: type.caption, opacity: 0.8 },
}));
