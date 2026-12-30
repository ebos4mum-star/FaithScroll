jest.mock('react-native-webview', () => {
  const R = require('react');
  const { View } = require('react-native');
  return { WebView: class extends R.Component { render() { return R.createElement(View); } } };
});

import { formatCount } from '../src/feed/PostPage';

describe('formatCount', () => {
  it('shows small counts exactly', () => {
    expect(formatCount(0)).toBe('0');
    expect(formatCount(1)).toBe('1');
    expect(formatCount(999)).toBe('999');
  });
  it('formats thousands as K', () => {
    expect(formatCount(1000)).toBe('1K');
    expect(formatCount(1200)).toBe('1.2K');
    expect(formatCount(12500)).toBe('12.5K');
    expect(formatCount(999999)).toBe('999.9K');
  });
  it('formats millions as M', () => {
    expect(formatCount(1000000)).toBe('1M');
    expect(formatCount(2_340_000)).toBe('2.3M');
  });
  it('truncates rather than rounds, matching common feed conventions', () => {
    expect(formatCount(1999)).toBe('1.9K');
  });
});
