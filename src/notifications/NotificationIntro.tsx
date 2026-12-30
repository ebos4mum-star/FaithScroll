import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../ui/Icon';
import { colors, lazyStyles, radius, serif, space, type } from '../theme';
import type { ReminderAdapter } from '../daily/reminders';

/**
 * Brief §7: a premium branded intro, shown once, asking before the native permission prompt does. It only ever
 * calls the adapter's own requestPermission \u2014 the one real, existing notification capability \u2014 so this never
 * claims or schedules anything that doesn't already exist. Permission is always the OS's own prompt, triggered
 * only by the explicit "Enable notifications" tap below, never on mount.
 */
export function NotificationIntro({ adapter, onDone }: { adapter: ReminderAdapter; onDone: (granted: boolean) => void }) {
  const [busy, setBusy] = useState(false);
  const enable = async () => {
    setBusy(true);
    const granted = await adapter.requestPermission().catch(() => false);
    setBusy(false);
    onDone(granted);
  };
  return (
    <View style={st.root}>
      <View style={st.ring}><Icon name="bell" size={28} color={colors.gold} strokeWidth={1.5} /></View>
      <Text style={st.headline} accessibilityRole="header">Stay encouraged.</Text>
      <Text style={st.body}>Make a little time for faith each day with gentle reminders for Scripture, prayer and your spiritual journey.</Text>
      <Pressable style={st.primary} onPress={() => void enable()} disabled={busy} accessibilityRole="button" accessibilityLabel="Enable notifications">
        <Text style={st.primaryT}>{busy ? 'Requesting\u2026' : 'Enable notifications'}</Text>
      </Pressable>
      <Pressable style={st.secondary} onPress={() => onDone(false)} accessibilityRole="button" accessibilityLabel="Not now">
        <Text style={st.secondaryT}>Not now</Text>
      </Pressable>
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  root: { alignItems: 'center', padding: space.xl, gap: space.sm, maxWidth: 420, alignSelf: 'center' },
  ring: { width: 64, height: 64, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.gold, alignItems: 'center', justifyContent: 'center', marginBottom: space.xs },
  headline: { fontFamily: serif, fontSize: type.display, color: colors.text, textAlign: 'center' },
  body: { fontSize: type.bodyLg, color: colors.textDim, textAlign: 'center', lineHeight: 22 },
  primary: { backgroundColor: colors.gold, borderRadius: radius.pill, paddingVertical: space.md, paddingHorizontal: space.xl, minWidth: 220, alignItems: 'center', marginTop: space.md },
  primaryT: { color: colors.onGold, fontWeight: '700', fontSize: type.bodyLg },
  secondary: { paddingVertical: space.sm, minHeight: 44, justifyContent: 'center' },
  secondaryT: { color: colors.textDim, fontSize: type.body, fontWeight: '600' },
}));
