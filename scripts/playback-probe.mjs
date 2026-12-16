// REAL playback probe: drives the built web app in Chromium with consent granted, visits every dev video in feed order and records what the
// third-party players actually do (video element state read from inside each provider frame). Nothing is assumed: a platform that does not play
// is recorded as not playing, with the hosts that were blocked. Usage: node scripts/playback-probe.mjs [dist-web]
import { createRequire } from 'node:module';
import path from 'node:path';
import { serve } from './serve-web.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(process.argv[2] ?? 'dist-web');
const { server, url } = await serve(root);
const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP app.faithscroll.test 127.0.0.1', '--autoplay-policy=user-gesture-required'] }); // the real default: no special autoplay allowance
const ctx = await browser.newContext({ viewport: { width: 420, height: 860 } });
await ctx.addInitScript(() => { try { localStorage.setItem('faithscroll.embedConsent.v1', JSON.stringify({ youtube: true, tiktok: true, instagram: true, facebook: true })); } catch { /* */ } });
const page = await ctx.newPage();
const failedHosts = new Map(); // host -> count
page.on('requestfailed', (r) => { try { const h = new URL(r.url()).hostname; failedHosts.set(h, (failedHosts.get(h) ?? 0) + 1); } catch { /* */ } });
await page.goto(url.replace('127.0.0.1', 'app.faithscroll.test')); /* TikTok refuses localhost-style embedder origins (error 2005), so test under a normal hostname */ await page.getByText('Skip for now').click({ timeout: 1500 }).catch(() => {}); await page.waitForTimeout(1500);

const who = () => page.evaluate(() => [...document.querySelectorAll('[aria-label^="Creator "]')].filter((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight; }).map((e) => e.getAttribute('aria-label').replace('Creator ', '')).join('|'));
const scrollTo = async (i) => {
  const m = await page.evaluate(() => { const el = [...document.querySelectorAll('div')].find((d) => /(auto|scroll)/.test(getComputedStyle(d).overflowY) && d.scrollHeight > d.clientHeight * 3); return { top: el.scrollTop, h: el.clientHeight }; });
  const d = i * m.h - m.top; if (d) { await page.mouse.move(210, 300); await page.mouse.wheel(0, d); }
};
/** Every <video> in every frame (cross-origin frames included: Playwright evaluates inside them). */
const videos = async () => {
  const out = [];
  for (const f of page.frames()) {
    if (f === page.mainFrame()) continue;
    const v = await f.evaluate(() => [...document.querySelectorAll('video')].map((e) => ({ paused: e.paused, muted: e.muted, t: Math.round(e.currentTime * 10) / 10, ready: e.readyState, dur: Math.round(e.duration || 0) }))).catch(() => []);
    out.push({ frame: new URL(f.url() || 'about:blank', 'about:blank').hostname || '(sandbox host)', videos: v });
  }
  return out;
};
const isPlaying = (vs) => vs.some((f) => f.videos.some((v) => !v.paused && v.t > 0));
const anyVideo = (vs) => vs.some((f) => f.videos.length);
const clickPlay = async () => {
  for (const f of page.frames()) {
    if (f === page.mainFrame()) continue;
    for (const sel of ['button[aria-label*="Play" i]', '.ytp-large-play-button', 'button[title*="Play" i]', '[aria-label="Play"]', '[role="button"][aria-label*="play" i]', 'div[data-testid*="play" i]', 'video']) {
      const el = f.locator(sel).first();
      if (await el.count().catch(() => 0)) { try { await el.click({ timeout: 2000, force: true }); return sel; } catch { /* next */ } }
    }
  }
  return null;
};

const results = [];
const N = Number(process.env.N ?? 10);
for (let i = Number(process.env.START ?? 0); i < N; i++) {
  const before = new Map(failedHosts);
  const t0 = Date.now();
  await scrollTo(i);
  await page.waitForTimeout(700);
  const name = await who();
  const iframes = await page.locator('iframe').count();
  let firstPlayMs = null, sample = [];
  for (let k = 0; k < 24; k++) { // up to ~12 s for autoplay
    await page.waitForTimeout(500);
    sample = await videos();
    if (isPlaying(sample)) { firstPlayMs = Date.now() - t0; break; }
  }
  const autoplayed = firstPlayMs !== null;
  let manual = null, manualMs = null;
  if (!autoplayed) {
    const t1 = Date.now(); const how = await clickPlay();
    if (how) for (let k = 0; k < 20; k++) { await page.waitForTimeout(500); sample = await videos(); if (isPlaying(sample)) { manualMs = Date.now() - t1; break; } }
    manual = { clicked: how, played: manualMs !== null };
  }
  // buffering check: after starting, does currentTime advance over 3 s?
  let advances = null;
  if (isPlaying(sample)) { const a = (await videos()).flatMap((f) => f.videos).find((v) => !v.paused)?.t ?? 0; await page.waitForTimeout(3000); const b = (await videos()).flatMap((f) => f.videos).find((v) => !v.paused)?.t ?? 0; advances = Math.round((b - a) * 10) / 10; }
  const playingState = (await videos()).flatMap((f) => f.videos).find((v) => !v.paused);
  const text = await page.evaluate(() => (document.body.innerText.match(/no longer available|Couldn.t load this post|Video unavailable|not available/i) ?? [])[0] ?? null);
  const blocked = [...failedHosts].filter(([h, n]) => n > (before.get(h) ?? 0)).map(([h]) => h);
  const note = await page.getByTestId('playback-note').count();
  results.push({ index: i, creator: name, iframesOnPage: iframes, autoplayed, firstPlayMs, manual, advancesIn3s: advances, muted: playingState?.muted ?? null, durationSec: (sample.flatMap((f) => f.videos).find((v) => v.dur) ?? {}).dur ?? null, appShowedProblemCard: text, appShowedManualNote: note > 0, blockedHostsThisPage: blocked, frames: sample.map((f) => `${f.frame}:${f.videos.length}v`) });
  console.log(JSON.stringify(results.at(-1)));
}

// Audio stops when leaving: go back to page 0 from the last page and from a playing page and check nothing is still playing.
const leave = [];
const P = Number(process.env.PLAY_IDX ?? 0); // a page whose video can actually play here (default: first)
for (const [from, to] of [[P, P + 1], [P + 1, P + 2]]) {
  await scrollTo(from); await page.waitForTimeout(3000); await clickPlay(); await page.waitForTimeout(4000);
  const playingBefore = isPlaying(await videos());
  await scrollTo(to); await page.waitForTimeout(800);
  const vs = await videos();
  const still = vs.flatMap((f) => f.videos).filter((v) => !v.paused && v.t > 0).length;
  leave.push({ from, to, playingBefore, framesAfterLeaving: vs.length, videosStillPlayingFromOldPage: still, iframes: await page.locator('iframe').count() });
}
console.log('LEAVE ' + JSON.stringify(leave));

// Panels while watching, then return.
await scrollTo(P); await page.waitForTimeout(3000); await clickPlay(); await page.waitForTimeout(4000);
const posBefore = await who(); const playBefore = isPlaying(await videos());
const click = async (label) => { const b = await page.evaluate((l) => { const e = [...document.querySelectorAll(`[aria-label="${l}"]`)].find((x) => { const r = x.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight && r.width > 0; }); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, label); if (b) await page.mouse.click(b.x, b.y); return !!b; };
const panels = [];
for (const label of ['Heritage', 'Scripture', 'Prayer']) {
  const whoPre = await who(); const opened = await click(label); await page.waitForTimeout(1200); const whoOpen = await who();
  const playingWhileOpen = isPlaying(await videos());
  await page.getByRole('button', { name: 'Close panel' }).last().click().catch(() => {}); await page.waitForTimeout(1500);
  panels.push({ panel: label, opened, videoPlayingWhilePanelOpen: playingWhileOpen, samePostAfter: (await who()) === posBefore, whoBefore: whoPre, whoWhileOpen: whoOpen, whoAfter: await who(), iframes: await page.locator('iframe').count() });
}
const resumed = await (async () => { for (let k = 0; k < 16; k++) { if (isPlaying(await videos())) return true; await page.waitForTimeout(500); } return false; })();
console.log('PANELS ' + JSON.stringify({ posBefore, playedBeforeOpening: playBefore, panels, resumedAfterClosing: resumed }));
console.log('BLOCKED_HOSTS ' + JSON.stringify([...failedHosts].sort((a, b) => b[1] - a[1])));
await browser.close(); server.close();
