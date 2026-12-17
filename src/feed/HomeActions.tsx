import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon, type IconName } from '../ui/Icon';
import { lazyStyles, serif, space, type } from '../theme';
import { Scrim } from './Scrim';

export const TOP_BAR_H = 44;

const TEXT_SHADOW = { textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 3 } as const;
const ICON_SHADOW = { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.5, shadowRadius: 3, elevation: 4 } as const;

/** Transparent floating Reels-style header over every page of Home: Discover (left), FaithScroll (center), Saved
 *  and Settings (right). No solid background \u2014 only the soft top scrim behind it, so the video reads as the
 *  page's background right up to the status bar, not a rectangle sitting under a bar. */
export function HomeActions({ onDiscover, onSaved, onSettings, mode, onToggleMode }: { onDiscover?: () => void; onSaved?: () => void; onSettings?: () => void; /** §10 Discover/Chronological Reel mode. Omit mode/onToggleMode to show the plain header (used where this doesn't apply, e.g. tests). */ mode?: 'discover' | 'chronological'; onToggleMode?: () => void }) {
  const btn = (icon: IconName, label: string, onPress?: () => void, on?: boolean) => onPress ? (
    <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={label} accessibilityState={on !== undefined ? { selected: on } : undefined} style={({ pressed }) => [st.btn, on && st.btnOn, pressed && { opacity: 0.6 }]}>
      <Icon name={icon} size={19} color="#FFFFFF" />
    </Pressable>
  ) : null;
  return (
    <View style={st.wrap} pointerEvents="box-none">
      <Scrim from="top" height={TOP_BAR_H + 28} />
      <View style={st.row} pointerEvents="box-none">
        <View style={st.side} pointerEvents="box-none">{btn('discover', 'Discover', onDiscover)}</View>
        <Text style={st.brand} accessibilityRole="header">FaithScroll</Text>
        <View style={st.side} pointerEvents="box-none">
          {onToggleMode && btn('route', mode === 'chronological' ? 'Chronological order: on' : 'Chronological order: off', onToggleMode, mode === 'chronological')}
          {btn('save', 'Saved', onSaved)}{btn('settings', 'Settings', onSettings)}
        </View>
      </View>
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  wrap: { position: 'absolute', top: 0, left: 0, right: 0, height: TOP_BAR_H + 28, zIndex: 6 },
  row: { position: 'absolute', top: 6, left: 10, right: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: TOP_BAR_H - 6 },
  side: { flexDirection: 'row', gap: space.lg, minWidth: 68 },
  brand: { color: '#FFFFFF', fontFamily: serif, fontSize: type.small, letterSpacing: 2.6, fontWeight: '700', textTransform: 'uppercase', ...TEXT_SHADOW },
  btn: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', ...ICON_SHADOW },
  btnOn: { backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 17 },
}));
