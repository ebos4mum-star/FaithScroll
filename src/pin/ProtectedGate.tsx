import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../theme';
import { GardenStoryScreen } from './GardenStoryScreen';
import { usePin } from './PinContext';

/**
 * Wraps one piece of genuinely private content (private prayers, personal reflections, Bible notes, Time
 * Capsule). No matter which screen or route renders it, the real content underneath never mounts while
 * locked — this is the single chokepoint the brief asks for ("cannot be accessed through alternative
 * navigation paths"), read at render time on every render, not only checked once at launch.
 *
 * Showing the storybook is driven by its own `showingUnlock` state, not read directly off `pin.locked` on
 * every render — and that distinction matters. `pin.unlock()` flips `pin.locked` to false the moment a
 * correct PIN is confirmed, well before GardenStoryScreen's own success/gate-opening celebration has
 * finished playing (that animation lives behind a ~1.1s `setTimeout` inside GardenStoryScreen, gated on its
 * `onDone` callback, not on `pin.locked`). A first version of this gate read `pin.locked` directly
 * (`if (pin.locked) return <GardenStoryScreen .../>`); found via live simulator testing of "unlock private
 * content": the moment the correct PIN was confirmed, this gate immediately swapped straight to the real
 * content on its very next render — unmounting GardenStoryScreen mid-flight and skipping its gate-opening
 * animation entirely, every time, for every PIN-gated screen in the app (the most common real path a user
 * takes, as opposed to the Settings-driven create/change/disable flows, which don't go through this gate at
 * all and play their animations untouched). `showingUnlock` fixes this: once a lock cycle starts, it stays
 * true — regardless of what `pin.locked` itself does in the meantime — until GardenStoryScreen's own
 * `onDone` says the animation has actually finished.
 */
export function ProtectedGate({ children }: { children: React.ReactNode }) {
  const pin = usePin();
  const [showingUnlock, setShowingUnlock] = useState(pin.locked);
  useEffect(() => { if (pin.locked) setShowingUnlock(true); }, [pin.locked]);
  if (!pin.ready) return <View style={StyleSheet.absoluteFill} />;
  if (!pin.hasPin) return <>{children}</>;
  if (showingUnlock) {
    return <GardenStoryScreen mode="unlock" onDone={() => setShowingUnlock(false)} />;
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
