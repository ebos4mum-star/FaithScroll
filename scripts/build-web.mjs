#!/usr/bin/env node
// Builds the static public web app into dist-web/ (no deployment; upload it to any static host yourself).
//   npm run web:build                      reviewed content only (today: no story pages, since nothing has human sign-off)
//   npm run web:build -- --include-dev     also pre-render development samples, marked noindex (local/preview)
//   --origin https://your.domain  --out dir  --skip-export (reuse an existing export in --out)
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : d; };
const out = join(root, arg('--out', 'dist-web'));
const origin = arg('--origin', process.env.SITE_ORIGIN ?? 'https://faithscroll.app');
const includeDev = process.argv.includes('--include-dev');

if (!process.argv.includes('--skip-export')) {
  rmSync(out, { recursive: true, force: true });
  const r = spawnSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', out], { cwd: root, stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

const tmp = join(root, 'admin', '.build');
mkdirSync(tmp, { recursive: true });
await build({ entryPoints: [join(root, 'scripts', 'web-site-entry.ts')], outfile: join(tmp, 'site.mjs'), bundle: true, platform: 'node', format: 'esm', target: 'node20', logLevel: 'error', loader: { '.json': 'json' }, absWorkingDir: root });
const site = await import(pathToFileURL(join(tmp, 'site.mjs')).href + '?t=' + Date.now());

// Posts: the bundled development set plus anything in the generated catalog (content/dist), de-duplicated by id.
const posts = new Map(site.POSTS.map((p) => [p.id, p]));
const itemsDir = join(root, 'content', 'dist', 'items', 'post');
if (existsSync(itemsDir)) for (const f of readdirSync(itemsDir)) { try { const b = JSON.parse(readFileSync(join(itemsDir, f), 'utf8')); if (b.post) posts.set(b.post.id, b.post); } catch { /* skip */ } }
let withdrawn = [];
try { withdrawn = JSON.parse(readFileSync(join(root, 'content', 'dist', 'manifest.json'), 'utf8')).removed?.filter((r) => r.kind === 'post').map((r) => r.id) ?? []; } catch { /* no catalog yet */ }
const list = site.publicPosts([...posts.values()], { includeDev, withdrawn });

const indexPath = join(out, 'index.html');
const shell = site.pwaShell(readFileSync(indexPath, 'utf8'));
writeFileSync(indexPath, shell);
for (const { post, reviewed } of list) {
  const dir = join(out, 'story', post.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), site.storyPage(shell, post, { origin, reviewed }));
}
writeFileSync(join(out, 'manifest.webmanifest'), JSON.stringify(site.webManifest(), null, 2));
writeFileSync(join(out, 'sitemap.xml'), site.sitemap(origin, list));
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin.replace(/\/+$/, '')}/sitemap.xml\n`);
writeFileSync(join(out, '_headers'), site.headersFile({ supabaseHost: process.env.SUPABASE_HOST, catalogHost: process.env.CATALOG_HOST }));

// Service worker: precache the app shell only (hashed bundles, wasm, icons). Story pages are fetched on demand.
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const shellFiles = walk(out).map((p) => '/' + relative(out, p).split('\\').join('/')).filter((u) => !u.startsWith('/story/') && !/^\/(sw\.js|_headers|sitemap\.xml|robots\.txt)$/.test(u));
const id = createHash('sha256').update(shellFiles.join() + readFileSync(indexPath, 'utf8')).digest('hex').slice(0, 12);
const sw = readFileSync(join(root, 'public', 'sw.js'), 'utf8').replace('__BUILD__', id).replace('__PRECACHE__', JSON.stringify(['/', ...shellFiles]));
writeFileSync(join(out, 'sw.js'), sw);
console.log(`Web build ready in ${relative(root, out)} (build ${id}); ${list.length} story page(s) pre-rendered${includeDev ? ' (dev samples, noindex)' : ''}.`);
