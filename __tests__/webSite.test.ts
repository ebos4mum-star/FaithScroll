import { POSTS } from '../src/data/posts';
import { appCsp, headersFile, publicPosts, pwaShell, sitemap, storyPage, webManifest } from '../src/web/site';

const INDEX = '<!doctype html><html><head><title>FaithScroll</title><meta name="description" content="x"></head><body><div id="root"></div></body></html>';

test('nothing is public until a human has signed it off (no sample is reviewed today)', () => {
  expect(publicPosts(POSTS)).toEqual([]);
  expect(publicPosts(POSTS, { includeDev: true }).length).toBe(POSTS.length);
  expect(publicPosts(POSTS, { includeDev: true, withdrawn: [POSTS[0].id] }).length).toBe(POSTS.length - 1);
});

test('story pages: unique meta, escaped text, noindex for unreviewed, no Bible text block', () => {
  const html = storyPage(INDEX, POSTS[0], { origin: 'https://example.org/', reviewed: false });
  expect(html).toContain(`<title>${POSTS[0].title.replace(/&/g, '&amp;')} · FaithScroll</title>`);
  expect(html).toContain('noindex,nofollow');
  expect(html).toContain('Pending expert review');
  expect(html).toContain(`https://example.org/story/${POSTS[0].id}`);
  expect(html.match(/<meta name="description"/g)?.length).toBe(1);
  expect(html).toContain('Read them in your own Bible');
});

test('reviewed pages are indexable and listed in the sitemap; unreviewed are not', () => {
  const html = storyPage(INDEX, POSTS[0], { origin: 'https://example.org', reviewed: true });
  expect(html).not.toContain('noindex');
  const map = sitemap('https://example.org', [{ post: POSTS[0], reviewed: true }, { post: POSTS[1], reviewed: false }]);
  expect(map).toContain(`/story/${POSTS[0].id}`);
  expect(map).not.toContain(POSTS[1].id);
});

test('PWA shell, manifest and headers', () => {
  expect(pwaShell(INDEX)).toContain('rel="manifest"');
  expect(pwaShell(INDEX)).toContain('<script src="/register-sw.js" defer></script>');
  expect(pwaShell(INDEX)).not.toMatch(/<script>/); // no inline script, so app pages can forbid unsafe-inline
  expect(webManifest().display).toBe('standalone');
  const h = headersFile({ supabaseHost: 'x.supabase.co' });
  expect(h).toContain("frame-ancestors 'none'");
  expect(h).toContain('https://x.supabase.co');
  expect(h).toContain('youtube-nocookie.com');
  expect(appCsp()).not.toMatch(/script-src[^;]*unsafe-inline/);
  expect(appCsp()).not.toMatch(/script-src[^;]*https:/);
  expect(h).toMatch(/\/embed\/\*\n {2}Content-Security-Policy:/);
  expect(h).not.toMatch(/^\/\*$/m); // per-path rules so strict and embed policies never overlap
});
