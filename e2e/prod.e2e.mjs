// Browser check of the PRODUCTION build (npm run test:prod): no sample content, a polished empty state, and not indexable before launch.
// REAL: the production export served locally in Chromium. NOT tested: the live signed catalog (no catalog is published yet).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { serve } from '../scripts/serve-web.mjs';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve(process.argv[2] ?? 'dist-prod');
const { server, url } = await serve(root);
let browser;
try { browser = await chromium.launch(); } catch { console.log('SKIP  chromium not installed (not claimed as tested)'); server.close(); process.exit(0); }
const results = [];
const test = async (name, fn) => {
  const ctx = await browser.newContext({ viewport: { width: 420, height: 860 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try { await fn(page); assert.deepEqual(errors, [], 'page errors'); results.push([name, 'ok']); }
  catch (e) { results.push([name, 'FAIL ' + e.message]); }
  await ctx.close();
};

await test('production home shows the empty state, never a sample video', async (page) => {
  const hits = [];
  page.on('request', (r) => { if (/youtube|ytimg|tiktok|facebook|instagram/.test(new URL(r.url()).hostname)) hits.push(r.url()); });
  await page.goto(url);
  await page.getByText('New stories are on their way').waitFor({ timeout: 20000 });
  assert.ok(await page.getByRole('button', { name: 'Check again' }).isVisible());
  assert.equal(await page.getByText('Play video').count(), 0);
  assert.deepEqual(hits, []);
  await page.getByRole('button', { name: 'Check again' }).click();
  await page.getByText('New stories are on their way').waitFor();
});

await test('the other four tabs open without sample content and without errors', async (page) => {
  await page.goto(url);
  await page.getByText('New stories are on their way').waitFor({ timeout: 20000 });
  for (const tab of ['Discover', 'Prayer', 'Daily Faith', 'Profile']) {
    await page.getByRole('tab', { name: tab }).click();
    await page.waitForTimeout(1200);
    assert.equal(await page.getByText('Capernaum').count(), 0, `${tab}: no sample place`);
    assert.equal(await page.getByText('Your library did not open').count(), 0, `${tab}: an empty catalog is not an error`);
  }
});

await test('Daily Faith explains that the first journey is being prepared', async (page) => {
  await page.goto(url);
  await page.getByRole('tab', { name: 'Daily Faith' }).click();
  await page.getByText('Today’s journey is almost ready').waitFor({ timeout: 20000 });
});

await test('pre-launch: pages, headers and robots.txt all tell search engines to stay away', async (page) => {
  await page.goto(url);
  assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex,nofollow');
  assert.match(readFileSync(path.join(root, 'robots.txt'), 'utf8'), /Disallow: \//);
  assert.doesNotMatch(readFileSync(path.join(root, 'robots.txt'), 'utf8'), /Sitemap|Allow: \//);
  assert.match(readFileSync(path.join(root, '_headers'), 'utf8'), /X-Robots-Tag: noindex, nofollow, noarchive/);
  assert.equal((await import('node:fs')).existsSync(path.join(root, 'sitemap.xml')), false, 'no sitemap before launch');
});

await browser.close(); server.close();
for (const [n, r] of results) console.log(`${r === 'ok' ? 'PASS' : 'FAIL'}  [production] ${n}${r === 'ok' ? '' : '\n      ' + r}`);
process.exit(results.some(([, r]) => r !== 'ok') ? 1 : 0);
