#!/usr/bin/env node
// Builds the static public web app into dist-web/ (no deployment; upload it to any static host yourself).
//   npm run web:build                      reviewed content only (today: no story pages, since nothing has human sign-off)
//   npm run web:build -- --include-dev     also pre-render development samples, marked noindex (local/preview)
//   --launch                               lift the pre-launch search-engine block (default: every page, header and robots.txt says noindex)
//   --origin https://your.domain  --out dir  --skip-export (reuse an existing export in --out)
//
// Production isolation: without --include-dev the app bundle contains NO sample videos, unreviewed packs or owner draft records; the feed fills only from the
// signed catalog. --include-dev, EXPO_PUBLIC_PREVIEW and EXPO_PUBLIC_CATALOG_ALLOW_UNSIGNED are all refused on a hosting build (CF_PAGES / GITHUB_ACTIONS),
// and every non-dev build is scanned for development markers.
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
const launched = process.argv.includes('--launch');
const prelaunch = !launched;
const onHost = !!(process.env.CF_PAGES || process.env.GITHUB_ACTIONS);
if (onHost && (includeDev || process.env.EXPO_PUBLIC_DEV_CONTENT === '1' || process.env.EXPO_PUBLIC_PREVIEW === '1' || process.env.EXPO_PUBLIC_CATALOG_ALLOW_UNSIGNED === '1')) {
  console.error('Refusing to build: development content (--include-dev, EXPO_PUBLIC_DEV_CONTENT, EXPO_PUBLIC_PREVIEW) or an unsigned catalog (EXPO_PUBLIC_CATALOG_ALLOW_UNSIGNED) must never be enabled on a hosting build.');
  process.exit(1);
}
if (!includeDev && process.env.EXPO_PUBLIC_DEV_CONTENT) console.warn('Ignoring EXPO_PUBLIC_DEV_CONTENT: it only applies together with --include-dev.');
// The flag is set by this script alone; a stray value in the environment cannot switch it on.
const devContent = includeDev ? '1' : '';

if (!process.argv.includes('--skip-export')) {
  rmSync(out, { recursive: true, force: true });
  const r = spawnSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', out], { cwd: root, stdio: 'inherit', env: { ...process.env, EXPO_PUBLIC_DEV_CONTENT: devContent, EXPO_PUBLIC_PREVIEW: '' } });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

const tmp = join(root, 'admin', '.build');
mkdirSync(tmp, { recursive: true });
await build({ entryPoints: [join(root, 'scripts', 'web-site-entry.ts')], outfile: join(tmp, 'site.mjs'), bundle: true, platform: 'node', format: 'esm', target: 'node20', logLevel: 'error', loader: { '.json': 'json' }, absWorkingDir: root, define: { __DEV__: includeDev ? 'true' : 'false', 'process.env.EXPO_PUBLIC_DEV_CONTENT': JSON.stringify(devContent) } });
const site = await import(pathToFileURL(join(tmp, 'site.mjs')).href + '?t=' + Date.now());

// Posts: the bundled development set plus anything in the generated catalog (content/dist), de-duplicated by id.
const posts = new Map(site.POSTS.map((p) => [p.id, p]));
const itemsDir = join(root, 'content', 'dist', 'items', 'post');
if (existsSync(itemsDir)) for (const f of readdirSync(itemsDir)) { try { const b = JSON.parse(readFileSync(join(itemsDir, f), 'utf8')); if (b.post) posts.set(b.post.id, b.post); } catch { /* skip */ } }
let withdrawn = [];
try { withdrawn = JSON.parse(readFileSync(join(root, 'content', 'dist', 'manifest.json'), 'utf8')).removed?.filter((r) => r.kind === 'post').map((r) => r.id) ?? []; } catch { /* no catalog yet */ }
const list = site.publicPosts([...posts.values()], { includeDev, withdrawn });

const indexPath = join(out, 'index.html');
const shell = site.pwaShell(readFileSync(indexPath, 'utf8'), { prelaunch });
writeFileSync(indexPath, shell);
for (const { post, reviewed } of list) {
  const dir = join(out, 'story', post.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), site.storyPage(shell, post, { origin, reviewed, prelaunch }));
}
writeFileSync(join(out, 'manifest.webmanifest'), JSON.stringify(site.webManifest(), null, 2));
if (prelaunch) writeFileSync(join(out, 'robots.txt'), site.PRELAUNCH_ROBOTS_TXT); // no sitemap before launch
else {
  writeFileSync(join(out, 'sitemap.xml'), site.sitemap(origin, list));
  writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin.replace(/\/+$/, '')}/sitemap.xml\n`);
}
// The offline Bible (public-domain World English Bible, about 4 MB): fetched per book on first read and kept by the service worker; not precached.
cpSync(join(root, 'assets', 'bible', 'web'), join(out, 'bible', 'web'), { recursive: true });
writeFileSync(join(out, '_headers'), site.headersFile({ supabaseHost: process.env.SUPABASE_HOST, catalogHost: process.env.CATALOG_HOST, prelaunch }));

// Service worker: precache the app shell only (hashed bundles, wasm, icons). Story pages are fetched on demand.
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const shellFiles = walk(out).map((p) => '/' + relative(out, p).split('\\').join('/')).filter((u) => !u.startsWith('/story/') && !u.startsWith('/bible/') && !/^\/(sw\.js|_headers|sitemap\.xml|robots\.txt)$/.test(u));
const id = createHash('sha256').update(shellFiles.join() + readFileSync(indexPath, 'utf8')).digest('hex').slice(0, 12);
const sw = readFileSync(join(root, 'public', 'sw.js'), 'utf8').replace('__BUILD__', id).replace('__PRECACHE__', JSON.stringify(['/', ...shellFiles]));
writeFileSync(join(out, 'sw.js'), sw);
if (!includeDev) {
  const v = spawnSync(process.execPath, [join(root, 'scripts', 'verify-production-bundle.mjs'), out], { cwd: root, stdio: 'inherit' });
  if (v.status !== 0) { rmSync(out, { recursive: true, force: true }); console.error('Production bundle verification FAILED; the build output was deleted.'); process.exit(1); }
}
console.log(`Web build ready in ${relative(root, out)} (build ${id}); ${list.length} story page(s) pre-rendered${includeDev ? ' (dev samples, noindex)' : ''}${prelaunch ? '; pre-launch: not indexable' : ''}.`);
