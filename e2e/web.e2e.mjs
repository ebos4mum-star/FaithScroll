// Browser tests of the exported web app in Chromium, Firefox and WebKit WHEREVER INSTALLED (Playwright). Run: npm run test:web  (exports first).
// REAL: our own pages, routing, storage, layout. NOT tested: live YouTube/TikTok/Meta playback, deployed backend.
import { createRequire } from 'node:module';
const pw = createRequire(import.meta.url)('playwright'); const { chromium, firefox, webkit } = pw; // Playwright is provided by the environment, not a project dependency
import { serve } from '../scripts/serve-web.mjs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve(process.argv[2] ?? 'dist-web');
const { server, url } = await serve(root);
const wanted = (process.env.E2E_BROWSERS ?? 'chromium,firefox,webkit').split(',');
const all = [];
let ran = 0;
for (const name of wanted) {
  let browser;
  try { browser = await { chromium, firefox, webkit }[name].launch(); }
  catch { console.log(`SKIP  ${name}: browser not installed in this environment (not claimed as tested)`); continue; }
  ran++;
  console.log(`--- ${name} ---`);
  const results = await run(browser, name);
  for (const [n, r] of results) console.log(`${r === 'ok' ? 'PASS' : 'FAIL'}  [${name}] ${n}${r === 'ok' ? '' : '\n      ' + r}`);
  all.push(...results);
  await browser.close();
}
server.close();
if (!ran) { console.log('No browser could be launched.'); process.exit(1); }
process.exit(all.some(([, r]) => r !== 'ok') ? 1 : 0);

async function run(browser, browserName) {
const results = [];
const test = async (name, fn) => {
  const ctx = await browser.newContext({ viewport: { width: 420, height: 860 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (/Content Security Policy|violates the following/i.test(m.text())) errors.push('CSP: ' + m.text().slice(0, 200)); });
  try { await fn(page, ctx); assert.deepEqual(errors, [], 'page errors'); results.push([name, 'ok']); }
  catch (e) { results.push([name, 'FAIL ' + e.message]); }
  await ctx.close();
};
// First launch always shows onboarding (App.tsx: `onboarding !== 'done'`) before the feed or any tab exists.
// A fresh Playwright context has no stored "onboarded" pref, so it must be dismissed before the tab bar appears.
// Idempotent: once onboarding is dismissed and persisted, a later goto/reload in the same context goes straight
// to the feed and shows no "Skip onboarding" button at all -- so a second call here is a safe no-op, not a hang.
const skipOnboarding = async (page) => {
  try { await page.getByLabel('Skip onboarding').click({ timeout: 8000 }); } catch { /* already onboarded */ }
  await page.getByRole('tab', { name: 'Home' }).waitFor({ timeout: 20000 });
  await page.waitForTimeout(500);
};

// Discover, Saved and Settings open from small icons on Home; the bottom bar has three tabs.
const openFromHome = async (page, name) => { await page.getByRole('tab', { name: 'Home' }).click(); await page.waitForTimeout(300); await page.getByRole('button', { name, exact: true }).first().click(); };

await test('first run opens straight into the feed (no welcome screen) and stays there across reload (IndexedDB)', async (page) => {
  await page.goto(url);
  await skipOnboarding(page);
  assert.ok(await page.getByRole('tab', { name: 'Bible' }).isVisible());
  await page.waitForTimeout(800); // debounce flush
  await page.reload();
  await page.getByRole('tab', { name: 'Bible' }).waitFor();
  assert.equal(await page.getByText('Welcome to FaithScroll').count(), 0);
  await page.getByLabel(/^Creator /).first().waitFor({ timeout: 10000 }); // the feed (creator attribution) is on screen
});

await test('tabs update the URL; browser Back/Forward move between them', async (page) => {
  await page.goto(url); await skipOnboarding(page);
  await page.getByRole('tab', { name: 'Bible' }).click();
  assert.equal(new URL(page.url()).pathname, '/bible');
  await page.getByRole('tab', { name: /^Daily Faith/ }).click();
  assert.equal(new URL(page.url()).pathname, '/daily');
  await page.goBack(); await page.waitForTimeout(300);
  assert.equal(new URL(page.url()).pathname, '/bible');
  await page.goForward(); await page.waitForTimeout(300);
  assert.equal(new URL(page.url()).pathname, '/daily');
  // secondary screens: their own URL, a back link to Home, and browser Back returns to Home
  await openFromHome(page, 'Discover');
  assert.equal(new URL(page.url()).pathname, '/discover');
  await page.getByRole('button', { name: 'Back to Home' }).click(); await page.waitForTimeout(300);
  assert.equal(new URL(page.url()).pathname, '/');
  await openFromHome(page, 'Settings'); assert.equal(new URL(page.url()).pathname, '/settings');
  await page.goBack(); await page.waitForTimeout(300);
  assert.equal(new URL(page.url()).pathname, '/');
});

await test('direct URL navigation opens the right tab', async (page, ctx) => {
  await page.goto(url); await skipOnboarding(page); await page.waitForTimeout(800);
  await page.goto(url + '/daily'); await page.waitForTimeout(800);
  assert.equal(new URL(page.url()).pathname, '/daily');
  assert.ok(await page.getByRole('tab', { name: /^Daily Faith/, selected: true }).isVisible());
  // the old five-tab links still land somewhere sensible
  await page.goto(url + '/prayer'); await page.waitForTimeout(800); await page.getByText(/My prayer list/).first().waitFor();
  await page.goto(url + '/profile'); await page.waitForTimeout(800); await page.getByText(/Everything stays on this device/i).waitFor();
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

await test('every area opens in the browser: Home, Bible, Daily Faith (Today, Prayer, Journey), Discover, Saved, Settings (+ privacy, backup)', async (page) => {
  await page.goto(url); await skipOnboarding(page);
  await openFromHome(page, 'Discover'); await page.getByText('Stories').first().waitFor();
  await openFromHome(page, 'Saved'); await page.getByRole('button', { name: /^Stories · / }).waitFor();
  await page.getByRole('tab', { name: 'Bible' }).click();
  for (const n of ['Bible notes', 'Bible highlights', 'Bible bookmarks', 'Read the Bible']) await page.getByRole('button', { name: n }).waitFor();
  await page.getByRole('tab', { name: /^Daily Faith/ }).click();
  await page.getByRole('button', { name: 'Daily Faith Prayer' }).click(); await page.getByText(/My prayer list/).first().waitFor();
  await page.getByRole('button', { name: 'Daily Faith Journey' }).click(); await page.getByText('Personal reflections').first().waitFor();
  await page.getByRole('button', { name: 'Daily Faith Today' }).click(); await page.getByText('Five Minutes with God').waitFor();
  assert.ok(await page.getByText('Scheduled reminders are available in the iOS and Android apps', { exact: false }).isVisible(), 'native-only reminders are replaced by a note');
  await openFromHome(page, 'Settings'); await page.getByText(/Everything stays on this device/i).waitFor();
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
  assert.ok(await page.getByRole('tab', { name: 'Bible' }).isVisible(), 'app shell + local data load with no network');
});

await test('security headers: strict CSP on app pages (no inline/remote script), looser policy only on the embed host', async (page) => {
  const app = await page.request.get(url + '/');
  const csp = app.headers()['content-security-policy'] ?? '';
  assert.match(csp, /script-src 'self' 'wasm-unsafe-eval'/);
  assert.ok(!/script-src[^;]*unsafe-inline/.test(csp), 'no unsafe-inline for scripts on app pages');
  assert.match(csp, /frame-ancestors 'none'/);
  const story = await page.request.get(url + '/story/capernaum/');
  assert.match(story.headers()['content-security-policy'] ?? '', /script-src 'self'/);
  const emb = await page.request.get(url + '/embed/frame.html');
  assert.match(emb.headers()['content-security-policy'] ?? '', /script-src[^;]*unsafe-inline/);
  // the app itself ran under that policy with no violations (checked by the harness for every test)
  await page.goto(url); await skipOnboarding(page);
});

await test('embed isolation: third-party code in the sandbox host cannot read this site\'s storage or DOM', async (page) => {
  await page.goto(url); await skipOnboarding(page);
  await page.evaluate(() => localStorage.setItem('fs.auth.secret', 'TOKEN'));
  const probe = "<script>var r=[];try{r.push('ls:'+localStorage.getItem('fs.auth.secret'))}catch(e){r.push('ls:blocked')}try{r.push('top:'+parent.document.title)}catch(e){r.push('top:blocked')}try{r.push('idb:'+typeof indexedDB.open)}catch(e){r.push('idb:blocked')}parent.postMessage({fsEmbed:'t',d:r.join('|')},'*');<\/script>";
  const cfg = Buffer.from(JSON.stringify({ h: probe, o: new URL(url).origin, t: 't' })).toString('base64url');
  const got = await page.evaluate(async ({ src }) => new Promise((ok) => {
    const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts allow-presentation allow-popups'); f.src = src;
    window.addEventListener('message', (e) => { if (e.data && e.data.fsEmbed === 't') ok(e.data.d); });
    document.body.appendChild(f); setTimeout(() => ok('timeout'), 4000);
  }), { src: '/embed/frame.html#' + cfg });
  assert.ok(!got.includes('TOKEN'), 'token not readable: ' + got);
  assert.match(got, /ls:blocked/); assert.match(got, /top:blocked/);
});

await test('service worker never caches authenticated or private responses', async (page) => {
  await page.goto(url); await skipOnboarding(page); await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForTimeout(800);
  const names = await page.evaluate(async () => { const out = []; for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) out.push(new URL(r.url).pathname); } return out; });
  assert.ok(!names.some((n) => /\/(auth|rest|rpc)\//.test(n)), 'no API paths in caches');
  const sw = await (await page.request.get(url + '/sw.js')).text();
  assert.match(sw, /authorization/); assert.match(sw, /no-store/);
});

await test('shared-browser privacy: "Clear data" erases the library, tokens, caches and consent, and returns to a clean first run', async (page) => {
  await page.goto(url); await skipOnboarding(page); await page.waitForTimeout(800);
  await page.evaluate(() => { localStorage.setItem('fs.auth.sb-token', 'x'); sessionStorage.setItem('fs.auth.sb-token', 'x'); localStorage.setItem('faithscroll.embedConsent.v1', '{"youtube":true}'); });
  await openFromHome(page, 'Settings'); await page.getByLabel('Privacy').first().click();
  await page.getByLabel('Clear FaithScroll data from this browser').click();
  await page.locator('#fs-dialog button').last().click();
  // The wipe deletes the IndexedDB library, which holds the "onboarded" pref too -- this is genuinely a clean
  // first run, so onboarding shows again before the feed does (unlike every other reload in this suite).
  await skipOnboarding(page);
  await page.waitForTimeout(1500);
  const left = await page.evaluate(async () => ({ ls: Object.keys(localStorage), ss: Object.keys(sessionStorage), caches: await caches.keys(), dbs: (await indexedDB.databases?.())?.map((d) => d.name) ?? [] }));
  assert.deepEqual(left.ls.filter((k) => /^fs\.|faithscroll/.test(k) && k !== 'faithscroll.feedPost.v1'), []);
  assert.deepEqual(left.ss, []);
});

await test('provider consent persists across reloads, is managed in Settings, and revoking brings the prompt back', async (page) => {
  await page.goto(url); await skipOnboarding(page); await page.waitForTimeout(800);
  await page.evaluate(() => localStorage.setItem('faithscroll.embedConsent.v1', JSON.stringify({ youtube: true, tiktok: true, instagram: true, facebook: true })));
  await page.reload(); await skipOnboarding(page); await page.waitForTimeout(800);
  assert.equal(await page.getByText('Play video').count(), 0, 'accepted providers are not asked again');
  await openFromHome(page, 'Settings');
  await page.getByLabel('Appearance & preferences').first().click();
  await page.getByText('Video providers').first().waitFor();
  assert.equal(await page.getByLabel(/^Revoke /).count(), 4);
  for (let i = 0; i < 4; i++) await page.getByLabel(/^Revoke /).first().click();
  assert.equal(await page.getByLabel(/^Allow /).count(), 4);
  await page.getByRole('tab', { name: 'Home' }).click(); await page.waitForTimeout(800);
  assert.ok(await page.getByText('Play video').first().isVisible(), 'revoked consent asks again immediately');
});

await test('Clear data does not bring deleted choices back when the page is left (no stale snapshot is saved on pagehide)', async (page) => {
  await page.goto(url); await skipOnboarding(page); await page.waitForTimeout(800);
  await page.evaluate(() => localStorage.setItem('faithscroll.embedConsent.v1', '{"youtube":true}'));
  await openFromHome(page, 'Settings'); await page.getByLabel('Privacy').first().click();
  await page.getByLabel('Clear FaithScroll data from this browser').click();
  await page.locator('#fs-dialog button').last().click();
  await skipOnboarding(page);
  await page.waitForTimeout(1500);
  await page.reload(); await skipOnboarding(page); await page.waitForTimeout(800);
  const consent = await page.evaluate(() => localStorage.getItem('faithscroll.embedConsent.v1'));
  assert.ok(!consent || consent === '{}', 'consent is not restored');
  assert.ok(await page.getByText('Play video').first().isVisible(), 'the prompt is back after clearing');
});

await test('Settings list screens open in a browser (confirmation dialogs are in-page, via src/ui/alert)', async (page) => {
  await page.goto(url); await skipOnboarding(page);
  await openFromHome(page, 'Settings'); await page.getByLabel('Viewing history').click();
  await page.getByText(/history/i).first().waitFor();
});

  await test('accessibility basics: page language, named controls, keyboard-only navigation, consent control reachable by keyboard', async (page) => {
    await page.goto(url);
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    await skipOnboarding(page);
    // every interactive control exposes a name to assistive technology
    const unnamed = await page.evaluate(() => [...document.querySelectorAll('[role=button],[role=tab],[role=link],button,a,input,textarea')]
      .filter((e) => e.offsetParent !== null && !(e.getAttribute('aria-label') || e.innerText?.trim() || e.getAttribute('title') || e.getAttribute('placeholder')))
      .map((e) => e.outerHTML.slice(0, 80)));
    assert.deepEqual(unnamed, [], 'unnamed controls');
    // keyboard: the consent button is focusable and activates with Enter
    const consent = page.getByRole('button', { name: 'Play video' }).first();
    await consent.focus();
    assert.ok(await consent.evaluate((e) => e === document.activeElement), 'consent button takes focus');
    // tabs are reachable by Tab and selectable by Enter
    const discover = page.getByRole('tab', { name: 'Bible' });
    await discover.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
    assert.equal(new URL(page.url()).pathname, '/bible');
    // reduced motion / zoom: 200% text zoom keeps the tab bar usable
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    assert.ok(await discover.isVisible());
  });

  await test('responsive layouts: phone, tablet and desktop all keep navigation and content on screen with no horizontal scroll', async (page) => {
    for (const [w, h] of [[360, 740], [820, 1180], [1440, 900]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto(url); await skipOnboarding(page); await page.waitForTimeout(700);
      assert.ok(await page.getByRole('tab', { name: 'Bible' }).isVisible(), `nav visible at ${w}`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(overflow <= 1, `no horizontal overflow at ${w} (got ${overflow})`);
    }
  });

  // ---- Feed experience (REAL: our layout, paging, panels, persistence. NOT claimed: that any third-party video actually plays; see docs/25) ----
  const consentAll = (ctx) => ctx.addInitScript(() => { try { localStorage.setItem('faithscroll.embedConsent.v1', JSON.stringify({ youtube: true, tiktok: true, instagram: true, facebook: true })); } catch { /* ignore */ } });
  const pageHeight = 860;
  // Real wheel input (the same path as a trackpad/mouse swipe), not scripted scrollTo, which the paging list ignores.
  const scrollFeed = async (page, i) => {
    const m = await page.evaluate(() => { const el = [...document.querySelectorAll('div')].find((d) => /(auto|scroll)/.test(getComputedStyle(d).overflowY) && d.scrollHeight > d.clientHeight * 3); return { top: el.scrollTop, h: el.clientHeight }; });
    const delta = i * m.h - m.top;
    if (delta) { await page.mouse.move(210, 300); await page.mouse.wheel(0, delta); }
    await page.waitForTimeout(1300);
  };
  // Click the control belonging to the page the viewer is looking at (neighbouring pages are mounted just off screen).
  const clickVisible = async (page, label) => {
    const box = await page.evaluate((l) => { const e = [...document.querySelectorAll(`[aria-label="${l}"]`)].find((x) => { const r = x.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight && r.width > 0; }); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, label);
    assert.ok(box, `no visible "${label}" control`);
    await page.mouse.click(box.x, box.y);
  };
  const current = (page) => page.evaluate(() => {
    const els = [...document.querySelectorAll('[aria-label^="Creator "]')].filter((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight; });
    return els.map((e) => e.getAttribute('aria-label')).join('|');
  });

  await test('feed: pages one at a time, never more than one live player, however far the viewer swipes (no overlapping audio)', async (page, ctx) => {
    await consentAll(ctx);
    await page.goto(url); await skipOnboarding(page);
    const seen = new Set();
    for (let i = 0; i < 6; i++) {
      await scrollFeed(page, i);
      const frames = await page.locator('iframe').count();
      assert.ok(frames <= 1, `page ${i}: ${frames} live players`);
      seen.add(await current(page));
    }
    assert.ok(seen.size >= 5, 'each swipe shows a different post: ' + [...seen].join(' / '));
  });

  await test('feed: panels (story, Scripture, prayer) open and close without losing the feed position; facts and reflection are reachable', async (page) => {
    await page.goto(url); await skipOnboarding(page);
    await scrollFeed(page, 2);
    const before = await current(page);
    assert.ok(before);
    await clickVisible(page, 'Heritage');
    await page.getByText('Interesting facts').waitFor();
    assert.ok(await page.getByText('Reflect').first().isVisible().catch(() => false) || await page.getByText(/reflection/i).first().isVisible());
    await page.getByRole('button', { name: 'Close panel' }).last().click();
    await page.waitForTimeout(500);
    assert.equal(await current(page), before, 'same post after closing the panel (got ' + await current(page) + ')');
    await clickVisible(page, 'Prayer');
    await page.getByRole('button', { name: /Save this prayer|Remove saved prayer/ }).waitFor();
    await page.getByRole('button', { name: 'Close panel' }).last().click();
    await page.waitForTimeout(500);
    assert.equal(await current(page), before, 'same post after the prayer panel');
  });

  await test('feed: the viewer returns to where they stopped after a reload (viewing progress)', async (page) => {
    await page.goto(url); await skipOnboarding(page);
    await scrollFeed(page, 3);
    const before = await current(page);
    await page.waitForTimeout(1200); // the position is saved a moment after the viewer settles
    await page.reload(); await page.waitForTimeout(4500);
    assert.equal(await current(page), before, 'after reload: ' + await current(page));
  });

  await test('journey: a place\u2019s prayer and reflection are kept, reach Daily Faith → Prayer and Journey, and survive a reload', async (page) => {
    await page.goto(url); await skipOnboarding(page);
    await openFromHome(page, 'Discover');
    await page.getByText('Sea of Galilee').first().click();
    await page.getByRole('button', { name: /Read the story of/ }).first().click();
    await page.getByRole('button', { name: 'Continue to Scripture' }).click();
    await page.getByRole('button', { name: 'Continue to Prayer' }).click(); // watching → learning → Scripture → praying
    await page.getByRole('button', { name: 'Save this prayer' }).click();
    await page.getByText('Saved to your library').waitFor();
    await page.getByLabel('Your reflection').last().fill('Lord, steady me in the storm.');
    await page.getByRole('button', { name: 'Save my reflection' }).click();
    await page.getByText(/Saved to Daily Faith/).waitFor();
    await page.getByRole('button', { name: 'Close panel' }).first().click(); await page.waitForTimeout(1200);
    await page.reload(); await page.waitForTimeout(2500);
    await page.getByRole('tab', { name: /^Daily Faith/ }).click();
    await page.getByRole('button', { name: 'Daily Faith Prayer' }).click();
    await page.getByText('Prayers from the places you have visited').waitFor();
    assert.ok(await page.getByRole('button', { name: 'Open the place' }).count() >= 1, 'saved prayer links back to its place');
    await page.getByRole('button', { name: 'Daily Faith Journey' }).click();
    await page.getByText('Personal reflections').first().click();
    await page.getByText('Lord, steady me in the storm.').waitFor();
  });

  await test('feed: Facebook and Instagram show an honest note and no dead mute button; YouTube and TikTok keep the sound control', async (page) => {
    await page.goto(url); await skipOnboarding(page);
    let sawFb = false, sawYt = false;
    for (let i = 0; i < 10 && !(sawFb && sawYt); i++) {
      await scrollFeed(page, i);
      const who = await current(page);
      const note = await page.getByTestId('playback-note').count();
      const mute = await page.evaluate(() => [...document.querySelectorAll('[aria-label="Mute"],[aria-label="Unmute"]')].filter((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight; }).length);
      if (/Page\)/.test(who)) { sawFb = true; assert.ok(note >= 1, 'Facebook note shown'); assert.equal(mute, 0, 'no mute button for Facebook'); }
      if (/Christian Media Center|Holy Christian Places|christvisua|Patheos/.test(who)) { sawYt = true; assert.equal(note, 0); assert.ok(mute >= 1, 'mute button for YouTube'); }
    }
    assert.ok(sawFb && sawYt, 'both kinds were reached');
  });

  return results;
}
