import React from 'react';
import { ScrollView, Text } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { expandMorphNav, isMorphCollapsed, navCollapse, navMorph, resetNavScrollTracking, showNav, useCollapsibleNavScroll, useNavChrome, usePinnedNav } from '../src/nav/scrollNav';

let mockReducedMotion = false;
jest.mock('../src/ui/motion', () => ({ useReducedMotion: () => mockReducedMotion }));
jest.useFakeTimers();

/** Drives a real ScrollView's onScroll, same as a production screen would, and surfaces `useNavChrome`'s
 * `hidden` flag as plain text so the test can read it without reaching into the Animated.Value internals.
 * `pinned`, when given, mirrors how `Page`/Settings/active prayer entry call `usePinnedNav`. */
function Harness({ pinned }: { pinned?: boolean } = {}) {
  const navScroll = useCollapsibleNavScroll();
  const { hidden } = useNavChrome();
  usePinnedNav(!!pinned);
  // `navMorph` is always JS-driven (`useNativeDriver: false`, since it interpolates into layout properties
  // the native driver cannot animate), so unlike `navCollapse`'s own addListener (unreliable under the native
  // driver), this one reliably reflects every update -- read out as rounded whole percent text, the same
  // "surface state as plain text" pattern already used for `hidden` above.
  const [morphPct, setMorphPct] = React.useState(0);
  React.useEffect(() => {
    const id = navMorph.addListener(({ value }) => setMorphPct(Math.round(value * 100)));
    return () => navMorph.removeListener(id);
  }, []);
  return (
    <ScrollView testID="scroller" onScroll={navScroll.onScroll} onScrollEndDrag={navScroll.onScrollEndDrag} onMomentumScrollEnd={navScroll.onMomentumScrollEnd} scrollEventThrottle={navScroll.scrollEventThrottle}>
      <Text>{hidden ? 'nav-hidden' : 'nav-shown'}</Text>
      <Text testID="morph">{`morph-${morphPct}`}</Text>
    </ScrollView>
  );
}

// A scroll past the hysteresis threshold starts an Animated.timing transition (220ms); advancing fake timers
// past that settles it before the assertion, the same as waiting for the real animation to finish on a device.
const scrollTo = async (y: number) => act(async () => { fireEvent.scroll(screen.getByTestId('scroller'), { nativeEvent: { contentOffset: { y } } }); await jest.advanceTimersByTimeAsync(300); });
const morphPct = () => Number(String(screen.getByTestId('morph').props.children).replace('morph-', ''));

describe('scroll-aware collapsible navigation (docs/32 design modernization: "inspired by the X iOS app")', () => {
  beforeEach(() => {
    mockReducedMotion = false;
    showNav(true); // synchronous reset to a known, visible starting state before each test
    resetNavScrollTracking();
  });

  it('starts shown, and a small scroll (under the hysteresis threshold) does not hide it -- prevents flicker on a tiny hand tremor', async () => {
    await render(<Harness />);
    expect(screen.getByText('nav-shown')).toBeTruthy();
    await scrollTo(5);
    await scrollTo(10);
    expect(screen.getByText('nav-shown')).toBeTruthy();
  });

  it('a real scroll deeper into content past the threshold hides the nav', async () => {
    await render(<Harness />);
    await scrollTo(10);
    await scrollTo(60); // +50 net, past TOGGLE_DISTANCE
    expect(screen.getByText('nav-hidden')).toBeTruthy();
  });

  it('reversing direction restores the nav without needing to reach the top', async () => {
    await render(<Harness />);
    await scrollTo(10);
    await scrollTo(60);
    expect(screen.getByText('nav-hidden')).toBeTruthy();
    await scrollTo(30); // scrolled back up by 30, past the threshold the other way
    expect(screen.getByText('nav-shown')).toBeTruthy();
  });

  it('is always shown within the top zone, regardless of direction', async () => {
    await render(<Harness />);
    await scrollTo(10);
    await scrollTo(60);
    expect(screen.getByText('nav-hidden')).toBeTruthy();
    await scrollTo(5); // back near the very start
    expect(screen.getByText('nav-shown')).toBeTruthy();
  });

  it('ignores a single large jump (overscroll bounce or a programmatic scrollTo), not a real swipe', async () => {
    await render(<Harness />);
    await scrollTo(10);
    await scrollTo(500); // one huge jump, not a gradual swipe
    expect(screen.getByText('nav-shown')).toBeTruthy();
  });

  it('switching tabs (showNav) restores it even if content was left scrolled deep', async () => {
    await render(<Harness />);
    await scrollTo(10);
    await scrollTo(60);
    expect(screen.getByText('nav-hidden')).toBeTruthy();
    await act(async () => { showNav(true); });
    expect(screen.getByText('nav-shown')).toBeTruthy();
  });

  it('Reduce Motion disables the collapsing itself, not just the animation: the nav stays shown', async () => {
    mockReducedMotion = true;
    await render(<Harness />);
    await scrollTo(10);
    await scrollTo(500);
    expect(screen.getByText('nav-shown')).toBeTruthy();
  });

  it('exposes one shared Animated.Value so a header and the floating tab bar, mounted in different parts of the tree, always move together', () => {
    expect(navCollapse).toBeTruthy();
    expect(typeof navCollapse.interpolate).toBe('function');
  });

  describe('the pinned-screen policy (Settings, active prayer entry, note/reflection editing)', () => {
    it('a pinned screen ignores scroll past the threshold entirely -- not merely resistant to it', async () => {
      await render(<Harness pinned />);
      await scrollTo(10);
      await scrollTo(600); // far past TOGGLE_DISTANCE, and past SPIKE_IGNORE too
      expect(screen.getByText('nav-shown')).toBeTruthy();
    });

    it('unpinning (the screen is no longer a pinned one) lets ordinary scroll-driven collapsing resume', async () => {
      const r = await render(<Harness pinned />);
      await scrollTo(10);
      await scrollTo(600);
      expect(screen.getByText('nav-shown')).toBeTruthy();
      await act(async () => { r.rerender(<Harness pinned={false} />); });
      resetNavScrollTracking();
      await scrollTo(10);
      await scrollTo(60);
      expect(screen.getByText('nav-hidden')).toBeTruthy();
    });

    it('is reference-counted: unmounting one of two pinned screens leaves the nav pinned by the other', async () => {
      function SecondPin() { usePinnedNav(true); return null; }
      function DoublePinned({ secondMounted }: { secondMounted: boolean }) {
        const navScroll = useCollapsibleNavScroll();
        const { hidden } = useNavChrome();
        usePinnedNav(true);
        return (
          <ScrollView testID="scroller" onScroll={navScroll.onScroll} scrollEventThrottle={navScroll.scrollEventThrottle}>
            <Text>{hidden ? 'nav-hidden' : 'nav-shown'}</Text>
            {secondMounted && <SecondPin />}
          </ScrollView>
        );
      }
      const r = await render(<DoublePinned secondMounted />);
      await scrollTo(10);
      await scrollTo(600);
      expect(screen.getByText('nav-shown')).toBeTruthy();
      await act(async () => { r.rerender(<DoublePinned secondMounted={false} />); }); // unmounts the second pin only
      resetNavScrollTracking();
      await scrollTo(10);
      await scrollTo(600);
      expect(screen.getByText('nav-shown')).toBeTruthy(); // still pinned by the first
    });
  });

  describe('the morphing bottom capsule\'s activity-based progress (docs/32: "bidirectional navigator collapse" correction)', () => {
    // A quick scroll, advancing fake timers only slightly -- well under INACTIVITY_MS (300ms) -- so several in
    // a row simulate one continuous gesture rather than each individually triggering the inactivity expand.
    const scrollActivity = async (y: number) => act(async () => { fireEvent.scroll(screen.getByTestId('scroller'), { nativeEvent: { contentOffset: { y } } }); await jest.advanceTimersByTimeAsync(20); });
    // Past INACTIVITY_MS and the subsequent 220ms expand animation, with margin -- simulates scrolling having
    // genuinely stopped.
    const waitForExpand = async () => act(async () => { await jest.advanceTimersByTimeAsync(600); });

    it('scrolling DOWN collapses the navigator', async () => {
      await render(<Harness />);
      await scrollActivity(10);
      await scrollActivity(70); // +60, downward
      expect(morphPct()).toBeGreaterThan(0);
    });

    it('scrolling UP also collapses the navigator -- direction does not determine expand vs. collapse', async () => {
      await render(<Harness />);
      await scrollActivity(500);
      await scrollActivity(430); // -70, upward
      expect(morphPct()).toBeGreaterThan(0);
    });

    it('reversing direction mid-collapse keeps it collapsing further, never flickers it back open', async () => {
      await render(<Harness />);
      await scrollActivity(10);
      await scrollActivity(60); // +50 down
      const afterDown = morphPct();
      expect(afterDown).toBeGreaterThan(0);
      await scrollActivity(20); // -40 up: direction reversed, but still collapsing
      expect(morphPct()).toBeGreaterThan(afterDown);
    });

    it('rapidly alternating up and down only ever collapses further, never expands mid-gesture', async () => {
      await render(<Harness />);
      await scrollActivity(50);
      let last = morphPct();
      for (const y of [80, 40, 90, 30, 100, 20]) {
        await scrollActivity(y);
        const now = morphPct();
        expect(now).toBeGreaterThanOrEqual(last);
        last = now;
      }
    });

    it('continuing to scroll keeps it collapsed, and it reaches fully collapsed with enough net activity', async () => {
      await render(<Harness />);
      await scrollActivity(10);
      await scrollActivity(70); // +60
      await scrollActivity(130); // +60 more (still well past the top zone): enough net activity to fully collapse
      expect(morphPct()).toBe(100);
      expect(isMorphCollapsed()).toBe(true);
    });

    it('a single large jump (overscroll bounce or a programmatic scrollTo) does not move the morph', async () => {
      await render(<Harness />);
      await scrollActivity(10);
      await scrollActivity(500);
      expect(morphPct()).toBe(0);
    });

    it('is always fully expanded within the top zone, regardless of direction', async () => {
      await render(<Harness />);
      await scrollActivity(10);
      await scrollActivity(70);
      expect(morphPct()).toBeGreaterThan(0);
      await scrollActivity(5);
      expect(morphPct()).toBe(0);
    });

    it('stopping mid-content (not just after momentum) smoothly expands once scrolling has been inactive', async () => {
      await render(<Harness />);
      await scrollActivity(10);
      await scrollActivity(70);
      expect(morphPct()).toBeGreaterThan(0);
      await waitForExpand();
      expect(morphPct()).toBe(0);
      expect(isMorphCollapsed()).toBe(false);
    });

    it('resuming scrolling during expansion cancels it and reverses smoothly from its current progress, not from 0', async () => {
      await render(<Harness />);
      await scrollActivity(10);
      await scrollActivity(106); // fully collapsed
      expect(morphPct()).toBe(100);
      // Let the inactivity timer fire and the expand animation begin, but not finish.
      await act(async () => { await jest.advanceTimersByTimeAsync(320); });
      const midExpand = morphPct();
      expect(midExpand).toBeLessThan(100); // the expand has genuinely started
      expect(midExpand).toBeGreaterThan(0); // but has not finished
      // Scrolling resumes: this must cancel the in-flight expand and continue collapsing from HERE, not from 0.
      await scrollActivity(130); // +24
      expect(morphPct()).toBeGreaterThan(midExpand);
    });

    it('"fully collapsed" only becomes true once progress actually reaches the boundary', async () => {
      await render(<Harness />);
      await scrollActivity(10);
      await scrollActivity(70); // well short of fully collapsed
      expect(isMorphCollapsed()).toBe(false);
      await scrollActivity(130); // +60 more
      expect(morphPct()).toBe(100);
      expect(isMorphCollapsed()).toBe(true);
    });

    it('expandMorphNav() (tapping the collapsed capsule) reopens it smoothly without needing a scroll', async () => {
      await render(<Harness />);
      await scrollActivity(10);
      await scrollActivity(70);
      await scrollActivity(130);
      expect(morphPct()).toBe(100);
      await act(async () => { expandMorphNav(); await jest.advanceTimersByTimeAsync(300); });
      expect(morphPct()).toBe(0);
      expect(isMorphCollapsed()).toBe(false);
    });

    it('a manual expand ignores residual momentum scroll events for a brief grace period, then resumes normally', async () => {
      await render(<Harness />);
      await scrollActivity(10);
      await scrollActivity(70);
      await scrollActivity(130);
      await act(async () => { expandMorphNav(); await jest.advanceTimersByTimeAsync(300); });
      expect(morphPct()).toBe(0);
      await scrollActivity(150); // a residual momentum event, immediately after the tap
      expect(morphPct()).toBe(0); // ignored -- did not re-collapse the capsule the user just asked to see
      await act(async () => { await jest.advanceTimersByTimeAsync(450); }); // past the grace period
      await scrollActivity(220);
      expect(morphPct()).toBeGreaterThan(0); // a genuinely new scroll, after the grace period, works normally
    });

    it('a pinned screen (Settings, active prayer entry) holds the capsule fully expanded regardless of scrolling', async () => {
      await render(<Harness pinned />);
      await scrollActivity(10);
      await scrollActivity(600);
      expect(morphPct()).toBe(0);
    });

    it('Reduce Motion keeps the capsule fully expanded rather than morphing it', async () => {
      mockReducedMotion = true;
      await render(<Harness />);
      await scrollActivity(10);
      await scrollActivity(600);
      expect(morphPct()).toBe(0);
    });
  });
});
