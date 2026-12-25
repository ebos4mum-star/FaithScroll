import React from 'react';
import { ScrollView, Text } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { navCollapse, resetNavScrollTracking, showNav, useCollapsibleNavScroll, useNavChrome, usePinnedNav } from '../src/nav/scrollNav';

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
  return (
    <ScrollView testID="scroller" onScroll={navScroll.onScroll} scrollEventThrottle={navScroll.scrollEventThrottle}>
      <Text>{hidden ? 'nav-hidden' : 'nav-shown'}</Text>
    </ScrollView>
  );
}

// A scroll past the hysteresis threshold starts an Animated.timing transition (220ms); advancing fake timers
// past that settles it before the assertion, the same as waiting for the real animation to finish on a device.
const scrollTo = async (y: number) => act(async () => { fireEvent.scroll(screen.getByTestId('scroller'), { nativeEvent: { contentOffset: { y } } }); await jest.advanceTimersByTimeAsync(300); });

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
});
