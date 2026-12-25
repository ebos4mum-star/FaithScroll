import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from './Icon';
import { colors, getScheme, space, type } from '../theme';
import { useReducedMotion, useReduceTransparency } from './motion';
import { useNavChrome } from '../nav/scrollNav';

/**
 * FaithScroll's persistent primary navigation, reproduced from the owner-approved Nadiya floating glass tab
 * bar (`PrimaryTabBar.tsx` in the Nadiya-nav-redesign worktree, inspected read-only): a floating rounded
 * capsule, never a full-width strip. There is no outer wrapper or background around it -- everything outside
 * its own rounded bounds is untouched, so a playing video (or any other screen content) stays fully visible
 * and keeps scrolling/playing underneath it. Like Nadiya's bar, "glass" here is two stacked translucent
 * layers plus a soft top sheen (no native blur dependency, so no native rebuild is needed for this change);
 * Reduce Transparency raises both layers toward opaque without changing the capsule's shape, size or position.
 *
 * READABILITY FIX: every colour used here is resolved fresh on each render (never cached in a module-level
 * `StyleSheet.create`, which would freeze in whichever scheme was active when the module first loaded) --
 * `App.tsx` remounts its whole shell on a scheme change, so a frozen style sheet here was the actual cause of
 * icons/titles reading as "faint" after switching modes: they were still the OTHER scheme's muted tone.
 * Titles and icons are always fully opaque; only colour, weight and scale carry the selected/inactive
 * distinction. Selected uses `colors.gold`, the app's existing contrast-checked accent (a darker, richer
 * gold in light mode, a lighter soft gold in dark mode -- see theme.ts) rather than one fixed brand hex, so
 * it is legible against this capsule's glass in both schemes exactly the way it already is everywhere else in
 * the app. Inactive uses `colors.text` (not the dimmer `colors.textDim`, which was tuned for a flat opaque
 * surface, not this translucent, content-varying one) for strong, always-legible contrast.
 */

const ITEM_HEIGHT = 60;
const SIDE_MARGIN = space.lg;
const SELECTION_MS = 220;
/** The capsule's own bottom edge, relative to the safe-area inset: slightly negative, so it settles a little
 * further down (closer to the physical edge) than a plain positive gap would put it, the same relationship
 * Nadiya's own floating bar uses. `MIN_FLOAT_GAP` is the floor for a device with little or no bottom inset
 * (e.g. a Home-button iPhone), so the capsule never gets pushed to, or past, the physical screen edge. */
const FLOAT_GAP = -6;
const MIN_FLOAT_GAP = space.sm;

const FOREST = '#2B3C33';
const GOLD = '#E1C791';

function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

export interface FloatingTabBarItem { id: string; label: string; a11yLabel?: string; icon: IconName; badge?: boolean }

export function FloatingTabBar({ items, selected, onSelect }: { items: FloatingTabBarItem[]; selected: string; onSelect: (id: string) => void }) {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const reduceTransparency = useReduceTransparency();
  const dark = getScheme() === 'dark';
  // Scroll-aware collapse (design requirement, "inspired by the X iOS app"): retracts downward and fades as a
  // screen's own content reports scrolling away, restores the moment that content reports scrolling back.
  const { value: navCollapse, hidden: navHidden } = useNavChrome();
  const floatBottom = Math.max(MIN_FLOAT_GAP, insets.bottom + FLOAT_GAP);
  const collapseTranslateY = navCollapse.interpolate({ inputRange: [0, 1], outputRange: [0, ITEM_HEIGHT + floatBottom + space.lg] });
  const collapseOpacity = navCollapse.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });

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

  // Reduce Transparency raises the glass toward opaque without changing the capsule's shape, size or
  // position. Otherwise the glass stays genuinely translucent: the fix here is contrast of the CONTENT on
  // top of it, never making the capsule itself more solid than before.
  const glassAlpha = reduceTransparency ? 0.96 : dark ? 0.55 : 0.78;
  const washAlpha = reduceTransparency ? 0.08 : dark ? 0.32 : 0.14;
  // The selected-tab highlight is a neutral forest tint, not another gold -- a gold pill under gold text/icon
  // would wash the selected title out exactly the way the approved screenshot flagged. Kept low enough that
  // it reads as a soft indicator, never competing with the (fully opaque) selected label sitting on it.
  const highlightAlpha = reduceTransparency ? 0.1 : dark ? 0.35 : 0.16;
  const borderAlpha = dark ? 0.5 : 0.35;

  const styles = StyleSheet.create({
    bar: {
      position: 'absolute',
      left: SIDE_MARGIN,
      right: SIDE_MARGIN,
      bottom: Math.max(MIN_FLOAT_GAP, insets.bottom + FLOAT_GAP),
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
      backgroundColor: withAlpha(FOREST, highlightAlpha),
    },
  });

  return (
    <Animated.View
      accessibilityRole="tablist"
      onLayout={(e: LayoutChangeEvent) => setBarWidth(e.nativeEvent.layout.width)}
      // Fully hidden (not just faded) only once the retract is complete, so a mid-animation tap can't land on
      // a capsule that looks gone but is still technically on screen.
      pointerEvents={navHidden ? 'none' : 'auto'}
      style={[styles.bar, { opacity: collapseOpacity, transform: [{ translateY: collapseTranslateY }] }]}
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
    </Animated.View>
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

  // Scale is the only animated property left: selection is read from this, plus colour and weight below --
  // never from opacity. Titles and icons are always fully opaque, active or not.
  const iconScale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] });
  const color = isSelected ? colors.gold : colors.text;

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
            <Icon name={icon} size={22} color={color} strokeWidth={isSelected ? 2.3 : 2} />
            {badge && <View style={itemStyles.dot} />}
          </Animated.View>
          <Animated.Text style={[itemStyles.label, { color, fontWeight: isSelected ? '800' : '700' }]} numberOfLines={1}>{label}</Animated.Text>
        </View>
      )}
    </Pressable>
  );
}

const itemStyles = StyleSheet.create({
  item: { flex: 1, height: ITEM_HEIGHT, minHeight: 44, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  content: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xs, paddingVertical: 2 },
  pressed: { opacity: 0.6, transform: [{ scale: 0.95 }] },
  dot: { position: 'absolute', top: -2, right: -5, width: 7, height: 7, borderRadius: 3.5, backgroundColor: GOLD },
  label: {
    fontSize: type.caption,
    marginTop: 3,
    letterSpacing: 0.1,
    // A soft, low-opacity lift -- never the only thing carrying contrast (that is still `color`, chosen per
    // selection/scheme above) -- so the fully-opaque title stays readable over whatever the screen underneath
    // this translucent glass happens to be.
    textShadowColor: 'rgba(0,0,0,0.22)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

/** Exported so a host that must clear the capsule (e.g. a floating notice) can compute its own offset. */
export const FLOATING_TAB_BAR_CLEARANCE = MIN_FLOAT_GAP + ITEM_HEIGHT + space.sm;
