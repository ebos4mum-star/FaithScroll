// Interaction crawl of the private-preview build: for each main area, clicks every labelled button once on a fresh page and reports controls
// that throw errors or change nothing at all (possible dead buttons). Chromium only; a review aid, not a substitute for the e2e tests.
// Usage: node e2e/journey-crawl.mjs [dist-preview]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? 'dist-preview');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.ico': 'image/x-icon' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); r.end(b); } }); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/`;
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const AREAS = ['Home', 'Discover', 'Prayer', 'Daily Faith', 'Profile'];
const SKIP = /^(Delete|Clear|Sign out|Skip for now|Continue)/i;
const fresh = async (area) => {
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url); await page.getByRole('button', { name: 'Skip for now' }).click({ timeout: 20000 }).catch(() => {});
  await page.getByRole('tab', { name: area }).first().click({ timeout: 20000 }); await page.waitForTimeout(600);
  return { page, errors };
};
const report = [];
for (const area of AREAS) {
  let { page } = await fresh(area);
  const names = await page.getByRole('button').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || e.textContent?.trim() || '').filter((n) => n && n.length < 80));
  await page.close();
  const uniq = [...new Set(names)].filter((n) => !SKIP.test(n)).slice(0, 40);
  for (const name of uniq) {
    const { page: p, errors } = await fresh(area);
    try {
      const btn = p.getByRole('button', { name, exact: true }).first();
      const snap = () => p.evaluate(() => document.body.innerHTML.length + '|' + document.body.innerText.length + '|' + document.querySelectorAll('[aria-selected="true"],[aria-pressed="true"]').length);
      const before = await snap(); const popup = p.waitForEvent('popup', { timeout: 700 }).catch(() => null);
      await btn.click({ timeout: 4000 }); await p.waitForTimeout(500); const after = await snap();
      if (errors.length) report.push([area, name, 'ERROR ' + errors[0]]);
      else if (before === after && !(await popup)) report.push([area, name, 'no visible effect']);
    } catch (e) { report.push([area, name, 'could not click: ' + String(e.message).split('\n')[0]]); }
    await p.close();
  }
  console.log(`${area}: ${uniq.length} buttons tried`);
}
console.log(report.length ? 'FINDINGS\n' + report.map((r) => `  [${r[0]}] ${r[1]} — ${r[2]}`).join('\n') : 'No dead or failing buttons found.');
await browser.close(); srv.close();
