import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, type IconName } from '../ui/Icon';
import { lazyStyles, space } from '../theme';

/** Three small, quiet shortcuts floating over the video: Discover (left), Saved and Settings (right). */
export function HomeActions({ onDiscover, onSaved, onSettings }: { onDiscover?: () => void; onSaved?: () => void; onSettings?: () => void }) {
  const btn = (icon: IconName, label: string, onPress?: () => void) => onPress ? (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [st.btn, pressed && { opacity: 0.7 }]}>
      <Icon name={icon} size={16} color="#F1EAD9" />
    </Pressable>
  ) : null;
  return (
    <View style={st.row} pointerEvents="box-none">
      <View style={st.side} pointerEvents="box-none">{btn('discover', 'Discover', onDiscover)}</View>
      <View style={st.side} pointerEvents="box-none">{btn('save', 'Saved', onSaved)}{btn('settings', 'Settings', onSettings)}</View>
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  row: { position: 'absolute', top: 6, left: 10, right: 10, zIndex: 6, flexDirection: 'row', justifyContent: 'space-between' },
  side: { flexDirection: 'row', gap: space.sm },
  btn: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(14,12,9,0.5)' },
}));
