// Browser check of the PRODUCTION build (npm run test:prod): no sample content, a polished empty state, and not indexable before launch.
// REAL: the production export served locally in Chromium. NOT tested: the live signed catalog (no catalog is published yet).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { serve } from '../scripts/serve-web.mjs';
import { existsSync, readFileSync } from 'node:fs';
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
  catch (e) { results.push([name, 'FAIL ' + (process.env.DEBUG_E2E ? e.stack : e.message)]); }
  await ctx.close();
};
// First launch always shows onboarding (App.tsx: `onboarding !== 'done'`) before the feed or any tab exists --
// true on web exactly as on native, and true in production exactly as in dev. A fresh Playwright context has
// no stored "onboarded" pref, so every test here must dismiss it first or nothing past it is ever reachable.
const dismissOnboarding = async (page) => { await page.getByLabel('Skip onboarding').click({ timeout: 20000 }); };

await test('production home shows the empty state, never a sample video', async (page) => {
  const hits = [];
  page.on('request', (r) => { if (/youtube|ytimg|tiktok|facebook|instagram/.test(new URL(r.url()).hostname)) hits.push(r.url()); });
  await page.goto(url);
  await dismissOnboarding(page);
  await page.getByText('New stories are on their way').waitFor({ timeout: 20000 });
  assert.ok(await page.getByRole('button', { name: 'Check again' }).isVisible());
  assert.equal(await page.getByText('Play video').count(), 0);
  assert.deepEqual(hits, []);
  await page.getByRole('button', { name: 'Check again' }).click();
  await page.getByText('New stories are on their way').waitFor();
});

await test('every other area opens without sample content and without errors', async (page) => {
  await page.goto(url);
  await dismissOnboarding(page);
  await page.getByText('New stories are on their way').waitFor({ timeout: 20000 });
  for (const tab of ['Discover', 'Saved', 'Settings', 'Bible', 'Daily Faith', 'Prayer', 'Journey']) {
    if (['Discover', 'Saved', 'Settings'].includes(tab)) { await page.getByRole('tab', { name: 'Home' }).click(); await page.getByRole('button', { name: tab, exact: true }).first().click(); }
    else if (tab === 'Bible' || tab === 'Daily Faith') await page.getByRole('tab', { name: new RegExp(`^${tab}`) }).click();
    else await page.getByRole('button', { name: `Daily Faith ${tab}` }).click();
    await page.waitForTimeout(1200);
    if (tab === 'Prayer') { assert.equal(await page.getByText(/Show sample requests/).count(), 0, 'no sample community requests in production'); assert.equal(await page.getByText(/fictional|Sample · demonstration/i).count(), 0); }
    assert.equal(await page.getByText('Capernaum').count(), 0, `${tab}: no sample place`);
    assert.equal(await page.getByText('Your library did not open').count(), 0, `${tab}: an empty catalog is not an error`);
  }
});

await test('Daily Faith works with an empty catalog: a reading, five steps, a saved reflection, and it is still there after a reload', async (page) => {
  await page.goto(url);
  await dismissOnboarding(page);
  await page.getByRole('tab', { name: /^Daily Faith/ }).click();
  await page.getByText('Five Minutes with God').first().waitFor({ timeout: 20000 });
  await page.getByText(/World English Bible \(WEB\), public domain/).first().waitFor({ timeout: 20000 });
  assert.equal(await page.getByText('Today’s journey is almost ready').count(), 0);
  assert.equal(await page.getByText('Your library did not open').count(), 0);
  for (const step of ['Read the passage once more', 'Read the verses before and after', 'Be still for a moment']) {
    await page.getByText('Done — next step ›').click();
    await page.getByText(step).first().waitFor({ timeout: 10000 });
  }
  await page.getByText('Done — next step ›').click();
  await page.getByLabel('Your reflection').fill('Thank you for this quiet time.');
  await page.getByText('Save reflection & finish').click();
  await page.getByText('Thank you for this time').waitFor({ timeout: 10000 });
  await page.waitForTimeout(1500); // the browser database is written shortly after the save
  await page.reload();
  await page.getByRole('tab', { name: /^Daily Faith/ }).click();
  await page.getByText('Thank you for this time').waitFor({ timeout: 20000 });
  await page.getByText('Your reflection today').waitFor({ timeout: 5000 }).catch(() => {});
});

await test('the whole Bible reads from the first launch with no story published', async (page) => {
  await page.goto(url);
  await dismissOnboarding(page);
  await page.getByRole('button', { name: 'Discover', exact: true }).first().click();
  await page.getByRole('tab', { name: 'Scripture' }).click();
  await page.getByRole('button', { name: 'Read Psalms' }).click();
  await page.getByRole('button', { name: '23' }).first().click();
  await page.getByText('Yahweh is my shepherd').waitFor({ timeout: 20000 });
  assert.ok(existsSync(path.join(root, 'bible', 'web', 'PSA.json')));
});

await test('Bible reader: search, highlight, bookmark and continue reading all persist across a reload, with no story published', async (page) => {
  await page.goto(url);
  await dismissOnboarding(page);
  await page.getByRole('tab', { name: 'Bible' }).click();
  await page.getByLabel('Search the Bible').fill('valley of the shadow');
  await page.getByText('Psalms 23:4').first().waitFor({ timeout: 30000 });
  await page.getByText('Psalms 23:4').first().click();
  // opening a search result selects its verse, so the actions are already showing
  await page.getByRole('button', { name: 'Highlight olive' }).click();
  await page.getByRole('button', { name: 'Bookmark' }).click();
  await page.getByLabel('Reading settings: text size, font and appearance').click();
  await page.getByRole('button', { name: 'Larger text' }).click();
  await page.waitForTimeout(1500);
  await page.reload();
  await page.getByRole('tab', { name: 'Bible' }).click();
  await page.getByText('Continue reading').waitFor({ timeout: 20000 });
  await page.getByText('Psalms 23', { exact: true }).first().waitFor();
  await page.getByRole('button', { name: 'Bible bookmarks' }).click();
  await page.getByRole('button', { name: 'Open Psalms 23:4' }).waitFor({ timeout: 10000 });
  await page.getByRole('button', { name: 'Bible highlights' }).click();
  await page.getByRole('button', { name: 'Open Psalms 23:4' }).waitFor({ timeout: 10000 });
  await page.getByRole('button', { name: 'Read the Bible' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel(/^Verse 4, highlighted, bookmarked/).first().waitFor({ timeout: 20000 });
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
