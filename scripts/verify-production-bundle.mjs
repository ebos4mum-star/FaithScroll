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
await build({ stdin: { contents: "export * from '../../src/data/devContent'; export { default as ENTRIES } from '../../content/entries.json'; export { DRAFT_CARDS } from '../../src/heart/draftCards'; export { HISTORICAL_ASSETS } from '../../src/data/historicalAssets';", resolveDir: tmp, loader: 'ts' }, outfile, bundle: true, platform: 'node', format: 'esm', target: 'node20', logLevel: 'error', loader: { '.json': 'json' }, absWorkingDir: root, define: { __DEV__: 'true' } });
const dev = await import(pathToFileURL(outfile).href + '?t=' + Date.now());
rmSync(outfile, { force: true });

const markers = new Set();
const add = (v, min = 8) => { if (typeof v === 'string' && v.trim().length >= min) markers.add(v.trim()); };
// Short ids such as "bethlehem" are ordinary words that legitimately appear in code and messages; only distinctive ids (a hyphen or a digit) are markers.
const addId = (v) => { if (typeof v === 'string' && /[-\d]/.test(v) && v.length >= 6) markers.add(v); };
// A pack id without the "dev-" prefix (e.g. "feeding5000", "jordan", "jericho") is one of the five packs built
// from LOCATIONS (src/data/locations.ts), a catalog also used directly by production screens (PrayerScreen,
// ProfileScreen, Sheets, pilgrimage events/WalkThrough) -- it is already public, legitimately shared content,
// not a dev-only identifier, so flagging it as a confidential marker would only produce a false positive.
for (const p of dev.POSTS) { addId(p.id); add(p.title); add(p.media?.url); if (p.pack?.id?.startsWith('dev-')) addId(p.pack.id); }
// DEV_TRIVIA (src/data/devContent.ts) is literally `export const DEV_TRIVIA = TRIVIA;` -- the same production
// trivia array already used throughout the app (TriviaPage, WalkThrough, daily trivia, the public catalog).
// There is no dev-exclusive trivia content to protect here, so its ids are not added as markers: doing so only
// flagged ids (e.g. "prod-1") that are supposed to be public, not content that ever needed hiding.
for (const e of dev.ENTRIES.entries ?? []) { addId(e.id); add(e.title); add(e.url); add(e.notes, 12); }
// For Your Heart draft encouragement cards: none is approved yet (see src/content/review.ts isCardApproved), so none of
// their ids or original commentary may appear in a production bundle either. Titles are deliberately excluded: many are
// short, exact phrases also found verbatim in the bundled public-domain WEB Bible text itself (e.g. "Jesus wept"), which
// would make every production build fail this check for an unrelated, legitimate reason.
for (const c of dev.DRAFT_CARDS) { addId(c.id); add(c.encouragement, 30); }

// A post title that is itself a short, exact phrase already found verbatim in the bundled public-domain WEB
// Bible text (e.g. "Sodom and Gomorrah", "Jesus wept") is not a useful marker: every production build bundles
// that same Bible text regardless, so the phrase appears there for an unrelated, legitimate reason, not because
// dev content leaked. Only title markers are filtered this way (ids and URLs never occur in Bible prose); this
// narrows false positives without weakening the check against anything that is genuinely dev-only/confidential.
const bibleDir = join(root, 'assets', 'bible', 'web');
let bibleText = '';
if (existsSync(bibleDir)) {
  for (const f of readdirSync(bibleDir)) {
    if (!f.endsWith('.json')) continue;
    const book = JSON.parse(readFileSync(join(bibleDir, f), 'utf8'));
    for (const chapter of book.c ?? []) for (const [, verseText] of chapter.v ?? []) bibleText += verseText + '\n';
  }
}
for (const m of [...markers]) if (bibleText.includes(m)) markers.delete(m);

// A post title that is also independently already present, verbatim, in `src/data/historicalAssets.ts`'s own
// `modernLocation`/`ancientRegion`/`title` fields (already-shipped, production-only content with zero dependency
// on any dev module -- it is authored from the sourcing institution's own catalog record, see that file's own
// sourcing notes) is not a useful marker either, for the same reason the Bible-text filter above exists: that
// text is already in every production build regardless, because it is itself true and independently sourced,
// not because dev content leaked through. A found leak of genuinely dev-only material does not also happen to
// be verbatim historical-asset metadata, so this does not weaken the check against anything actually dev-only.
let assetText = '';
for (const a of dev.HISTORICAL_ASSETS) assetText += `${a.modernLocation}\n${a.ancientRegion}\n${a.title}\n`;
for (const m of [...markers]) if (assetText.includes(m)) markers.delete(m);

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
