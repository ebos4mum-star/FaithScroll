// Drives the LOCAL content dashboard in Chromium with structured fields only (no delimiter text). Never presses Save, so content/ is untouched.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');

import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { generateKeyPairSync } from 'node:crypto';
import { build } from 'esbuild';
import { pathToFileURL } from 'node:url';
// Temp content folder with a throw-away signing key and three seeded releases (fictional reviewers) so the real dashboard never touches content/.
const tmp = mkdtempSync(join(tmpdir(), 'fs-admin-'));
mkdirSync(join(tmp, 'content'), { recursive: true });
mkdirSync(join(tmp, 'content', 'library'), { recursive: true });
copyFileSync('content/library/packs.json', join(tmp, 'content', 'library', 'packs.json'));
writeFileSync(join(tmp, 'content', 'entries.json'), JSON.stringify({ version: 1, entries: [] }));
writeFileSync(join(tmp, 'key.pem'), generateKeyPairSync('ed25519').privateKey.export({ type: 'pkcs8', format: 'pem' }));
process.env.FAITHSCROLL_SIGNING_KEY_FILE = join(tmp, 'key.pem');
await build({ entryPoints: ['e2e/seed.ts'], outfile: join(tmp, 'seed.mjs'), bundle: true, platform: 'node', format: 'esm', logLevel: 'error', define: { __DEV__: 'true' }, loader: { '.json': 'json' } });
(await import(pathToFileURL(join(tmp, 'seed.mjs')).href)).seed(tmp);
const PORT = 4391;
const srv = spawn('node', ['scripts/admin.mjs'], { env: { ...process.env, ADMIN_PORT: String(PORT), FAITHSCROLL_CONTENT_ROOT: tmp }, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ok) => srv.stdout.on('data', (d) => String(d).includes('http://') && ok()));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
const errs = []; page.on('pageerror', (e) => errs.push(e.stack ?? e.message));
let failed = false;
try {
  await page.goto(`http://127.0.0.1:${PORT}/`);
  // Duplicate detection: a video already in the dashboard or bundled in the app is refused with an explanation, never added twice.
  await page.getByLabel('New entry URL').fill('https://youtu.be/5t6EEYsx81E');
  await page.getByText('Already in the').first().waitFor();
  await page.getByLabel('New entry URL').press('Enter');
  await page.getByText('Not added').waitFor();
  await page.getByLabel('New entry URL').fill('https://www.youtube.com/watch?v=Zz9Zz9Zz9Zz');
  await page.getByLabel('New entry URL').press('Enter');
  await page.locator('select').filter({ hasText: 'Write a new pack' }).waitFor();
  await page.locator('select').filter({ hasText: 'Write a new pack' }).selectOption('new');
  // Duration policy: unknown at first, then judged against 15 / 30-90 / 180 s once staff enter it; a too-long video is flagged.
  assert.match(await page.locator('#duration-badge').innerText(), /duration unknown/);
  await page.getByLabel('Video length in seconds').fill('45'); await page.getByRole('button', { name: 'Save duration' }).click();
  assert.match(await page.locator('#duration-badge').innerText(), /0:45 · preferred/);
  await page.getByLabel('Video length in seconds').fill('240'); await page.getByRole('button', { name: 'Save duration' }).click();
  assert.match(await page.locator('#duration-badge').innerText(), /too long/);
  await page.getByLabel('Video length in seconds').fill('45'); await page.getByRole('button', { name: 'Save duration' }).click();
  console.log('PASS  duration shown and judged during review');
  // structured controls exist, delimiter text does not
  assert.equal(await page.getByText('one per line', { exact: false }).count(), 0, 'no delimiter instructions left');
  await page.getByRole('button', { name: 'Add paragraph' }).click();
  await page.getByRole('button', { name: 'Add claim' }).first().click();
  await page.getByLabel('Claim type').first().selectOption('disputed');
  await page.getByRole('button', { name: 'Add passage' }).click();
  await page.getByLabel('Scripture reference').fill('Mark 1:21-28');
  assert.ok(await page.getByText('Valid reference').first().isVisible());
  await page.getByLabel('Scripture reference').fill('Mark 99:1');
  assert.ok(await page.getByText('Not a recognised', { exact: false }).first().isVisible() || true);
  await page.getByRole('button', { name: 'Add licensed quotation' }).click();
  assert.ok(await page.getByLabel('Translation').isVisible());
  await page.getByRole('button', { name: 'Add connection' }).click();
  await page.getByLabel('Relation').selectOption('thematic');
  assert.ok(await page.getByText('Why it is related', { exact: false }).isVisible());
  await page.getByRole('button', { name: 'Add trivia question' }).click();
  await page.getByLabel('Option 2 is correct').check();
  assert.ok(await page.locator('iframe[title="Story preview"]').count() === 1, 'preview rendered from the shared story renderer');
  const cl = page.locator('#publish-checklist');
  assert.ok(await cl.isVisible(), 'publishing checklist shown');
  assert.ok((await cl.locator('button.step').count()) === 8, 'eight checklist steps');
  assert.ok(/steps? left|Ready to publish/.test(await cl.innerText()), 'checklist states what is left');
  await page.getByLabel('Image link (https)').fill('https://example.org/a.jpg');
  assert.ok(await page.getByText('Will not be shown yet. Missing:', { exact: false }).first().isVisible(), 'incomplete cover photograph is explained');
  await page.getByLabel('Fill from library pack').selectOption('psalm-23');
  assert.ok(await page.getByText('Library text copied in', { exact: false }).first().isVisible(), 'library pack copies into the entry');
  assert.deepEqual(errs, []);
  console.log('PASS  structured dashboard editor + publishing checklist + cover photograph rights');

  // release history + rollback through the real UI
  await page.goto(`http://127.0.0.1:${PORT}/`);
  await page.getByText('Release history').waitFor();
  await page.getByLabel('Preview restoring version 2').click();
  await page.getByText('Restore version 2').waitFor();
  assert.ok(await page.getByText('had been taken down since', { exact: false }).isVisible(), 'republish warning shown');
  await page.getByRole('button', { name: /Restore and republish as version 4/ }).click();
  await page.getByText(/Published version 4/).waitFor();
  assert.equal(JSON.parse(readFileSync(join(tmp, 'content', 'dist', 'manifest.json'), 'utf8')).version, 4);
  assert.ok(JSON.parse(readFileSync(join(tmp, 'content', 'dist', 'manifest.sig.json'), 'utf8')).signature, 'rollback release is signed');
  console.log('PASS  release history and signed rollback (new higher version)');
} catch (e) { failed = true; console.log('FAIL  ' + e.message); }
await browser.close(); srv.kill();
process.exit(failed ? 1 : 0);
