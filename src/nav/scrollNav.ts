import { useEffect, useState } from 'react';
import { Animated, Keyboard, Platform, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useReducedMotion } from '../ui/motion';

/**
 * App-wide scroll-aware collapsible navigation (design requirement: "inspired by the X iOS app" -- the top
 * header and the floating bottom tab bar retract together as a user scrolls deeper into content, and restore
 * together the moment they reverse direction, without needing to reach the top).
 *
 * One shared `Animated.Value` (0 = shown, 1 = collapsed), not a React context: the floating bottom tab bar
 * (`App.tsx`) and a screen's own floating header (e.g. `HomeActions`) are siblings in different parts of the
 * component tree, not parent/child, so a scroll inside one screen's content has to drive chrome mounted
 * outside it -- the same reason `src/state/session.ts` already keeps other cross-screen UI state in a plain
 * singleton rather than threading it through props. A screen that scrolls calls `reportNavScroll` from its own
 * `onScroll`; every mounted header/tab bar reads the same `navCollapse` value, so they always move together.
 */
export const navCollapse = new Animated.Value(0);

/** Net scroll in one direction, in px, before the nav actually toggles -- the hysteresis that stops a small
 * hand tremor or a single momentum tick from flickering it. Direction reversing resets the count immediately,
 * which is what lets a user restore the nav with a small reverse scroll rather than needing to reach the top. */
const TOGGLE_DISTANCE = 24;
/** Always shown within this many px of the very start of the content, regardless of direction. */
const TOP_ZONE = 16;
/** A single onScroll delta bigger than this is treated as a bounce/overscroll or a programmatic jump
 * (e.g. `scrollTo`), not a real swipe, and is ignored rather than counted toward the hysteresis. */
const SPIKE_IGNORE = 140;
const DURATION = 220;

let collapsed = false;
let accum = 0;
let lastY = 0;
/** While true (a form/text input is focused), scroll-driven collapsing is suspended and the nav is held
 * shown -- "keep essential controls accessible during reading, editing and form interactions." */
let keyboardLock = false;
/** Count, not a boolean: more than one pinned screen can be mounted at once (e.g. a settings sub-page pushed
 * on top of the settings root), and the nav must stay forced shown until every one of them has unmounted, not
 * just the most recent. This is the app-wide "screen-level policy" for which screens may collapse their
 * navigation at all -- Settings, active prayer entry, note editing and other form/reflection interactions
 * call `usePinnedNav()` and are excluded outright, rather than merely resisting collapse via the scroll
 * hysteresis the way ordinary reading/discovery screens do. */
let pinCount = 0;

/** Plain listeners for the `collapsed` boolean, separate from `navCollapse` itself: an `Animated.Value`
 * driven with `useNativeDriver: true` (needed for a smooth 60fps collapse) updates on the native thread, so
 * its own `addListener` callback is not a reliable way to learn the current value back on the JS side. The
 * `pointerEvents` flip ("hidden controls cannot receive accidental touches") needs a real, synchronous JS
 * boolean, so it is tracked here directly, the moment the direction/threshold decision is made -- not after
 * waiting for the visual animation to finish. */
const collapseListeners = new Set<(v: boolean) => void>();

function animateTo(next: boolean, reduceMotion: boolean) {
  if (collapsed === next) return;
  collapsed = next;
  collapseListeners.forEach((l) => l(next));
  if (reduceMotion) { navCollapse.setValue(next ? 1 : 0); return; }
  Animated.timing(navCollapse, { toValue: next ? 1 : 0, duration: DURATION, useNativeDriver: true }).start();
}

/** Forces the nav back to shown and clears the scroll accumulator -- used on tab switch ("restore navigation
 * when switching tabs") and when a text field gains focus. Safe to call with reduce motion on or off. */
export function showNav(reduceMotion = false): void {
  accum = 0;
  animateTo(false, reduceMotion);
}

/** Resets just the scroll bookkeeping (not visibility) -- call when a scroll view's content is replaced under
 * the same mount (e.g. opening a different chapter) so the next scroll event isn't read as one huge jump. */
export function resetNavScrollTracking(): void {
  accum = 0;
  lastY = 0;
}

function reportScrollY(y: number, reduceMotion: boolean): void {
  if (keyboardLock || pinCount > 0) return;
  if (y <= TOP_ZONE) { accum = 0; lastY = y; animateTo(false, reduceMotion); return; }
  const dy = y - lastY;
  lastY = y;
  if (Math.abs(dy) > SPIKE_IGNORE) { accum = 0; return; } // overscroll bounce or a non-user jump: not a real swipe
  if ((dy > 0 && accum < 0) || (dy < 0 && accum > 0)) accum = 0; // direction reversed: hysteresis restarts
  accum += dy;
  if (accum > TOGGLE_DISTANCE) { animateTo(true, reduceMotion); accum = 0; }
  else if (accum < -TOGGLE_DISTANCE) { animateTo(false, reduceMotion); accum = 0; }
}

if (Platform.OS !== 'web') {
  // A focused text field (search, a form, a note) must never be left under a hidden tab bar/header just
  // because the keyboard's own layout shift reads as a scroll -- show and hold until the keyboard dismisses.
  Keyboard.addListener('keyboardDidShow', () => { keyboardLock = true; animateTo(false, true); });
  Keyboard.addListener('keyboardDidHide', () => { keyboardLock = false; });
}

/** For a screen's scrollable content: pass the returned `onScroll` (with `scrollEventThrottle={16}`) to its
 * ScrollView/FlatList. Reduce Motion disables the collapsing itself (not just the animation), so the nav
 * simply stays shown -- motion-triggered chrome changes are exactly what that setting asks this app to avoid. */
export function useCollapsibleNavScroll() {
  const reduceMotion = useReducedMotion();
  return {
    onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (reduceMotion) return;
      reportScrollY(e.nativeEvent.contentOffset.y, false);
    },
    scrollEventThrottle: 16,
  };
}

/** For a screen that must never collapse the nav regardless of scrolling -- Settings, active prayer entry,
 * note/reflection editing. While mounted with `pinned` true, forces the nav shown and blocks any scroll on
 * this or any other currently-mounted screen from collapsing it; unpinning (prop flips false, or the screen
 * unmounts) only releases the nav once no other pinned screen remains mounted. */
export function usePinnedNav(pinned: boolean): void {
  useEffect(() => {
    if (!pinned) return undefined;
    pinCount++;
    showNav();
    return () => { pinCount = Math.max(0, pinCount - 1); };
  }, [pinned]);
}

/** For a header or the bottom tab bar: the shared animated value to interpolate, plus a plain boolean for
 * toggling `pointerEvents` -- "hidden controls cannot receive accidental touches" needs a real prop flip, not
 * just zero opacity, since a fully transparent view still accepts touches by default. */
export function useNavChrome(): { value: Animated.Value; hidden: boolean } {
  const [hidden, setHidden] = useState(collapsed);
  useEffect(() => {
    setHidden(collapsed); // in case it changed between this component's first render and this effect running
    collapseListeners.add(setHidden);
    return () => { collapseListeners.delete(setHidden); };
  }, []);
  return { value: navCollapse, hidden };
}
