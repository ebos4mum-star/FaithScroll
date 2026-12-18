import React, { useEffect, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import { colors, serif } from '../theme';

/**
 * Hides FaithScroll's real content from the OS app-switcher snapshot the instant the app leaves the foreground —
 * distinct from useAppLock's re-lock-after-a-threshold behaviour, which only decides whether the unlock screen
 * reappears once the app is active again. Without this, a private note, reflection or prayer on screen the moment
 * the app is backgrounded would still be visible in that OS-level screenshot even though the app itself would ask
 * for the PIN again on return. Only rendered while PIN protection is on (see App.tsx) — with PIN protection off
 * there is nothing sensitive this screenshot could expose that the person hasn't already chosen to leave unlocked.
 */
export function PrivacyCover() {
  const [hidden, setHidden] = useState(AppState.currentState !== 'active');
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setHidden(s !== 'active'));
    return () => sub.remove();
  }, []);
  if (!hidden) return null;
  return (
    <View style={st.cover} pointerEvents="none">
      <Text style={st.word}>FAITHSCROLL</Text>
    </View>
  );
}

const st = StyleSheet.create({
  cover: { ...StyleSheet.absoluteFill, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', zIndex: 999 },
  word: { color: colors.text, fontFamily: serif, fontSize: 22, letterSpacing: 3, fontWeight: '700' },
});
