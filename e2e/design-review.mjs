// Captures real Chromium screenshots of the exported web app for owner design review.
// Usage: node e2e/design-review.mjs <dist-web> <out-dir> [tag]. These are WEB screenshots only: not native visual verification.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { serve } from '../scripts/serve-web.mjs';
import path from 'node:path';
import fs from 'node:fs';

const root = path.resolve(process.argv[2] ?? 'dist-web');
const out = path.resolve(process.argv[3] ?? 'design-review');
const only = process.env.ONLY?.split(',');
fs.mkdirSync(out, { recursive: true });
const { server, url } = await serve(root);
const b = await chromium.launch();
const VIEWS = { mobile: { width: 390, height: 844 }, tablet: { width: 820, height: 1180 }, desktop: { width: 1440, height: 900 } };
const STEPS = [
  ['home', async () => {}],
  ['heritage', async (p) => { await p.getByRole('button', { name: /Heritage/i }).first().click(); await p.waitForTimeout(700); }],
  ['scripture', async (p) => { await p.getByRole('button', { name: /^Scripture/i }).first().click(); await p.waitForTimeout(700); }],
  ['prayer-panel', async (p) => { await p.getByRole('button', { name: /^Prayer/i }).first().click(); await p.waitForTimeout(700); }],
  ['discover', async (p) => { await p.getByRole('tab', { name: 'Discover' }).click(); await p.waitForTimeout(900); }],
  ['prayer-wall', async (p) => { await p.getByRole('tab', { name: 'Prayer' }).click(); await p.waitForTimeout(900); }],
  ['prayer-samples', async (p) => { await p.getByRole('tab', { name: 'Prayer' }).click(); await p.waitForTimeout(700); await p.getByRole('button', { name: /Show sample requests/ }).click(); await p.waitForTimeout(900); }],
  ['daily', async (p) => { await p.getByRole('tab', { name: /Daily/ }).click(); await p.waitForTimeout(900); }],
  ['profile', async (p) => { await p.getByRole('tab', { name: 'Profile' }).click(); await p.waitForTimeout(900); }],
  ['onboarding', null],
];
for (const [vname, vp] of Object.entries(VIEWS)) for (const scheme of ['light', 'dark']) {
  for (const [sname, step] of STEPS) {
    if (only && !only.includes(sname)) continue;
    const ctx = await b.newContext({ viewport: vp, colorScheme: scheme, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    try {
      await p.goto(url);
      if (step === null) { await p.getByText('Welcome to FaithScroll').waitFor(); await p.waitForTimeout(500); }
      else {
        await p.getByText('Skip for now').click({ timeout: 1500 }).catch(() => {}); await p.waitForTimeout(1200);
        // panels are reached from the feed; tabs from anywhere
        await step(p);
      }
      await p.screenshot({ path: path.join(out, `${vname}-${scheme}-${sname}.png`) });
    } catch (e) { console.log('FAILED', vname, scheme, sname, e.message.split('\n')[0]); }
    await ctx.close();
  }
}
// pre-rendered story page (public, no JS needed)
const storyDir = path.join(root, 'story');
const stories = fs.existsSync(storyDir) ? fs.readdirSync(storyDir).filter((d) => fs.existsSync(path.join(storyDir, d, 'index.html'))) : [];
if (stories[0] && (!only || only.includes('story'))) for (const [vname, vp] of Object.entries(VIEWS)) for (const scheme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: vp, colorScheme: scheme, javaScriptEnabled: false });
  const p = await ctx.newPage(); await p.goto(`${url}/story/${stories[0]}`); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(out, `${vname}-${scheme}-story-page.png`), fullPage: false }); await ctx.close();
}
await b.close(); server.close();
console.log('done', fs.readdirSync(out).length, 'files');
