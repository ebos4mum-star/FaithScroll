/**
 * Production isolation: with development content off, the bundled posts/trivia/probes are empty, and the build tooling refuses to
 * enable development content on a hosting build. (The real bundle is scanned by scripts/verify-production-bundle.mjs.)
 */
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { headersFile, pwaShell, storyPage, NOINDEX_META, PRELAUNCH_ROBOTS_TXT } from '../src/web/site';
import { CATALOG_POSTS } from '../src/data/posts';

const g = globalThis as unknown as { __DEV__: boolean };
function loadPosts(dev: boolean, flag?: string) {
  const prevDev = g.__DEV__; const prevFlag = process.env.EXPO_PUBLIC_DEV_CONTENT;
  g.__DEV__ = dev; if (flag === undefined) delete process.env.EXPO_PUBLIC_DEV_CONTENT; else process.env.EXPO_PUBLIC_DEV_CONTENT = flag;
  try { let m!: typeof import('../src/data/posts'); jest.isolateModules(() => { m = require('../src/data/posts'); }); return m; }
  finally { g.__DEV__ = prevDev; if (prevFlag === undefined) delete process.env.EXPO_PUBLIC_DEV_CONTENT; else process.env.EXPO_PUBLIC_DEV_CONTENT = prevFlag; }
}

describe('production isolation', () => {
  it('development mode keeps all the sample content', () => {
    const m = loadPosts(true);
    expect(m.HAS_DEV_CONTENT).toBe(true);
    // Lower than before the vertical-only video standard: it now withholds every regular (non-Short) YouTube video
    // and non-Reel Facebook video from POSTS, so fewer of the original sample rows reach the dev feed.
    expect(m.POSTS.length).toBeGreaterThan(10);
    expect(m.PROBES.length).toBeGreaterThan(0);
    expect(m.DEV_TRIVIA.length).toBeGreaterThan(0);
  });

  it('a production build (no __DEV__, no flag) bundles no posts, trivia, probes or owner entries', () => {
    const m = loadPosts(false);
    expect(m.HAS_DEV_CONTENT).toBe(false);
    for (const k of ['POSTS', 'CATALOG_POSTS', 'DEV_LOCATION_POSTS', 'OWNER_POSTS', 'OWNER_TRIVIA', 'DEV_TRIVIA', 'PROBES', 'OWNER_ISSUES'] as const) expect(m[k]).toEqual([]);
  });

  it('only the exact opt-in flag turns development content on in a non-dev build', () => {
    expect(loadPosts(false, '1').HAS_DEV_CONTENT).toBe(true);
    for (const v of ['0', 'true', 'yes', '']) expect(loadPosts(false, v).HAS_DEV_CONTENT).toBe(false);
  });

  it('the test environment itself still sees the samples (so every other test keeps its fixtures)', () => {
    expect(CATALOG_POSTS.length).toBeGreaterThan(0);
  });

  function loadJourneys(dev: boolean, flag?: string) {
    const prevDev = g.__DEV__; const prevFlag = process.env.EXPO_PUBLIC_DEV_CONTENT;
    g.__DEV__ = dev; if (flag === undefined) delete process.env.EXPO_PUBLIC_DEV_CONTENT; else process.env.EXPO_PUBLIC_DEV_CONTENT = flag;
    try { let m!: typeof import('../src/pilgrimage/journeys'); jest.isolateModules(() => { m = require('../src/pilgrimage/journeys'); }); return m; }
    finally { g.__DEV__ = prevDev; if (prevFlag === undefined) delete process.env.EXPO_PUBLIC_DEV_CONTENT; else process.env.EXPO_PUBLIC_DEV_CONTENT = prevFlag; }
  }

  // Item 7 (FaithScroll — Complete the Biblical Curriculum): "review the recently added Parables of Jesus journey
  // and ensure unapproved material cannot appear in production." None of src/data/locations.ts's or
  // src/pilgrimage/events.ts's content has a named theological/biblical reviewer yet (reviewStatus is 'draft' for
  // every event), so a genuine production build must see NO journeys at all — not just no Parables of Jesus.
  it('a production build (no __DEV__, no flag) publishes no journeys at all, Parables of Jesus included', () => {
    const dev = loadJourneys(true);
    expect(dev.PUBLISHED_JOURNEYS.find((j) => j.id === 'parables-of-jesus')).toBeDefined(); // visible in dev, as intended
    const prod = loadJourneys(false);
    expect(prod.PUBLISHED_JOURNEYS).toEqual([]);
    expect(prod.JOURNEYS.find((j) => j.id === 'parables-of-jesus')).toBeDefined(); // the definition still exists...
    // ...it is just never exposed as a published journey outside a development build.
  });

  it('only the exact opt-in flag restores journeys in a non-dev build', () => {
    expect(loadJourneys(false, '1').PUBLISHED_JOURNEYS.length).toBeGreaterThan(0);
    for (const v of ['0', 'true', 'yes', '']) expect(loadJourneys(false, v).PUBLISHED_JOURNEYS).toEqual([]);
  });

  it.each([
    ['--include-dev', { CF_PAGES: '1' }, ['--include-dev']],
    ['EXPO_PUBLIC_DEV_CONTENT', { GITHUB_ACTIONS: 'true', EXPO_PUBLIC_DEV_CONTENT: '1' }, []],
    ['EXPO_PUBLIC_PREVIEW', { CF_PAGES: '1', EXPO_PUBLIC_PREVIEW: '1' }, []],
  ])('the build script refuses %s on a hosting build, before building anything', (_n, env, args) => {
    const r = spawnSync(process.execPath, [join(__dirname, '..', 'scripts', 'build-web.mjs'), '--skip-export', '--out', 'dist-guard-test', ...args], { env: { ...process.env, ...env }, encoding: 'utf8' });
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/Refusing to build/);
  });
});

describe('pre-launch search engine blocking', () => {
  it('robots.txt disallows everything and names no sitemap', () => {
    expect(PRELAUNCH_ROBOTS_TXT).toContain('Disallow: /');
    expect(PRELAUNCH_ROBOTS_TXT).not.toMatch(/Allow: \/|Sitemap/);
  });
  it('headers add X-Robots-Tag only when pre-launch', () => {
    expect(headersFile({ prelaunch: true })).toContain('X-Robots-Tag: noindex, nofollow, noarchive');
    expect(headersFile()).not.toContain('X-Robots-Tag');
  });
  it('the app shell and story pages carry one noindex tag when pre-launch, even for reviewed posts', () => {
    const shell = pwaShell('<html><head><title>x</title></head><body></body></html>', { prelaunch: true });
    expect(shell.split(NOINDEX_META).length - 1).toBe(1);
    const post = CATALOG_POSTS[0];
    const page = storyPage(shell.replace('<body>', '<body><div id="root"></div>'), post, { origin: 'https://x.test', reviewed: true, prelaunch: true });
    expect(page.split('name="robots"').length - 1).toBe(1);
    const launched = storyPage('<html><head><title>x</title></head><body><div id="root"></div></body></html>', post, { origin: 'https://x.test', reviewed: true });
    expect(launched).not.toContain('noindex');
  });
});
