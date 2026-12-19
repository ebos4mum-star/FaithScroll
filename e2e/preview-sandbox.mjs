// Runs the PRIVATE PREVIEW build inside a frame that imitates a locked-down artifact viewer: sandbox="allow-scripts" (opaque origin:
// no localStorage / IndexedDB / pop-ups / dialogs), and a CSP with no WebAssembly, no cross-site frames, no cross-site network.
// REAL: our app code in a real browser under those restrictions, with the in-page demo community. NOT tested: the actual claude.ai viewer, iOS Safari.
// Usage: node e2e/preview-sandbox.mjs [dist-preview]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve(process.argv[2] ?? 'dist-preview');
const CSP = "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-src 'none'; worker-src blob:";
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (u === '/harness') { res.setHeader('content-type', 'text/html'); res.end('<!doctype html><body style="margin:0"><iframe id="f" src="/app/index.html" sandbox="allow-scripts allow-forms" style="width:390px;height:844px;border:0"></iframe></body>'); return; }
  const f = path.join(root, u.replace(/^\/app\//, ''));
  if (!u.startsWith('/app/') || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.statusCode = 404; res.end('no'); return; }
  res.setHeader('content-type', TYPES[path.extname(f)] ?? 'application/octet-stream'); res.setHeader('content-security-policy', CSP); res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`;
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
const dialogs = []; page.on('dialog', (d) => { dialogs.push(d.message()); d.dismiss(); });
await page.goto(base + '/harness');
const f = page.frameLocator('#f');
const results = [];
const step = async (name, fn) => { try { await fn(); results.push([name, 'ok']); } catch (e) { results.push([name, 'FAIL ' + e.message.split('\n')[0]]); } };
const shot = process.env.SHOTS;

await step('app boots under the viewer restrictions (no WebAssembly, opaque origin) and shows onboarding', async () => { await f.getByText('Welcome to FaithScroll').waitFor({ timeout: 20000 }); });
await step('skipping reaches the feed with the preview banner and a watch-on-provider card (no embedded player)', async () => {
  await f.getByText('Skip for now').click({ timeout: 1500 }).catch(() => {});
  await f.getByText(/Private preview/).first().waitFor({ timeout: 15000 });
  await f.getByTestId('embed-preview').waitFor({ timeout: 15000 });
  assert.equal(await page.locator('iframe').count(), 1, 'no cross-site iframe');
});
if (shot) await page.screenshot({ path: path.join(shot, 'home.png') });
await step('provider link falls back to a real tappable link when pop-ups are blocked', async () => {
  await f.getByRole('button', { name: /^Open on/ }).first().click();
  await f.locator('#fs-link-card a').waitFor({ timeout: 5000 });
  assert.match(await f.locator('#fs-link-card a').getAttribute('href'), /^https:\/\//);
  await f.locator('#fs-link-card button').click();
});
await step('Heritage, Scripture and Prayer panels open', async () => {
  await f.getByRole('button', { name: 'Heritage' }).first().click(); await f.getByText('The story').first().waitFor({ timeout: 8000 });
  await f.getByRole('tab', { name: 'Scripture' }).click(); await f.getByText('Related Scripture').waitFor();
  await f.getByRole('tab', { name: 'Prayer' }).last().click(); await f.getByText(/A prayer for/).first().waitFor();
  await f.getByRole('button', { name: 'Close panel' }).last().click();
});
await step('a private note can be written and saved (local database works without browser storage)', async () => {
  await f.getByRole('button', { name: 'Note' }).first().click();
  const box = f.getByRole('textbox').first(); await box.waitFor({ timeout: 8000 }); await box.fill('Preview note about faith and place.');
  await f.getByRole('button', { name: 'Save note' }).first().click();
  await page.waitForTimeout(600);
  if (shot) await page.screenshot({ path: path.join(shot, 'after-note.png') });
  await f.getByLabel('Close notes').click({ position: { x: 100, y: 200 } });
});
await step('Discover collections open', async () => { if (shot) await page.screenshot({ path: path.join(shot, 'before-discover.png') }); await f.getByRole('tab', { name: 'Discover' }).click(); await f.getByText(/Collections/i).first().waitFor({ timeout: 8000 }); });
await step('Five Minutes with God starts', async () => { await f.getByRole('tab', { name: 'Daily Faith' }).click(); await f.getByText(/Five Minutes with God/i).first().waitFor({ timeout: 8000 }); });
await step('demo community: sign in with the demo code, choose a handle', async () => {
  await f.getByRole('tab', { name: 'Profile' }).click();
  await f.getByLabel('Community account').click();
  await f.getByLabel('Email address').fill('me@example.com');
  await f.getByRole('button', { name: 'Email me a sign-in code' }).click();
  await f.getByLabel('Sign-in code').fill('123456'); await f.getByRole('button', { name: 'Sign in', exact: true }).click();
  await f.getByLabel('Handle').waitFor({ timeout: 8000 });
  await f.getByLabel('Handle').fill('preview_me'); await f.getByLabel('Display name').fill('Preview Me'); await f.getByRole('button', { name: 'Save profile' }).click();
  await f.getByText('Profile saved.').waitFor({ timeout: 8000 });
});
await step('no browser dialogs were needed (confirmations are in-page)', async () => { assert.deepEqual(dialogs, []); });
await step('no uncaught errors', async () => { assert.deepEqual(errors.filter((e) => !/Failed to load resource|favicon|allow-popups/.test(e)), []); });
await b.close(); server.close();
for (const [n, r] of results) console.log(`${r === 'ok' ? 'PASS' : 'FAIL'}  ${n}${r === 'ok' ? '' : '\n      ' + r}`);
console.log(errors.length ? '\nErrors seen:\n' + errors.slice(0, 8).join('\n') : '');
process.exit(results.some(([, r]) => r !== 'ok') ? 1 : 0);
