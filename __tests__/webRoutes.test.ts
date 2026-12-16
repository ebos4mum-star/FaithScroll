import { parsePath, pathFor, shareUrl } from '../src/web/routes';

test('tab paths round-trip', () => {
  for (const tab of ['home', 'bible', 'daily', 'discover', 'saved', 'settings'] as const) expect(parsePath(pathFor({ kind: 'tab', tab }))).toEqual({ kind: 'tab', tab });
});
test('old five-tab links still work: Prayer opens Daily Faith → Prayer, Profile opens Settings', () => {
  expect(parsePath('/prayer')).toEqual({ kind: 'tab', tab: 'daily', seg: 'prayer' });
  expect(parsePath('/profile')).toEqual({ kind: 'tab', tab: 'settings' });
});
test('post and scripture deep links round-trip, with trailing slash and .html tolerated', () => {
  expect(parsePath('/post/abc-1')).toEqual({ kind: 'post', postId: 'abc-1' });
  expect(parsePath('/story/abc-1/')).toEqual({ kind: 'post', postId: 'abc-1' });
  expect(parsePath('/post/abc-1.html')).toEqual({ kind: 'post', postId: 'abc-1' });
  expect(parsePath(pathFor({ kind: 'scripture', reference: 'Romans 8:28' }))).toEqual({ kind: 'scripture', reference: 'Romans 8:28' });
});
test('unknown or malformed paths fall back to Home', () => {
  expect(parsePath('/nope/x/y')).toEqual({ kind: 'tab', tab: 'home' });
  expect(parsePath('/post/%E0%A4%A')).toEqual({ kind: 'tab', tab: 'home' });
});
test('share links are absolute and never carry personal data', () => {
  expect(shareUrl('https://example.org/', { kind: 'post', postId: 'p1' })).toBe('https://example.org/post/p1');
});
