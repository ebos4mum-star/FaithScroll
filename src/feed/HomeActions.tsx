import React from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon, type IconName } from '../ui/Icon';
import { lazyStyles, serif, space, type } from '../theme';
import { Scrim } from './Scrim';
import { useNavChrome } from '../nav/scrollNav';

export const TOP_BAR_H = 44;
const LABEL_AREA_H = 18;

const TEXT_SHADOW = { textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 3 } as const;
const ICON_SHADOW = { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.5, shadowRadius: 3, elevation: 4 } as const;

/** Transparent floating Reels-style header over every page of Home: Discover (left), FaithScroll (center), Saved
 *  and Settings (right). No solid background \u2014 only the soft top scrim behind it, so the video reads as the
 *  page's background right up to the status bar, not a rectangle sitting under a bar. Each icon carries a small,
 *  permanently visible caption naming what it does (Discover / Timeline / Saved / Settings), stacked directly
 *  underneath it, inside the same scrim \u2014 the wordmark, milky top scrim and black Reel viewport are unchanged. */
export function HomeActions({ onDiscover, onSaved, onSettings, mode, onToggleMode }: { onDiscover?: () => void; onSaved?: () => void; onSettings?: () => void; /** §10 Discover/Chronological Reel mode. Omit mode/onToggleMode to show the plain header (used where this doesn't apply, e.g. tests). */ mode?: 'discover' | 'chronological'; onToggleMode?: () => void }) {
  const btn = (icon: IconName, caption: string, accessibilityLabel: string, onPress?: () => void, on?: boolean) => onPress ? (
    <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityState={on !== undefined ? { selected: on } : undefined} style={({ pressed }) => [st.btnCol, pressed && { opacity: 0.6 }]}>
      <View style={[st.btn, on && st.btnOn]}>
        <Icon name={icon} size={19} color="#FFFFFF" />
      </View>
      <Text style={st.caption} numberOfLines={1}>{caption}</Text>
    </Pressable>
  ) : null;
  // Scroll-aware collapse (design requirement, "inspired by the X iOS app"): retracts upward and fades as the
  // Reel feed reports scrolling deeper, restores the moment it reports scrolling back the other way.
  const { value: navCollapseV, hidden: navHidden } = useNavChrome();
  const headerH = TOP_BAR_H + LABEL_AREA_H + 28;
  const collapseTranslateY = navCollapseV.interpolate({ inputRange: [0, 1], outputRange: [0, -headerH] });
  const collapseOpacity = navCollapseV.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  return (
    <Animated.View
      style={[st.wrap, { opacity: collapseOpacity, transform: [{ translateY: collapseTranslateY }] }]}
      pointerEvents={navHidden ? 'none' : 'box-none'}
      accessibilityElementsHidden={navHidden}
      importantForAccessibility={navHidden ? 'no-hide-descendants' : 'yes'}
    >
      <Scrim from="top" height={TOP_BAR_H + LABEL_AREA_H + 28} />
      <View style={st.row} pointerEvents="box-none">
        {/* Both sides reserve the same fixed width \u2014 wide enough for the right side's worst case (Discover,
            Timeline, Saved, Settings) \u2014 so the centred wordmark's midpoint never drifts off-screen-centre and
            never collides with Timeline, however many icons a given side actually renders. */}
        <View style={[st.side, st.sideLeft]} pointerEvents="box-none">{btn('discover', 'Discover', 'Discover', onDiscover)}</View>
        <Text style={st.brand} accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>FaithScroll</Text>
        <View style={[st.side, st.sideRight]} pointerEvents="box-none">
          {onToggleMode && btn('route', 'Timeline', mode === 'chronological' ? 'Chronological order: on' : 'Chronological order: off', onToggleMode, mode === 'chronological')}
          {btn('save', 'Saved', 'Saved', onSaved)}{btn('settings', 'Settings', 'Settings', onSettings)}
        </View>
      </View>
    </Animated.View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  wrap: { position: 'absolute', top: 0, left: 0, right: 0, height: TOP_BAR_H + LABEL_AREA_H + 28, zIndex: 6 },
  // A real (non-absolute) flex row: each side takes only the width its own icons need, and the wordmark gets
  // the exact space left over between them, centred within it \u2014 so Timeline (or any side's icon count)
  // can never sit on top of the wordmark, on any screen width, however many icons a side renders.
  row: { position: 'absolute', top: 6, left: 10, right: 10, flexDirection: 'row', alignItems: 'flex-start', height: TOP_BAR_H - 6 + LABEL_AREA_H },
  side: { flexDirection: 'row', gap: space.sm, top: 0 },
  sideLeft: {},
  sideRight: {},
  brand: { flex: 1, textAlign: 'center', color: '#FFFFFF', fontFamily: serif, fontSize: type.small, letterSpacing: 2.6, fontWeight: '700', textTransform: 'uppercase', marginTop: space.sm, ...TEXT_SHADOW },
  btnCol: { alignItems: 'center', width: 52 },
  btn: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', ...ICON_SHADOW },
  btnOn: { backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 17 },
  caption: { color: '#FFFFFF', fontSize: 9, fontWeight: '600', letterSpacing: 0.3, marginTop: 1, ...TEXT_SHADOW },
}));
