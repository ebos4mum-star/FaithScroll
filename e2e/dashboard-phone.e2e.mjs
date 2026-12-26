// Drives the built PHONE dashboard (dist-dashboard) in a phone-sized Chromium against a FAKE GitHub (page.route). Nothing real is contacted.
// Verifies: connect screen, load, new photo slideshow, structured photo fields, save through the contents API, no sideways scroll, no secret in the page.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const dir = process.argv[2] ?? 'dist-dashboard';
assert.ok(existsSync(join(dir, 'index.html')), 'run npm run dashboard:build first');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/json', '.txt': 'text/plain' };
const srv = createServer((req, res) => { const p = req.url === '/' ? '/index.html' : req.url.split('?')[0]; const f = join(dir, p); if (!existsSync(f)) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': types[extname(f)] ?? 'application/octet-stream' }); res.end(readFileSync(f)); });
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const port = srv.address().port;

let text = JSON.stringify({ version: 1, entries: [] }); let sha = 'sha-1'; const puts = []; let dispatched = 0;
const TOKEN = 'github_pat_' + 'e2etoken'.repeat(5);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
await page.route('https://api.github.com/**', async (route) => {
  const r = route.request(); const url = r.url(); const m = r.method();
  assert.equal(r.headers().authorization, `Bearer ${TOKEN}`);
  const json = (status, body) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }, body: JSON.stringify(body) });
  if (m === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
  if (/\/repos\/me\/FaithScroll-content$/.test(url)) return json(200, { private: true });
  if (url.includes('/contents/content/entries.json') && m === 'GET') return json(200, { content: Buffer.from(text).toString('base64'), sha });
  if (url.includes('/contents/') && m === 'GET') return json(404, { message: 'Not Found' });
  if (url.includes('/contents/content/entries.json') && m === 'PUT') { const b = JSON.parse(r.postData()); assert.equal(b.branch, 'main'); assert.equal(b.sha, sha); text = Buffer.from(b.content, 'base64').toString('utf8'); sha = 'sha-2'; puts.push(JSON.parse(text)); return json(200, { content: { sha } }); }
  if (url.includes('/dispatches')) { dispatched++; return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } }); }
  return json(404, {});
});
let failed = false;
try {
  await page.goto(`http://127.0.0.1:${port}/`);
  await page.getByText('Connect your content repository').waitFor();
  await page.getByLabel('Owner').fill('me'); await page.getByLabel('Repository').fill('FaithScroll-content'); await page.getByLabel('Token').fill(TOKEN);
  await page.getByRole('button', { name: 'Connect' }).click();
  await page.getByRole('button', { name: 'New photo slideshow' }).waitFor();
  await page.getByRole('button', { name: 'New photo slideshow' }).click();
  await page.getByText('Photo slideshow (2 of 12 photos)').waitFor();
  const fields = page.getByLabel('Image link (https)');
  const base = await fields.count(); // slideshow photos (+ the story's optional cover photo field, if shown)
  assert.ok(base >= 2);
  await fields.nth(0).fill('https://images.example.org/a.jpg'); await fields.nth(1).fill('https://images.example.org/b.jpg');
  await page.getByRole('button', { name: 'Add photo' }).click();
  assert.equal(await page.getByLabel('Image link (https)').count(), base + 1);
  assert.match(await page.locator('#slide-status').textContent(), /Not ready to publish\. Missing: .*alt text/);
  await page.getByRole('button', { name: 'Save' }).first().click();
  await page.getByText('Saved.').waitFor();
  assert.equal(puts.length, 1); assert.equal(puts[0].entries[0].slides.length, 3); assert.equal(puts[0].entries[0].url, '');
  // phone layout: nothing wider than the screen, controls big enough to tap
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 1, `sideways scroll of ${overflow}px`);
  const small = await page.evaluate(() => [...document.querySelectorAll('button,input')].filter((e) => e.offsetParent && e.type !== 'checkbox' && e.getBoundingClientRect().height < 40).length);
  assert.equal(small, 0, 'tap targets under 40px');
  // the token is kept only in this browser's storage, never rendered into the page
  assert.ok(!(await page.content()).includes(TOKEN));
  // an incomplete draft cannot advance: the checks refuse it, and nothing is dispatched
  await page.getByRole('button', { name: 'Move to review' }).click();
  await page.getByText(/Cannot move to review/).waitFor();
  assert.equal(dispatched, 0);
  assert.deepEqual(errs, []);
  console.log('PASS  phone dashboard: connect, new slideshow, structured photo fields, save via contents API, phone layout, publish blocked until checks pass');
} catch (e) { failed = true; console.error('FAIL', e.message); await page.screenshot({ path: process.env.TMPDIR ? join(process.env.TMPDIR, 'dash-fail.png') : '/tmp/dash-fail.png' }).catch(() => {}); }
await browser.close(); srv.close();
process.exit(failed ? 1 : 0);
