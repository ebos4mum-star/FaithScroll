import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { serif, space, type } from '../theme';

/**
 * Matches the native launch screen exactly (same forest-green background, same centered artwork) so the
 * handoff from native splash to this JS screen during the brief prefs-load window (App.tsx `onboarding ===
 * 'checking'`) is seamless. This is the only place the brand name and slogan render during launch, since
 * expo-splash-screen's native config only supports a single centered image, not text.
 */
export function BrandSplash() {
  return (
    <View style={styles.root}>
      <Image source={require('../../assets/splash-icon.png')} style={styles.mark} resizeMode="contain" />
      <Text style={styles.wordmark}>FaithScroll</Text>
      <Text style={styles.slogan}>You'll never walk alone.</Text>
    </View>
  );
}

const FOREST_GREEN = '#2B3C33';
const GOLD = '#E0C690';

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: FOREST_GREEN, alignItems: 'center', justifyContent: 'center' },
  mark: { width: 160, height: 160 },
  wordmark: { marginTop: space.lg, color: GOLD, fontFamily: serif, fontSize: type.display, fontWeight: '600', letterSpacing: 0.3 },
  slogan: { marginTop: space.sm, color: GOLD, fontSize: type.body, opacity: 0.85, letterSpacing: 0.2 },
});
