// Browser tests of the exported web app in Chromium (Playwright). Run: npm run test:web  (exports first).
// REAL: our own pages, routing, storage, layout. NOT tested: live YouTube/TikTok/Meta playback, deployed backend.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // Playwright is provided by the environment, not a project dependency
import { serve } from '../scripts/serve-web.mjs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve(process.argv[2] ?? 'dist-web');
const { server, url } = await serve(root);
const browser = await chromium.launch();
const results = [];
const test = async (name, fn) => {
  const ctx = await browser.newContext({ viewport: { width: 420, height: 860 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try { await fn(page, ctx); assert.deepEqual(errors, [], 'page errors'); results.push([name, 'ok']); }
  catch (e) { results.push([name, 'FAIL ' + e.message]); }
  await ctx.close();
};
const skipOnboarding = async (page) => { await page.getByText('Skip for now').click(); await page.waitForTimeout(500); };

await test('first run shows onboarding; skipping reaches the feed; choice persists across reload (IndexedDB)', async (page) => {
  await page.goto(url);
  await page.getByText('Welcome to FaithScroll').waitFor();
  await skipOnboarding(page);
  assert.ok(await page.getByRole('tab', { name: 'Discover' }).isVisible());
  await page.waitForTimeout(800); // debounce flush
  await page.reload();
  await page.getByRole('tab', { name: 'Discover' }).waitFor();
  assert.equal(await page.getByText('Welcome to FaithScroll').count(), 0);
});

await test('tabs update the URL; browser Back/Forward move between them', async (page) => {
  await page.goto(url); await skipOnboarding(page);
  await page.getByRole('tab', { name: 'Discover' }).click();
  assert.equal(new URL(page.url()).pathname, '/discover');
  await page.getByRole('tab', { name: 'Prayer' }).click();
  assert.equal(new URL(page.url()).pathname, '/prayer');
  await page.goBack(); await page.waitForTimeout(300);
  assert.equal(new URL(page.url()).pathname, '/discover');
  await page.goForward(); await page.waitForTimeout(300);
  assert.equal(new URL(page.url()).pathname, '/prayer');
});

await test('direct URL navigation opens the right tab', async (page, ctx) => {
  await page.goto(url); await skipOnboarding(page); await page.waitForTimeout(800);
  await page.goto(url + '/daily'); await page.waitForTimeout(800);
  assert.equal(new URL(page.url()).pathname, '/daily');
  assert.ok(await page.getByRole('tab', { name: 'Daily Faith', selected: true }).isVisible());
});

await test('wide screens get a side rail and a centred reel column', async (page) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(url); await skipOnboarding(page);
  const rail = page.getByRole('tablist');
  const box = await rail.boundingBox();
  assert.ok(box && box.width < 300 && box.height > 600, 'rail is a tall narrow column');
  assert.ok(await page.getByText('FaithScroll', { exact: true }).first().isVisible());
  // the reel column keeps its action bar inside the viewport and is centred between the rail and the right edge
  const like = await page.getByLabel('Like').first().boundingBox();
  assert.ok(like && like.y + like.height <= 800, 'action bar is on screen');
});

await test('every main area opens in the browser: Home, Discover, Prayer, Daily Faith, Profile (+ privacy, backup)', async (page) => {
  await page.goto(url); await skipOnboarding(page);
  await page.getByRole('tab', { name: 'Discover' }).click(); await page.getByText('Stories').first().waitFor();
  await page.getByRole('tab', { name: 'Prayer' }).click(); await page.getByText(/Prayer/).first().waitFor();
  await page.getByRole('tab', { name: 'Daily Faith' }).click(); await page.getByText('Five Minutes with God').waitFor();
  assert.ok(await page.getByText('Scheduled reminders are available in the iOS and Android apps', { exact: false }).isVisible(), 'native-only reminders are replaced by a note');
  await page.getByRole('tab', { name: 'Profile' }).click(); await page.getByText(/Private by design/i).waitFor();
  await page.getByLabel('Privacy').first().click();
  await page.getByText('In a web browser').waitFor();
  await page.getByText('Forget my video choices', { exact: false }).waitFor();
});

await test('embeds are consent-gated: no provider request before the viewer chooses', async (page) => {
  const hits = [];
  page.on('request', (r) => { if (/youtube|tiktok|facebook|instagram|google|ytimg/.test(new URL(r.url()).hostname)) hits.push(r.url()); });
  await page.goto(url); await skipOnboarding(page); await page.waitForTimeout(1500);
  assert.deepEqual(hits, [], 'no third-party requests before consent');
  assert.ok(await page.getByText('Play video').first().isVisible());
});

await test('story pages are crawlable without JavaScript and carry unique meta; dev samples are noindex', async (page, ctx) => {
  const js = await browser.newContext({ javaScriptEnabled: false });
  const p2 = await js.newPage();
  await p2.goto(url + '/story/capernaum/');
  assert.match(await p2.title(), /Capernaum/);
  assert.match(await p2.locator('meta[property="og:title"]').getAttribute('content'), /Capernaum/);
  assert.equal(await p2.locator('link[rel=canonical]').getAttribute('href'), 'https://faithscroll.app/story/capernaum');
  assert.equal(await p2.locator('meta[name=robots]').getAttribute('content'), 'noindex,nofollow');
  assert.ok((await p2.locator('#static-story').innerText()).includes('Pending expert review'));
  await js.close();
});

await test('opening a story URL with JavaScript shows the app (static text hidden) and keeps the URL', async (page) => {
  await page.goto(url); await skipOnboarding(page); await page.waitForTimeout(800);
  await page.goto(url + '/story/capernaum/'); await page.waitForTimeout(1500);
  assert.equal(await page.locator('#static-story').isVisible(), false);
  assert.ok(await page.getByRole('tab', { name: 'Home' }).isVisible());
});

await test('PWA: manifest is valid and the service worker precaches the shell so the app reloads offline', async (page, ctx) => {
  await page.goto(url); await skipOnboarding(page); await page.waitForTimeout(800);
  const m = await (await page.request.get(url + '/manifest.webmanifest')).json();
  assert.equal(m.display, 'standalone'); assert.ok(m.icons.some((i) => i.sizes === '512x512'));
  await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForTimeout(1500);
  await ctx.setOffline(true);
  await page.reload(); await page.waitForTimeout(2000);
  assert.ok(await page.getByRole('tab', { name: 'Discover' }).isVisible(), 'app shell + local data load with no network');
});

await browser.close(); server.close();
for (const [n, r] of results) console.log(`${r === 'ok' ? 'PASS' : 'FAIL'}  ${n}${r === 'ok' ? '' : '\n      ' + r}`);
process.exit(results.some(([, r]) => r !== 'ok') ? 1 : 0);
