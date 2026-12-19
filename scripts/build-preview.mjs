#!/usr/bin/env node
// Builds the PRIVATE PREVIEW: the real web app compiled with EXPO_PUBLIC_PREVIEW=1 and adapted to run inside a locked-down
// viewer frame (relative paths, no service worker, no WebAssembly, demo community). Output: dist-preview/ (index.html + one JS bundle).
// Nothing is deployed by this script. Usage: node scripts/build-preview.mjs [--out dist-preview]
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const i = process.argv.indexOf('--out');
const out = join(root, i >= 0 ? process.argv[i + 1] : 'dist-preview');
rmSync(out, { recursive: true, force: true });
const r = spawnSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', out], { cwd: root, stdio: 'inherit', env: { ...process.env, EXPO_PUBLIC_PREVIEW: '1', EXPO_PUBLIC_SUPABASE_URL: '', EXPO_PUBLIC_SUPABASE_ANON_KEY: '', EXPO_PUBLIC_CATALOG_URL: '' } });
if (r.status !== 0) process.exit(r.status ?? 1);

for (const f of ['sql-wasm.wasm', 'sw.js', 'register-sw.js', '_headers', 'manifest.webmanifest', 'robots.txt', 'sitemap.xml', 'metadata.json', 'embed', 'icons']) rmSync(join(out, f), { recursive: true, force: true });

// The artifact host reserves names starting with "_", so Expo's `_expo/` folder is renamed to `app/` (paths in html + bundles rewritten).
import { renameSync } from 'node:fs';
renameSync(join(out, '_expo'), join(out, 'app'));
const walkAll = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walkAll(p) : [p]; });
for (const f of walkAll(join(out, 'app')).filter((x) => x.endsWith('.js'))) writeFileSync(f, readFileSync(f, 'utf8').replaceAll('/_expo/static/', '/app/static/'));

let html = readFileSync(join(out, 'index.html'), 'utf8');
html = html.replaceAll('_expo/static/', 'app/static/').replace(/(src|href)="\/(?!\/)/g, '$1="./')                       // absolute -> relative
  .replace(/<link rel="manifest"[^>]*>\s*/g, '').replace(/<link rel="icon"[^>]*>\s*/g, '').replace(/<script[^>]*register-sw[^>]*><\/script>\s*/g, '')
  .replace(/<title>[^<]*<\/title>/, '<title>FaithScroll (private preview)</title>\n<meta name="claude:search" content="A private interactive preview of FaithScroll, a visual Bible-discovery app: a vertical feed of Bible stories and videos, a Discover page of collections, daily five-minute prayer journeys, a prayer wall and a personal notes library. Warm ivory, charcoal and gold with editorial serif type. Works like a mobile social app; also known as a Bible reels app.">');
if (!html.includes('claude:search')) throw new Error('title replacement failed');
writeFileSync(join(out, 'index.html'), html);
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(out);
console.log(`Preview ready in ${out}: ${files.length} files, ${(files.reduce((a, f) => a + statSync(f).size, 0) / 1048576).toFixed(1)} MiB`);
for (const f of files) console.log('  ', f.slice(out.length + 1), (statSync(f).size / 1024).toFixed(0) + ' KiB');
