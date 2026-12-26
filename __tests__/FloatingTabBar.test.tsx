import React from 'react';
import { ScrollView } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider, type Metrics } from 'react-native-safe-area-context';
import { FloatingTabBar } from '../src/ui/FloatingTabBar';
import { resetNavScrollTracking, showNav, useCollapsibleNavScroll } from '../src/nav/scrollNav';

const INITIAL_METRICS: Metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

jest.useFakeTimers();

const ITEMS = [
  { id: 'home', label: 'Home', icon: 'home' as const },
  { id: 'bible', label: 'Bible', icon: 'scripture' as const },
  { id: 'daily', label: 'Daily Faith', icon: 'daily' as const },
];

/** Mounts the real capsule alongside a scrollable host that drives the same shared `navMorph` progress a
 * production screen would -- the capsule itself takes no scroll props directly (by design: it is a sibling of
 * a screen's own content, not its parent), so this is how its collapsed/expanded states are actually reached. */
function Harness({ selected = 'home', onSelect = () => {} }: { selected?: string; onSelect?: (id: string) => void }) {
  const navScroll = useCollapsibleNavScroll();
  return (
    <SafeAreaProvider initialMetrics={INITIAL_METRICS}>
      <ScrollView testID="scroller" onScroll={navScroll.onScroll} onScrollEndDrag={navScroll.onScrollEndDrag} onMomentumScrollEnd={navScroll.onMomentumScrollEnd} scrollEventThrottle={navScroll.scrollEventThrottle} />
      <FloatingTabBar items={ITEMS} selected={selected} onSelect={onSelect} />
    </SafeAreaProvider>
  );
}

// A quick scroll, advancing fake timers only slightly -- well under the bottom capsule's inactivity-expand
// delay (300ms) -- so several calls in a row simulate one continuous gesture rather than each one individually
// triggering the capsule's own re-expand before the next assertion runs.
const scrollTo = async (y: number) => act(async () => { fireEvent.scroll(screen.getByTestId('scroller'), { nativeEvent: { contentOffset: { y } } }); await jest.advanceTimersByTimeAsync(20); });

describe('FloatingTabBar (docs/32: "FaithScroll Morphing Glass Navigator")', () => {
  beforeEach(() => {
    showNav(true);
    resetNavScrollTracking();
  });

  it('the active destination stays visible, tappable and accessible at every collapse progress, never invisible or inaccessible', async () => {
    await render(<Harness selected="bible" />);
    const activeTab = () => screen.getByRole('tab', { name: 'Bible' });
    expect(activeTab().props.accessibilityElementsHidden).toBeFalsy();
    expect(activeTab().props.importantForAccessibility).toBe('yes');

    await scrollTo(10);
    await scrollTo(50); // partway through the morph range
    expect(activeTab().props.accessibilityElementsHidden).toBeFalsy();
    expect(activeTab().props.importantForAccessibility).toBe('yes');

    await scrollTo(100); await scrollTo(200); // fully collapsed, in steps each under SPIKE_IGNORE
    expect(activeTab().props.accessibilityElementsHidden).toBeFalsy();
    expect(activeTab().props.importantForAccessibility).toBe('yes');
    // Collapsed or not, the active tab's own role/label/selected-state never change -- it is still reachable
    // and identifiable as selected to a screen reader throughout.
    expect(activeTab().props.accessibilityState).toEqual({ selected: true });
  });

  it('inactive destinations are hidden from accessibility and touch only once fully (not partially) collapsed', async () => {
    await render(<Harness selected="bible" />);
    // Captured once, before it becomes accessibility-hidden: a later `getByRole('tab', ...)` query would no
    // longer find it once hidden (which is itself the correct, desired end state), so the same live node
    // reference is read again below rather than re-querying by role.
    const inactive = screen.getByRole('tab', { name: 'Home' });
    await scrollTo(10);
    await scrollTo(50); // partway -- still reversible, must not yet be hidden
    expect(inactive.props.accessibilityElementsHidden).toBeFalsy();

    await scrollTo(100); await scrollTo(200); // fully collapsed, in steps each under SPIKE_IGNORE
    expect(inactive.props.accessibilityElementsHidden).toBe(true);
    expect(inactive.props.importantForAccessibility).toBe('no-hide-descendants');
    expect(inactive.props.pointerEvents).toBe('none');
  });

  it('tapping the active tab while fully collapsed expands the capsule instead of reselecting it', async () => {
    const onSelect = jest.fn();
    await render(<Harness selected="bible" onSelect={onSelect} />);
    await scrollTo(10);
    await scrollTo(100); await scrollTo(200); // fully collapsed, in steps each under SPIKE_IGNORE
    await act(async () => { fireEvent.press(screen.getByRole('tab', { name: 'Bible' })); });
    expect(onSelect).not.toHaveBeenCalled();
    // Expanding again reveals the other two destinations as real, accessible tabs once more.
    expect(screen.getByRole('tab', { name: 'Home' }).props.accessibilityElementsHidden).toBeFalsy();
  });

  it('tapping an inactive destination still selects it normally (not intercepted by the expand behavior)', async () => {
    const onSelect = jest.fn();
    await render(<Harness selected="bible" onSelect={onSelect} />);
    await act(async () => { fireEvent.press(screen.getByRole('tab', { name: 'Home' })); });
    expect(onSelect).toHaveBeenCalledWith('home');
  });
});
