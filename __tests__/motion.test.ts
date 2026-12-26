import { hapticPattern } from '../src/ui/motion';

describe('haptics policy', () => {
  it('plays a short pulse on Android and on browsers that support vibration, nothing elsewhere', () => {
    expect(hapticPattern('tap', 'android', false)).toBe(8);
    expect(hapticPattern('success', 'android', false)).toEqual([0, 10, 60, 14]);
    expect(hapticPattern('tap', 'web', true)).toBe(8);
    expect(hapticPattern('tap', 'web', false)).toBeNull();
    expect(hapticPattern('tap', 'ios', true)).toBeNull();
  });
});
