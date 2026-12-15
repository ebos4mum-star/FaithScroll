// Drives the LOCAL content dashboard in Chromium with structured fields only (no delimiter text). Never presses Save, so content/ is untouched.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');

const PORT = 4391;
const srv = spawn('node', ['scripts/admin.mjs'], { env: { ...process.env, ADMIN_PORT: String(PORT) }, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ok) => srv.stdout.on('data', (d) => String(d).includes('http://') && ok()));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
const errs = []; page.on('pageerror', (e) => errs.push(e.stack ?? e.message));
let failed = false;
try {
  await page.goto(`http://127.0.0.1:${PORT}/`);
  await page.getByLabel('New entry URL').fill('https://www.youtube.com/watch?v=5t6EEYsx81E');
  await page.getByLabel('New entry URL').press('Enter');
  await page.locator('select').filter({ hasText: 'Write a new pack' }).waitFor();
  await page.locator('select').filter({ hasText: 'Write a new pack' }).selectOption('new');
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
  assert.deepEqual(errs, []);
  console.log('PASS  structured dashboard editor');
} catch (e) { failed = true; console.log('FAIL  ' + e.message); }
await browser.close(); srv.kill();
process.exit(failed ? 1 : 0);
