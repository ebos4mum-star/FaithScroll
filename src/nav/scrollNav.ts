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

/** The bottom floating capsule's own continuous morph progress (0 = fully expanded, showing all three
 * destinations; 1 = fully collapsed, shrunk around only the active one). Deliberately a SEPARATE
 * `Animated.Value` from `navCollapse`, never the other's input or output: the bottom capsule must never fully
 * disappear (the non-negotiable requirement of the morphing-navigator spec), so it cannot share a value or
 * state machine with the header's own full show/hide. `navCollapse` keeps driving only the header's retract
 * (`HomeActions.tsx`); this one drives only `FloatingTabBar.tsx`'s own geometry. Always animated with
 * `useNativeDriver: false` -- RN's native driver cannot animate layout properties (width, left, right), which
 * is what this value's consumers interpolate into. */
export const navMorph = new Animated.Value(0);

/** Net scroll in one direction, in px, before the nav actually toggles -- the hysteresis that stops a small
 * hand tremor or a single momentum tick from flickering it. Direction reversing resets the count immediately,
 * which is what lets a user restore the nav with a small reverse scroll rather than needing to reach the top. */
const TOGGLE_DISTANCE = 24;
/** Net scroll magnitude, in px, over which the bottom capsule's morph progress travels from 0 to 1. Unlike
 * `TOGGLE_DISTANCE` above (a threshold that triggers a binary flip), this is a continuous range -- but unlike
 * the first pass of this capsule, it is driven by the ABSOLUTE value of each scroll delta, not its signed
 * direction (design correction: "scroll direction must not determine whether the navigator expands or
 * collapses -- scrolling activity determines its state"), so scrolling up and scrolling down both collapse it,
 * and alternating rapidly between them can only ever collapse it further, never flicker it back open. */
const MORPH_RANGE = 96;
/** Always shown within this many px of the very start of the content, regardless of direction. */
const TOP_ZONE = 16;
/** A single onScroll delta bigger than this is treated as a bounce/overscroll or a programmatic jump
 * (e.g. `scrollTo`), not a real swipe, and is ignored rather than counted toward the hysteresis. */
const SPIKE_IGNORE = 140;
const DURATION = 220;
/** How long scrolling must have stopped before the capsule smoothly re-expands (design correction, section 2:
 * "use a short inactivity delay, initially around 300ms"). Reset on every real scroll event, so continuous or
 * momentum scrolling -- any activity at all -- keeps deferring it indefinitely. */
const INACTIVITY_MS = 300;
/** After a manual tap-to-expand (`expandMorphNav`), residual momentum events from the gesture that was already
 * in flight before the tap must not immediately re-collapse the capsule the user just asked to see (design
 * correction, section 5). Scrolling is ignored for this long afterward; a genuinely new scroll starts normally
 * once it elapses. */
const MANUAL_EXPAND_GRACE_MS = 400;

let collapsed = false;
let accum = 0;
let lastY = 0;
/** True only once the capsule has fully settled at progress 1 (not merely mid-drag) -- gates the inactive
 * destinations' accessibility hiding, which must not flicker on/off during a partial, still-reversible drag. */
let morphCollapsed = false;
const morphListeners = new Set<(v: boolean) => void>();
function setMorphCollapsed(v: boolean) {
  if (morphCollapsed === v) return;
  morphCollapsed = v;
  morphListeners.forEach((l) => l(v));
}
/** `navMorph`'s own current numeric value, mirrored here via a permanent listener (registered once below, at
 * module scope, independent of any component) rather than read from a private internal: `navMorph` is always
 * JS-driven (`useNativeDriver: false`), so its `addListener` callback reliably fires on every update, whether
 * from a direct `.setValue()` (live scroll tracking) or a running `Animated.timing` (the inactivity expand). */
let currentMorph = 0;
navMorph.addListener(({ value }) => { currentMorph = value; });
/** The pending (or in-flight) inactivity-triggered expand, so a resumed scroll can cancel it outright --
 * "cancel any pending expansion immediately when scrolling resumes" -- and so the next collapse resumes
 * tracking from wherever the capsule actually is if it was stopped mid-expand, not from a stale value. */
let expandTimer: ReturnType<typeof setTimeout> | null = null;
let expandAnim: Animated.CompositeAnimation | null = null;
/** Epoch ms until which scroll-driven collapsing is suspended after a manual tap-to-expand -- see
 * `MANUAL_EXPAND_GRACE_MS`. */
let manualExpandUntil = 0;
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

/** Cancels a pending or in-flight inactivity-triggered expand outright -- "cancel any pending expansion
 * immediately when scrolling resumes" (design correction, section 2). Stopping a running `Animated.timing`
 * leaves `navMorph` (and so `currentMorph`, via the listener above) at wherever it had animated to so far, not
 * at its target, so a scroll that resumes mid-expand correctly continues collapsing from that same point
 * rather than jumping. */
function cancelPendingExpand(): void {
  if (expandTimer) { clearTimeout(expandTimer); expandTimer = null; }
  if (expandAnim) { expandAnim.stop(); expandAnim = null; }
}

function expandMorph(reduceMotion: boolean) {
  cancelPendingExpand();
  setMorphCollapsed(false);
  if (reduceMotion) { navMorph.setValue(0); return; }
  const anim = Animated.timing(navMorph, { toValue: 0, duration: DURATION, useNativeDriver: false });
  expandAnim = anim;
  anim.start(() => { if (expandAnim === anim) expandAnim = null; });
}

/** Schedules the capsule to smoothly re-expand once scrolling has been inactive for `INACTIVITY_MS` -- the
 * ONLY way the capsule expands under the design correction (never direction, only activity/inactivity).
 * Replaces any previously pending expand, which is exactly "resets the count" every time real scroll activity
 * is seen. */
function scheduleExpand(reduceMotion: boolean): void {
  if (expandTimer) clearTimeout(expandTimer);
  expandTimer = setTimeout(() => {
    expandTimer = null;
    if (keyboardLock || pinCount > 0) return;
    expandMorph(reduceMotion);
  }, INACTIVITY_MS);
}

/** Tapping the collapsed bottom capsule's lone visible (active) destination must expand it back to full width,
 * revealing the other two, rather than reselecting the already-active tab -- "do not reload the active screen,
 * do not reset the scroll position." Exported standalone (not only via `showNav`) because this interaction is
 * about the capsule alone; the header's own retract state is untouched. Also opens a brief grace window (see
 * `MANUAL_EXPAND_GRACE_MS`) so trailing momentum events from the gesture already in flight before the tap
 * cannot immediately re-collapse the capsule the user just asked to see. */
export function expandMorphNav(): void {
  manualExpandUntil = Date.now() + MANUAL_EXPAND_GRACE_MS;
  expandMorph(false);
}

/** Read-only snapshot for a tab-press handler to decide whether a tap on the active tab should expand the
 * capsule instead of reselecting it. */
export function isMorphCollapsed(): boolean {
  return morphCollapsed;
}

/** Forces the nav back to shown and clears the scroll accumulator -- used on tab switch ("restore navigation
 * when switching tabs") and when a text field gains focus. Safe to call with reduce motion on or off. */
export function showNav(reduceMotion = false): void {
  accum = 0;
  manualExpandUntil = 0;
  animateTo(false, reduceMotion);
  // Always instant for the morph, regardless of `reduceMotion`: every current caller (tab switch, a pinned
  // screen mounting) is a moment the active destination's own index may just have changed, and animating the
  // capsule open from its last (now stale) collapsed position would visibly snap to the NEW tab's narrow slot
  // first, then bloom outward -- jarring. An instant reset avoids that; the ordinary inactivity-triggered
  // expand (`scheduleExpand`) still animates normally. `expandMorph` itself cancels any pending one.
  expandMorph(true);
}

/** Resets just the scroll bookkeeping (not visibility) -- call when a scroll view's content is replaced under
 * the same mount (e.g. opening a different chapter) so the next scroll event isn't read as one huge jump. */
export function resetNavScrollTracking(): void {
  accum = 0;
  lastY = 0;
}

function reportScrollY(y: number, reduceMotion: boolean): void {
  if (keyboardLock || pinCount > 0) return;
  if (y <= TOP_ZONE) {
    accum = 0; lastY = y; animateTo(false, reduceMotion);
    cancelPendingExpand(); setMorphCollapsed(false); navMorph.setValue(0);
    return;
  }
  const dy = y - lastY;
  lastY = y;
  if (Math.abs(dy) > SPIKE_IGNORE) { accum = 0; return; } // overscroll bounce or a non-user jump: not a real swipe
  if (Date.now() < manualExpandUntil) return; // residual momentum right after a manual tap-to-expand: ignored
  if ((dy > 0 && accum < 0) || (dy < 0 && accum > 0)) accum = 0; // direction reversed: hysteresis restarts
  accum += dy;
  if (accum > TOGGLE_DISTANCE) { animateTo(true, reduceMotion); accum = 0; }
  else if (accum < -TOGGLE_DISTANCE) { animateTo(false, reduceMotion); accum = 0; }

  // The bottom capsule's own progress: driven by the MAGNITUDE of scroll activity, not its direction (design
  // correction -- "use the magnitude of scroll movement, rather than its positive or negative direction").
  // Any real scroll, either way, only ever pushes this toward fully collapsed; it is cancelled by `scheduleExpand`
  // below the instant activity stops, never by scrolling the other way.
  cancelPendingExpand();
  navMorph.setValue(Math.min(1, currentMorph + Math.abs(dy) / MORPH_RANGE));
  // The clamped boundary IS already stable (further scroll activity cannot push it past 1), so the inactive
  // destinations' accessibility hiding can engage right away rather than waiting for a separate settle step --
  // only an in-between value stays "not yet settled."
  setMorphCollapsed(currentMorph >= 1);
  scheduleExpand(reduceMotion);
}

if (Platform.OS !== 'web') {
  // A focused text field (search, a form, a note) must never be left under a hidden tab bar/header just
  // because the keyboard's own layout shift reads as a scroll -- show and hold until the keyboard dismisses.
  Keyboard.addListener('keyboardDidShow', () => { keyboardLock = true; animateTo(false, true); expandMorph(true); });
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
    // A safety net alongside the inactivity timer `onScroll` already schedules on every real scroll event: if
    // this fires with no further `onScroll` behind it (the gesture is already at rest), the timer is already
    // running and this is a no-op; if the platform ever fails to deliver a final `onScroll`, this still gets
    // the expand scheduled. Harmless while Reduce Motion is on (progress never left 0, nothing to expand).
    onScrollEndDrag: () => { if (!reduceMotion) scheduleExpand(false); },
    onMomentumScrollEnd: () => { if (!reduceMotion) scheduleExpand(false); },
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

/** For the bottom floating capsule (`FloatingTabBar.tsx`) only: the continuous morph progress to interpolate
 * into width/left/right, plus a plain boolean for whether it has fully settled collapsed -- used to gate the
 * inactive destinations' `accessibilityElementsHidden`/`importantForAccessibility` so a still-reversible,
 * partway drag never flickers their accessibility state. */
export function useNavMorphChrome(): { value: Animated.Value; fullyCollapsed: boolean } {
  const [fullyCollapsed, setFullyCollapsed] = useState(morphCollapsed);
  useEffect(() => {
    setFullyCollapsed(morphCollapsed);
    morphListeners.add(setFullyCollapsed);
    return () => { morphListeners.delete(setFullyCollapsed); };
  }, []);
  return { value: navMorph, fullyCollapsed };
}
