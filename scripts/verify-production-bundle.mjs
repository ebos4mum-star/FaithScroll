#!/usr/bin/env node
// Fails (exit 1) if a production web build contains development-only or confidential material.
//   node scripts/verify-production-bundle.mjs <build-dir>
// Markers are derived from the real development content (sample post titles, media URLs, pack ids, trivia ids, owner draft ids/titles),
// so the check cannot go stale when samples change. Also refuses key material and editorial-record files.
import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, rmSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = resolve(root, process.argv[2] ?? 'dist-web');
if (!existsSync(dir)) { console.error(`verify: no such build directory ${dir}`); process.exit(1); }

const tmp = join(root, 'admin', '.build');
mkdirSync(tmp, { recursive: true });
const outfile = join(tmp, 'dev-markers.mjs');
await build({ stdin: { contents: "export * from '../../src/data/devContent'; export { default as ENTRIES } from '../../content/entries.json'; export { DRAFT_CARDS } from '../../src/heart/draftCards';", resolveDir: tmp, loader: 'ts' }, outfile, bundle: true, platform: 'node', format: 'esm', target: 'node20', logLevel: 'error', loader: { '.json': 'json' }, absWorkingDir: root, define: { __DEV__: 'true' } });
const dev = await import(pathToFileURL(outfile).href + '?t=' + Date.now());
rmSync(outfile, { force: true });

const markers = new Set();
const add = (v, min = 8) => { if (typeof v === 'string' && v.trim().length >= min) markers.add(v.trim()); };
// Short ids such as "bethlehem" are ordinary words that legitimately appear in code and messages; only distinctive ids (a hyphen or a digit) are markers.
const addId = (v) => { if (typeof v === 'string' && /[-\d]/.test(v) && v.length >= 6) markers.add(v); };
for (const p of dev.POSTS) { addId(p.id); add(p.title); add(p.media?.url); addId(p.pack?.id); }
for (const q of dev.DEV_TRIVIA) addId(q.id);
for (const e of dev.ENTRIES.entries ?? []) { addId(e.id); add(e.title); add(e.url); add(e.notes, 12); }
// For Your Heart draft encouragement cards: none is approved yet (see src/content/review.ts isCardApproved), so none of
// their ids or original commentary may appear in a production bundle either. Titles are deliberately excluded: many are
// short, exact phrases also found verbatim in the bundled public-domain WEB Bible text itself (e.g. "Jesus wept"), which
// would make every production build fail this check for an unrelated, legitimate reason.
for (const c of dev.DRAFT_CARDS) { addId(c.id); add(c.encouragement, 30); }

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(dir);
const problems = [];
for (const f of files) {
  const rel = relative(dir, f).split('\\').join('/');
  if (/(^|\/)(entries\.json|\.env[^/]*|[^/]*\.pem|[^/]*\.key)$/i.test(rel)) problems.push(`${rel}: forbidden file in a public artifact`);
  if (/\.(js|json|html|txt|map|webmanifest|xml)$/i.test(rel) && statSync(f).size < 40 * 1024 * 1024) {
    const text = readFileSync(f, 'utf8');
    if (/-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(text)) problems.push(`${rel}: contains private key material`);
    if (/\.map$/i.test(rel)) problems.push(`${rel}: source maps would expose development sources`);
    for (const m of markers) if (text.includes(m)) { problems.push(`${rel}: contains development/confidential marker "${m.slice(0, 60)}"`); break; }
  }
}
// Configuration that was supplied to the build must actually be inside the bundle (Expo inlines only static process.env.EXPO_PUBLIC_NAME reads).
const jsText = files.filter((f) => f.endsWith('.js')).map((f) => readFileSync(f, 'utf8')).join('\n');
for (const name of ['EXPO_PUBLIC_CATALOG_URL', 'EXPO_PUBLIC_CATALOG_PUBLIC_KEYS']) {
  const v = process.env[name]?.trim();
  if (v && !jsText.includes(v)) problems.push(`${name} was set for this build but is not in the bundle (a dynamic process.env read?). The app would silently ignore it.`);
}
if (problems.length) { console.error('PRODUCTION BUNDLE CHECK FAILED:\n  ' + problems.join('\n  ')); process.exit(1); }
console.log(`Production bundle check passed: ${files.length} files scanned against ${markers.size} development/confidential markers.`);
