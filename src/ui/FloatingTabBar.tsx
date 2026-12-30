import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from './Icon';
import { colors, getScheme, space, type } from '../theme';
import { useReducedMotion, useReduceTransparency } from './motion';
import { expandMorphNav, isMorphCollapsed, useNavMorphChrome } from '../nav/scrollNav';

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
  // Morphing capsule (design requirement: a fluid glass capsule that shrinks around the active destination as
  // a screen's own content reports scrolling away, and restores full width the moment that content reports
  // scrolling back -- the active destination itself must NEVER disappear, so this is a continuous progress
  // value, never the header's own full show/hide `navCollapse`). See `src/nav/scrollNav.ts`'s own doc comment
  // on `navMorph` for why these two values are kept deliberately separate.
  const { value: morph, fullyCollapsed } = useNavMorphChrome();
  const { width: windowWidth } = useWindowDimensions();
  const floatBottom = Math.max(MIN_FLOAT_GAP, insets.bottom + FLOAT_GAP);

  const selectedIndex = Math.max(0, items.findIndex((t) => t.id === selected));
  // Measured from the window, not this capsule's own (animated) rendered width: the capsule's width changes AS
  // it morphs, so measuring itself would create a feedback loop. Every item's "expanded" width is one third of
  // the capsule's own full-width span regardless of current progress.
  const fullCapsuleWidth = Math.max(0, windowWidth - SIDE_MARGIN * 2);
  const itemWidth = items.length > 0 ? fullCapsuleWidth / items.length : 0;
  // The capsule's left/right boundaries contract toward the active destination's own slot: an item to the
  // active one's left contributes its full width to the LEFT inset as progress goes 0->1, and a item to its
  // right contributes to the RIGHT inset -- which is also exactly what keeps the active destination's own
  // absolute screen position constant throughout (the math cancels out: see docs/32 for the derivation).
  const leftInsetAnimated = morph.interpolate({ inputRange: [0, 1], outputRange: [SIDE_MARGIN, SIDE_MARGIN + selectedIndex * itemWidth] });
  const rightInsetAnimated = morph.interpolate({ inputRange: [0, 1], outputRange: [SIDE_MARGIN, SIDE_MARGIN + (items.length - 1 - selectedIndex) * itemWidth] });
  // Reduce Transparency raises the glass toward opaque without changing the capsule's shape, size or
  // position. Otherwise the glass stays genuinely translucent -- but raised further than the first pass of
  // this capsule (0.55/0.78): screenshots over both a busy Reel's own quick-action row and plain body text
  // showed captions and underlying content visually colliding through it. This keeps a real glass read (still
  // see-through, still not a flat opaque bar) while making the capsule itself, not just the content on it,
  // the thing doing most of the contrast work.
  const glassAlpha = reduceTransparency ? 0.97 : dark ? 0.74 : 0.9;
  const washAlpha = reduceTransparency ? 0.08 : dark ? 0.4 : 0.22;
  // The selected-tab highlight is a soft neutral tint behind the (fully opaque) selected label/icon, never
  // the same hue as the selected accent itself -- a gold pill under gold text would wash the title out.
  const highlightAlpha = reduceTransparency ? 0.1 : dark ? 0.3 : 0.14;
  // A hairline now, not a visible ring: elegance over ornament -- the glass's own contrast carries legibility,
  // the border only keeps the capsule's edge from dissolving into very similar backgrounds.
  const borderAlpha = dark ? 0.22 : 0.16;
  // Light mode's selected accent is forest green (reads as a deliberate, calm "ink" against the warm cream
  // glass); dark mode keeps the warm gold it already used (gold is the higher-contrast choice against the
  // near-black glass -- forest green there would read closer to the background than the inactive grey text).
  const selectedAccent = dark ? GOLD : FOREST;

  const styles = StyleSheet.create({
    bar: {
      position: 'absolute',
      bottom: floatBottom,
      flexDirection: 'row',
      alignItems: 'stretch',
      height: ITEM_HEIGHT,
      borderRadius: ITEM_HEIGHT / 2,
      overflow: 'hidden',
      backgroundColor: withAlpha(dark ? '#1A1915' : '#FBF7EF', glassAlpha),
      borderWidth: 0.75,
      borderColor: withAlpha(GOLD, borderAlpha),
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
      elevation: 3,
    },
    wash: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: withAlpha(FOREST, washAlpha) },
    sheen: { position: 'absolute', left: 0, right: 0, top: 0, height: ITEM_HEIGHT * 0.4, backgroundColor: 'rgba(255,255,255,0.08)' },
  });

  return (
    <Animated.View
      accessibilityRole="tablist"
      // The capsule itself is NEVER fully hidden or untappable -- only its inactive items individually fade
      // and shrink away (below). `left`/`right` are layout properties RN's native driver cannot animate, which
      // is exactly why `navMorph` (unlike `navCollapse`) is always driven with `useNativeDriver: false`.
      style={[styles.bar, { left: leftInsetAnimated, right: rightInsetAnimated }]}
    >
      <View pointerEvents="none" style={styles.wash} />
      <View pointerEvents="none" style={styles.sheen} />
      {items.map((t) => {
        const on = t.id === selected;
        return (
          <TabItem
            key={t.id}
            label={t.label}
            a11yLabel={t.a11yLabel ?? t.label}
            icon={t.icon}
            isSelected={on}
            badge={t.badge}
            reduceMotion={reduceMotion}
            selectedColor={selectedAccent}
            highlightColor={withAlpha(dark ? GOLD : FOREST, highlightAlpha)}
            itemWidth={itemWidth}
            morph={morph}
            isCollapsedSolo={fullyCollapsed}
            siblingLabels={items.filter((x) => x.id !== t.id).map((x) => x.label).join(' and ')}
            onPress={() => {
              // Tapping the lone visible (active) destination while the capsule is fully collapsed expands it
              // back to full width instead of reselecting the already-active tab (section 7 of the morphing-
              // navigator spec) -- it must not reload the screen or reset its scroll position, so only the
              // capsule's own progress is touched, never `onSelect`.
              if (on && isMorphCollapsed()) { expandMorphNav(); return; }
              onSelect(t.id);
            }}
          />
        );
      })}
    </Animated.View>
  );
}

function TabItem({ label, a11yLabel, icon, isSelected, badge, reduceMotion, selectedColor, highlightColor, itemWidth, morph, isCollapsedSolo, siblingLabels, onPress }: {
  label: string; a11yLabel: string; icon: IconName; isSelected: boolean; badge?: boolean; reduceMotion: boolean;
  selectedColor: string; highlightColor: string; itemWidth: number; morph: Animated.Value; isCollapsedSolo: boolean;
  siblingLabels: string; onPress: () => void;
}) {
  const progress = useRef(new Animated.Value(isSelected ? 1 : 0)).current;
  const settled = useRef(isSelected);

  useEffect(() => {
    if (settled.current === isSelected) return undefined;
    settled.current = isSelected;
    if (reduceMotion) { progress.setValue(isSelected ? 1 : 0); return undefined; }
    // Non-native driver, matching `morph`: this animation's own Animated.View now sits nested inside another
    // one whose style (width/opacity/scale) is driven by `morph`, which is always JS-driven (RN's native
    // driver cannot animate `width`) -- mixing a native-driven child under a JS-driven ancestor in the same
    // Animated tree is unsupported and produced a real "unable to find node" crash once the capsule started
    // nesting Animated.Views this way; one consistent driver through the whole subtree avoids it.
    const anim = Animated.timing(progress, { toValue: isSelected ? 1 : 0, duration: SELECTION_MS, easing: Easing.out(Easing.quad), useNativeDriver: false });
    anim.start();
    return () => anim.stop();
  }, [isSelected, reduceMotion, progress]);

  // Scale is the only (native-driven) animated property for the selection fade-in itself; the active item's
  // own highlight pill now fades in with it rather than sliding in from elsewhere, since in the collapsed
  // state there is nowhere else on the bar for a sliding pill to have come from.
  const iconScale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] });
  const highlightOpacity = progress;
  const color = isSelected ? selectedColor : colors.text;

  // The inactive destinations progressively retract as the capsule collapses around the active one: width
  // (a layout property, hence `navMorph`'s own non-native driver) shrinks to 0, alongside a fade and a slight
  // contract-in scale -- "their icons and labels smoothly fade and contract." The active item's own width
  // never changes: it is the thing the capsule is collapsing AROUND, never collapsing itself.
  const width = isSelected ? itemWidth : morph.interpolate({ inputRange: [0, 1], outputRange: [itemWidth, 0] });
  const contentOpacity = isSelected ? 1 : morph.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 0.3, 0] });
  const contentScale = isSelected ? 1 : morph.interpolate({ inputRange: [0, 1], outputRange: [1, 0.6] });
  // A fully collapsed, inactive destination is both untappable and invisible to a screen reader -- it is not
  // merely faded, it genuinely has zero width -- while the active one (always visible) additionally gets a
  // hint that explains what tapping it now does, since its normal "select this tab" role no longer applies.
  const hiddenInactive = !isSelected && isCollapsedSolo;

  return (
    // `width` is an Animated node, which only applies to an Animated-wrapped component -- a plain `Pressable`
    // would just ignore it. The animated sizing lives on this outer `Animated.View`; the `Pressable` inside
    // simply fills whatever space it is currently given, so its own hit area always matches what's visible.
    <Animated.View style={[itemStyles.item, { width }]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="tab"
        accessibilityLabel={a11yLabel}
        accessibilityState={{ selected: isSelected }}
        accessibilityHint={isSelected && isCollapsedSolo ? `Shows ${siblingLabels} again` : undefined}
        accessibilityElementsHidden={hiddenInactive}
        importantForAccessibility={hiddenInactive ? 'no-hide-descendants' : 'yes'}
        pointerEvents={hiddenInactive ? 'none' : 'auto'}
        hitSlop={4}
        style={itemStyles.pressable}
      >
        {({ pressed }) => (
          <Animated.View style={[itemStyles.content, pressed && itemStyles.pressed, { opacity: contentOpacity, transform: [{ scale: contentScale }] }]}>
            {isSelected && <Animated.View pointerEvents="none" style={[itemStyles.highlight, { backgroundColor: highlightColor, opacity: highlightOpacity }]} />}
            <Animated.View style={{ transform: [{ scale: iconScale }] }}>
              <Icon name={icon} size={22} color={color} strokeWidth={isSelected ? 2.3 : 2} />
              {badge && <View style={itemStyles.dot} />}
            </Animated.View>
            <Animated.Text style={[itemStyles.label, { color, fontWeight: isSelected ? '800' : '700' }]} numberOfLines={1}>{label}</Animated.Text>
          </Animated.View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const itemStyles = StyleSheet.create({
  item: { height: ITEM_HEIGHT, minHeight: 44, zIndex: 1, overflow: 'hidden' },
  pressable: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xs, paddingVertical: 2 },
  highlight: {
    position: 'absolute',
    top: space.xs,
    bottom: space.xs,
    left: space.xs,
    right: space.xs,
    borderRadius: (ITEM_HEIGHT - space.xs * 2) / 2,
  },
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

/** The capsule's actual floating footprint on this device (its real safe-area-aware bottom offset, the same
 * formula the capsule itself uses, plus its own height and a little breathing room above it) -- more accurate
 * than the fixed `FLOATING_TAB_BAR_CLEARANCE` above on a device whose bottom inset is larger than `FLOAT_GAP`
 * accounts for. Used wherever a screen's own content must be guaranteed clear of the capsule: the last row of
 * a long scrollable page, or a Reel's bottom action toolbar that would otherwise sit directly behind it. */
export function capsuleClearance(insetBottom: number, breathingRoom: number = space.lg): number {
  return Math.max(MIN_FLOAT_GAP, insetBottom + FLOAT_GAP) + ITEM_HEIGHT + breathingRoom;
}
