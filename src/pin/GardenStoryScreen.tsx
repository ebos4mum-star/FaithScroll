import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, getScheme, lazyStyles, radius, serif, space, type } from '../theme';
import { FadeIn } from '../ui/motion';
import { useReducedMotion } from '../ui/motion';
import { Keypad, PinDots } from './Keypad';
import { GardenScene, type GardenPhase } from './garden/Scene';
import { gardenPalette } from './garden/palette';
import { stageProgress } from './garden/stages';
import { usePin } from './PinContext';
import { PIN_LENGTH } from './security';

export type PinFlowMode = 'create' | 'unlock' | 'change' | 'disable' | 'reset';

const COPY: Record<string, { headline: string; body?: string }> = {
  createEnter: { headline: 'Some moments are just between you and God.', body: "Let's create a little key for your private space." },
  createConfirm: { headline: 'One more time, and this little space is yours.' },
  createSuccess: { headline: 'Your little sanctuary is ready.' },
  unlockEnter: { headline: 'Welcome back.', body: 'Enter your PIN to continue your journey.' },
  changeOld: { headline: 'Enter your current PIN.' },
  changeNew: { headline: 'Choose a new PIN.' },
  changeConfirm: { headline: 'One more time to confirm.' },
  disable: { headline: 'Enter your PIN to turn off protection.' },
  resetNew: { headline: 'Create a new PIN.', body: 'Your old PIN is cleared; your private records are not touched.' },
  resetConfirm: { headline: 'One more time to confirm.' },
};

function secondsLeft(ms: number) { return Math.max(1, Math.ceil(ms / 1000)); }

/**
 * My Secret Garden: the real (not preview) animated storybook PIN flow, wired to PinContext. One component
 * handles every mode the brief asks for (`create`, `unlock`, `change`, `disable`, `reset`) so the chapters,
 * keypad and garden scene are built once. `onDone` fires once the mode's goal is actually achieved
 * (PIN created/changed/disabled, or a correct unlock) — never before, and never past a failed attempt.
 */
export function GardenStoryScreen({ mode, onDone, onBack, onForgot }: { mode: PinFlowMode; onDone: () => void; onBack?: () => void; onForgot?: () => void }) {
  const pin = usePin();
  const reduced = useReducedMotion();
  const palette = gardenPalette(getScheme());
  const [step, setStep] = useState<'old' | 'enter' | 'confirm'>(mode === 'change' ? 'old' : mode === 'disable' ? 'old' : mode === 'reset' ? 'enter' : 'enter');
  const [digits, setDigits] = useState('');
  const [oldPin, setOldPin] = useState<string | null>(null);
  const [firstPin, setFirstPin] = useState<string | null>(null);
  const [phase, setPhase] = useState<GardenPhase>('intro');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sceneH] = useState(220);
  const [sceneW, setSceneW] = useState(0);
  const lockoutTick = useRef<ReturnType<typeof setInterval> | null>(null);
  const [lockoutSecs, setLockoutSecs] = useState(0);
  const dotsShake = useRef(new Animated.Value(0)).current;

  useEffect(() => () => { if (lockoutTick.current) clearInterval(lockoutTick.current); }, []);

  useEffect(() => {
    if (phase !== 'incorrect' || reduced) return;
    dotsShake.setValue(0);
    Animated.sequence([
      Animated.timing(dotsShake, { toValue: 1, duration: 55, useNativeDriver: true }),
      Animated.timing(dotsShake, { toValue: -1, duration: 55, useNativeDriver: true }),
      Animated.timing(dotsShake, { toValue: 1, duration: 55, useNativeDriver: true }),
      Animated.timing(dotsShake, { toValue: 0, duration: 55, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();
  }, [phase, reduced, dotsShake]);

  const startLockoutCountdown = useCallback((ms: number) => {
    setLockoutSecs(secondsLeft(ms));
    if (lockoutTick.current) clearInterval(lockoutTick.current);
    lockoutTick.current = setInterval(() => {
      setLockoutSecs((s) => { if (s <= 1) { if (lockoutTick.current) clearInterval(lockoutTick.current); return 0; } return s - 1; });
    }, 1000);
  }, []);

  const copyKey = mode === 'create' ? (step === 'enter' ? 'createEnter' : 'createConfirm')
    : mode === 'unlock' ? 'unlockEnter'
    : mode === 'disable' ? 'disable'
    : mode === 'reset' ? (step === 'enter' ? 'resetNew' : 'resetConfirm')
    : (step === 'old' ? 'changeOld' : step === 'enter' ? 'changeNew' : 'changeConfirm');
  const copy = phase === 'success' ? COPY.createSuccess : COPY[copyKey];

  const reset = useCallback(() => { setDigits(''); }, []);

  const finish = useCallback((ok: boolean, msg?: string) => {
    setBusy(false);
    if (ok) { setPhase('success'); setTimeout(onDone, reduced ? 250 : 1100); }
    else { setPhase('incorrect'); setError(msg ?? "That PIN didn't match."); reset(); setTimeout(() => setPhase('progress'), reduced ? 10 : 650); }
  }, [onDone, reduced, reset]);

  const onComplete = useCallback(async (value: string) => {
    setBusy(true); setError(null);
    if (mode === 'unlock') {
      const r = await pin.unlock(value);
      if (r.ok) return finish(true);
      if (r.lockout.locked) { startLockoutCountdown(r.lockout.remainingMs); setError('Too many attempts.'); setBusy(false); setPhase('incorrect'); reset(); setTimeout(() => setPhase('progress'), reduced ? 10 : 650); return; }
      return finish(false, "That PIN didn't match.");
    }
    if (mode === 'disable') {
      const ok = await pin.disablePin(value);
      if (ok) return finish(true);
      if (pin.lockout.locked) { startLockoutCountdown(pin.lockout.remainingMs); setError('Too many attempts.'); setBusy(false); setPhase('incorrect'); reset(); setTimeout(() => setPhase('progress'), reduced ? 10 : 650); return; }
      return finish(false, "That PIN didn't match.");
    }
    if (mode === 'change' && step === 'old') {
      const r = await pin.verifyPin(value);
      setBusy(false);
      if (r.ok) { setOldPin(value); setStep('enter'); reset(); return; }
      if (r.lockout.locked) { startLockoutCountdown(r.lockout.remainingMs); setError('Too many attempts.'); reset(); return; }
      setError("That PIN didn't match."); reset();
      return;
    }
    if (step === 'enter') {
      setBusy(false);
      setFirstPin(value);
      setStep('confirm');
      reset();
      return;
    }
    // step === 'confirm': value is the confirmation, firstPin is what it must match
    if (value !== firstPin) {
      setBusy(false);
      setError("Those PINs didn't match. Enter your new PIN again.");
      setFirstPin(null);
      setStep(mode === 'reset' ? 'enter' : 'enter');
      reset();
      return;
    }
    if (mode === 'create') { await pin.createPin(value); return finish(true); }
    if (mode === 'reset') { const ok = await pin.resetPinAfterDeviceAuth(value); return finish(ok, ok ? undefined : "We couldn't verify it's you. Try again."); }
    if (mode === 'change' && oldPin) { const ok = await pin.changePin(oldPin, value); return finish(ok, ok ? undefined : "That didn't work. Try again."); }
    setBusy(false);
  }, [mode, step, pin, finish, reset, firstPin, oldPin, reduced, startLockoutCountdown]);

  const onDigit = useCallback((d: string) => {
    if (busy || lockoutSecs > 0) return;
    setDigits((cur) => {
      if (cur.length >= PIN_LENGTH) return cur;
      const next = cur + d;
      if (next.length === PIN_LENGTH) setTimeout(() => void onComplete(next), 120);
      return next;
    });
  }, [busy, lockoutSecs, onComplete]);
  const onDelete = useCallback(() => { if (!busy) setDigits((cur) => cur.slice(0, -1)); }, [busy]);

  const progress = stageProgress(digits.length, PIN_LENGTH);
  const scenePhase: GardenPhase = phase === 'success' ? 'success' : phase === 'incorrect' ? 'incorrect' : 'progress';

  return (
    <View style={st.root}>
      <View style={st.topRow}>
        {onBack ? <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back"><Text style={st.back}>Back</Text></Pressable> : <View style={{ width: 44 }} />}
        <View />
      </View>
      <View style={st.sceneWrap} onLayout={(e) => setSceneW(e.nativeEvent.layout.width)}>
        {sceneW > 0 && <GardenScene palette={palette} reduced={reduced} progress={progress} phase={scenePhase} stoneCount={PIN_LENGTH} width={sceneW} height={sceneH} />}
      </View>
      <FadeIn k={copyKey + phase}>
        <Text style={st.headline} accessibilityRole="header">{copy.headline}</Text>
        {copy.body && <Text style={st.body}>{copy.body}</Text>}
      </FadeIn>
      {error && lockoutSecs === 0 && <Text style={st.error} accessibilityRole="alert">{error}</Text>}
      {lockoutSecs > 0 && <Text style={st.error} accessibilityRole="alert">Too many attempts. Try again in {lockoutSecs}s{onForgot ? ', or use account recovery.' : '.'}</Text>}
      <Animated.View style={{ transform: [{ translateX: dotsShake.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] }) }] }}>
        <PinDots length={PIN_LENGTH} filled={digits.length} error={phase === 'incorrect'} />
      </Animated.View>
      <View style={st.padWrap}>
        <Keypad onDigit={onDigit} onDelete={onDelete} />
      </View>
      {mode === 'unlock' && pin.biometricEnabled && pin.biometricAvailable && lockoutSecs === 0 && (
        <Pressable onPress={() => void pin.unlockWithBiometric().then((ok) => { if (ok) finish(true); })} accessibilityRole="button" accessibilityLabel={pin.biometricKind === 'face' ? 'Use Face ID' : 'Use fingerprint'}>
          <Text style={st.link}>{pin.biometricKind === 'face' ? 'Use Face ID instead' : 'Use fingerprint instead'}</Text>
        </Pressable>
      )}
      {mode === 'unlock' && onForgot && <Pressable onPress={onForgot} accessibilityRole="button" accessibilityLabel="Forgot PIN?"><Text style={st.link}>Forgot PIN?</Text></Pressable>}
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', padding: space.xl, paddingTop: space.xxl },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  back: { color: colors.text, fontSize: type.body, fontWeight: '600' },
  sceneWrap: { width: '100%', height: 220, borderRadius: radius.lg, overflow: 'hidden', marginBottom: space.lg },
  headline: { fontFamily: serif, fontSize: type.title, color: colors.text, textAlign: 'center', marginTop: space.sm },
  body: { fontSize: type.bodyLg, color: colors.textDim, textAlign: 'center', marginTop: space.sm, lineHeight: 21, maxWidth: 320 },
  error: { fontSize: type.body, color: colors.danger, textAlign: 'center', marginTop: space.sm, fontWeight: '700' },
  padWrap: { marginTop: space.xl },
  link: { color: colors.gold, fontSize: type.body, fontWeight: '700', marginTop: space.lg },
}));
