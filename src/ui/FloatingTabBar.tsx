import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Icon, type IconName } from './Icon';
import { colors, getScheme, radius, space, type } from '../theme';
import { useReducedMotion, useReduceTransparency } from './motion';

/**
 * FaithScroll's persistent primary navigation, reproduced from the owner-approved Nadiya floating glass tab
 * bar (`PrimaryTabBar.tsx` in the Nadiya-nav-redesign worktree, inspected read-only): a floating rounded
 * capsule, never a full-width strip. There is no outer wrapper or background around it -- everything outside
 * its own rounded bounds is untouched, so a playing video (or any other screen content) stays fully visible
 * and keeps scrolling/playing underneath it. Like Nadiya's bar, "glass" here is two stacked translucent
 * layers plus a soft top sheen (no native blur dependency, so no native rebuild is needed for this change);
 * Reduce Transparency raises both layers toward opaque without changing the capsule's shape, size or position.
 */

const ITEM_HEIGHT = 60;
const SIDE_MARGIN = space.lg;
const FLOAT_GAP = space.sm;
const SELECTION_MS = 220;

const FOREST = '#2B3C33';
const GOLD = '#E1C791';

function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

export interface FloatingTabBarItem { id: string; label: string; a11yLabel?: string; icon: IconName; badge?: boolean }

export function FloatingTabBar({ items, selected, onSelect }: { items: FloatingTabBarItem[]; selected: string; onSelect: (id: string) => void }) {
  const reduceMotion = useReducedMotion();
  const reduceTransparency = useReduceTransparency();
  const dark = getScheme() === 'dark';
  const styles = createStyles(dark, reduceTransparency);

  const [barWidth, setBarWidth] = useState(0);
  const selectedIndex = Math.max(0, items.findIndex((t) => t.id === selected));
  const highlightX = useRef(new Animated.Value(0)).current;
  const measuredOnce = useRef(false);
  const settledSelected = useRef(selected);

  useEffect(() => {
    if (barWidth <= 0) return;
    const itemWidth = barWidth / items.length;
    const target = selectedIndex * itemWidth;
    const firstMeasurement = !measuredOnce.current;
    const selectionChanged = settledSelected.current !== selected;
    measuredOnce.current = true;
    settledSelected.current = selected;
    if (reduceMotion || firstMeasurement || !selectionChanged) {
      highlightX.setValue(target);
      return undefined;
    }
    const anim = Animated.timing(highlightX, { toValue: target, duration: SELECTION_MS, easing: Easing.out(Easing.quad), useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, [barWidth, selected, selectedIndex, reduceMotion, highlightX, items.length]);

  return (
    <View
      accessibilityRole="tablist"
      onLayout={(e: LayoutChangeEvent) => setBarWidth(e.nativeEvent.layout.width)}
      style={[styles.bar, { bottom: FLOAT_GAP }]}
    >
      <View pointerEvents="none" style={styles.wash} />
      <View pointerEvents="none" style={styles.sheen} />
      {barWidth > 0 && (
        <Animated.View pointerEvents="none" style={[styles.highlight, { width: barWidth / items.length, transform: [{ translateX: highlightX }] }]} />
      )}
      {items.map((t) => {
        const on = t.id === selected;
        return (
          <TabItem key={t.id} label={t.label} a11yLabel={t.a11yLabel ?? t.label} icon={t.icon} isSelected={on} badge={t.badge} reduceMotion={reduceMotion} onPress={() => onSelect(t.id)} />
        );
      })}
    </View>
  );
}

function TabItem({ label, a11yLabel, icon, isSelected, badge, reduceMotion, onPress }: { label: string; a11yLabel: string; icon: IconName; isSelected: boolean; badge?: boolean; reduceMotion: boolean; onPress: () => void }) {
  const progress = useRef(new Animated.Value(isSelected ? 1 : 0)).current;
  const settled = useRef(isSelected);

  useEffect(() => {
    if (settled.current === isSelected) return undefined;
    settled.current = isSelected;
    if (reduceMotion) { progress.setValue(isSelected ? 1 : 0); return undefined; }
    const anim = Animated.timing(progress, { toValue: isSelected ? 1 : 0, duration: SELECTION_MS, easing: Easing.out(Easing.quad), useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, [isSelected, reduceMotion, progress]);

  const iconScale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] });
  const labelOpacity = progress.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1] });

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityLabel={a11yLabel}
      accessibilityState={{ selected: isSelected }}
      hitSlop={4}
      style={itemStyles.item}
    >
      {({ pressed }) => (
        <View style={[itemStyles.content, pressed && itemStyles.pressed]}>
          <Animated.View style={{ transform: [{ scale: iconScale }] }}>
            <Icon name={icon} size={22} color={isSelected ? GOLD : colors.textDim} strokeWidth={isSelected ? 2.2 : 1.75} />
            {badge && <View style={itemStyles.dot} />}
          </Animated.View>
          <Animated.Text style={[itemStyles.label, isSelected && itemStyles.labelOn, { opacity: labelOpacity }]} numberOfLines={1}>{label}</Animated.Text>
        </View>
      )}
    </Pressable>
  );
}

function createStyles(dark: boolean, reduceTransparency: boolean) {
  const glassAlpha = reduceTransparency ? 0.96 : dark ? 0.55 : 0.78;
  const washAlpha = reduceTransparency ? 0.08 : dark ? 0.32 : 0.14;
  const highlightAlpha = reduceTransparency ? 0.14 : 0.22;
  const borderAlpha = dark ? 0.5 : 0.35;
  return StyleSheet.create({
    bar: {
      position: 'absolute',
      left: SIDE_MARGIN,
      right: SIDE_MARGIN,
      flexDirection: 'row',
      alignItems: 'stretch',
      height: ITEM_HEIGHT,
      borderRadius: ITEM_HEIGHT / 2,
      overflow: 'hidden',
      backgroundColor: withAlpha(dark ? '#1A1915' : '#FBF7EF', glassAlpha),
      borderWidth: 1.25,
      borderColor: withAlpha(GOLD, borderAlpha),
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.16,
      shadowRadius: 10,
      elevation: 6,
    },
    wash: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: withAlpha(FOREST, washAlpha) },
    sheen: { position: 'absolute', left: 0, right: 0, top: 0, height: ITEM_HEIGHT * 0.4, backgroundColor: 'rgba(255,255,255,0.08)' },
    highlight: {
      position: 'absolute',
      top: space.xs,
      bottom: space.xs,
      marginLeft: space.xs,
      borderRadius: (ITEM_HEIGHT - space.xs * 2) / 2,
      backgroundColor: withAlpha(GOLD, highlightAlpha),
    },
  });
}

const itemStyles = StyleSheet.create({
  item: { flex: 1, height: ITEM_HEIGHT, minHeight: 44, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  content: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xs, paddingVertical: 2 },
  pressed: { opacity: 0.6, transform: [{ scale: 0.95 }] },
  dot: { position: 'absolute', top: -2, right: -5, width: 7, height: 7, borderRadius: 3.5, backgroundColor: GOLD },
  label: { color: colors.textDim, fontSize: type.caption, marginTop: 3, fontWeight: '600' },
  labelOn: { color: GOLD, fontWeight: '700' },
});

/** Exported so a host that must clear the capsule (e.g. a floating notice) can compute its own offset. */
export const FLOATING_TAB_BAR_CLEARANCE = FLOAT_GAP + ITEM_HEIGHT + space.sm;
