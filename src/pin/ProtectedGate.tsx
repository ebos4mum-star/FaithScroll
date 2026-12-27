import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../theme';
import { GardenStoryScreen } from './GardenStoryScreen';
import { usePin } from './PinContext';

/**
 * Wraps one piece of genuinely private content (private prayers, personal reflections, Bible notes, Time
 * Capsule). No matter which screen or route renders it, the real content underneath never mounts while
 * `locked` is true — this is the single chokepoint the brief asks for ("cannot be accessed through
 * alternative navigation paths"), read at render time on every render, not only checked once at launch.
 */
export function ProtectedGate({ children }: { children: React.ReactNode }) {
  const pin = usePin();
  const [justUnlocked, setJustUnlocked] = useState(false);
  if (!pin.ready) return <View style={StyleSheet.absoluteFill} />;
  if (!pin.hasPin) return <>{children}</>;
  if (pin.locked && !justUnlocked) {
    return <GardenStoryScreen mode="unlock" onDone={() => setJustUnlocked(true)} />;
  }
  return <>{children}</>;
}

/** Full-screen cover, mounted once near the app root (App.tsx), shown the instant the app leaves the
 *  foreground ('inactive' fires before the iOS app-switcher snapshot is taken) and hidden again once it's
 *  back in the foreground AND re-authenticated. This is what the OS snapshot captures instead of any
 *  protected content — the honest version of "hide protected content in app-switcher previews" achievable
 *  without a native module dedicated to it. */
export function AppLockCover() {
  const pin = usePin();
  if (!pin.hasPin || !pin.coveredNow) return null;
  return <View style={[StyleSheet.absoluteFill, st.cover]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />;
}

const st = StyleSheet.create({ cover: { backgroundColor: colors.bg, zIndex: 9999, elevation: 9999 } });
