import { shareLink } from '../src/web/share';

test('uses the system share sheet with a FaithScroll link, not the provider URL', async () => {
  const share = jest.fn().mockResolvedValue(undefined);
  expect(await shareLink('https://x.org', 'p1', 'T', { share, clipboard: undefined } as never)).toBe('shared');
  expect(share).toHaveBeenCalledWith({ title: 'T', url: 'https://x.org/post/p1' });
});
test('falls back to copying the link, then reports failure', async () => {
  const writeText = jest.fn().mockResolvedValue(undefined);
  expect(await shareLink('https://x.org', 'p1', 'T', { clipboard: { writeText } } as never)).toBe('copied');
  expect(writeText).toHaveBeenCalledWith('https://x.org/post/p1');
  expect(await shareLink('https://x.org', 'p1', 'T', {} as never)).toBe('failed');
});
test('a dismissed share sheet is not an error', async () => {
  const share = jest.fn().mockRejectedValue(Object.assign(new Error('x'), { name: 'AbortError' }));
  expect(await shareLink('https://x.org', 'p1', 'T', { share } as never)).toBe('shared');
});
