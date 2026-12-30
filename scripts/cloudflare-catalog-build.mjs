#!/usr/bin/env node
// Builds the SIGNED public catalog inside a Cloudflare Pages build (no GitHub Actions). Run from the root of the PRIVATE content repository:
//   git clone --depth 1 --branch "$CODE_REF" https://github.com/ebos4mum-star/FaithScroll code && npm ci --prefix code && node code/scripts/cloudflare-catalog-build.mjs
// Output directory (set in Pages): content/dist
//
// Secrets: CATALOG_SIGNING_KEY (PEM) is an encrypted Pages secret. It is written to a 0600 temp file outside the output, used once, and deleted. It is never printed.
// Version continuity: Pages builds cannot commit back to git, so the previous release is restored from the LIVE catalog (the signed files already public)
// and the new release is numbered above it. Devices therefore never see a lower version. Confidential records (entries.json, reviewers, notes, release
// snapshots) stay in the private repository and are never copied into the output; a final scan fails the build if any marker leaks.
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const code = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = process.cwd();
const live = (process.env.LIVE_CATALOG_URL || 'https://faithscroll-catalog.pages.dev/').replace(/\/?$/, '/');
const fail = (m) => { console.error('catalog build: ' + m); process.exit(1); };

const pem = process.env.CATALOG_SIGNING_KEY;
if (!pem || !/BEGIN PRIVATE KEY/.test(pem)) fail('the CATALOG_SIGNING_KEY secret is missing. Add it as an encrypted variable on the Pages project.');
for (const f of ['content/entries.json']) if (!existsSync(join(root, f))) fail(`${f} not found. Run this from the private content repository root.`);

const dist = join(root, 'content', 'dist');
const getText = async (path) => { const r = await fetch(live + path, { headers: { 'cache-control': 'no-cache' } }); return r.ok ? await r.text() : null; };

// 1. Restore the previous release from the live catalog (skipped on the very first release).
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
let baseline = null;
try {
  const text = await getText('manifest.json');
  const m = text && JSON.parse(text);
  if (m && Array.isArray(m.items) && Number.isInteger(m.version)) {
    baseline = m;
    const put = (p, t) => { mkdirSync(dirname(join(dist, p)), { recursive: true }); writeFileSync(join(dist, p), t); };
    for (const it of m.items) { const t = await getText(it.path); if (t === null) fail(`live catalog item ${it.path} is unreachable; refusing to build on an incomplete baseline`); put(it.path, t); }
    const sig = await getText('manifest.sig.json'); if (sig) put('manifest.sig.json', sig);
    put('manifest.json', text);
    console.log(`Restored live release v${m.version} (${m.items.length} items) as the baseline.`);
  }
} catch (e) { if (String(e?.message).startsWith('live catalog item')) fail(e.message); console.log('No live catalog yet (' + String(e?.message ?? e).slice(0, 60) + '): first release.'); }

// 2. Sign and generate with the real tooling.
const keyFile = join(tmpdir(), `fs-key-${process.pid}.pem`);
writeFileSync(keyFile, pem.trim() + '\n'); chmodSync(keyFile, 0o600);
let r;
try {
  r = spawnSync(process.execPath, [join(code, 'scripts', 'admin.mjs'), 'catalog'], { cwd: code, stdio: 'inherit', env: { ...process.env, CATALOG_SIGNING_KEY: '', FAITHSCROLL_SIGNING_KEY_FILE: keyFile, FAITHSCROLL_SIGNING_KEY_ID: process.env.CATALOG_SIGNING_KEY_ID || 'k1', FAITHSCROLL_CONTENT_ROOT: root } });
} finally { rmSync(keyFile, { force: true }); }
if (r.status !== 0) fail('validation or signing failed; nothing was published.');
rmSync(join(root, 'content', 'releases'), { recursive: true, force: true }); // owner snapshots hold confidential entries: never deploy them

// 3. First release with nothing to publish still needs a signed (empty) catalog so apps can verify the channel.
if (!existsSync(join(dist, 'manifest.json'))) fail('no catalog was produced (nothing to publish and no live baseline).');

// 4. Public headers: apps on another origin must be able to read the catalog; nothing here should be indexed.
writeFileSync(join(dist, '_headers'), ['/*', '  Access-Control-Allow-Origin: *', '  X-Content-Type-Options: nosniff', '  X-Robots-Tag: noindex, nofollow', '', '/manifest.json', '  Cache-Control: public, max-age=60', '/manifest.sig.json', '  Cache-Control: public, max-age=60', '/items/*', '  Cache-Control: public, max-age=31536000, immutable', ''].join('\n'));
writeFileSync(join(dist, 'robots.txt'), 'User-agent: *\nDisallow: /\n');

// 5. Leak scan: only manifest, signature, hashed item files and the two static files may be uploaded; reviewer/evidence/notes text must not appear.
const entries = JSON.parse(readFileSync(join(root, 'content', 'entries.json'), 'utf8')).entries ?? [];
const secrets = new Map(); // text -> where it came from (only the origin is ever logged, never the text)
const grab = (v, label) => { if (typeof v === 'string' && v.trim().length >= 6 && !/^\d{4}-\d{2}-\d{2}/.test(v.trim()) && !secrets.has(v.trim())) secrets.set(v.trim(), label); };
for (const e of entries) {
  for (const k of ['notes', 'revisionNote', 'unsuitableReason']) grab(e[k], k);
  for (const k of ['mediaReview', 'approval', 'relevanceReview']) if (e[k] && typeof e[k] === 'object') for (const [f, v] of Object.entries(e[k])) grab(v, `${k}.${f}`);
  if (e.pack?.review) for (const [k, v] of Object.entries(e.pack.review)) if (v && typeof v === 'object') for (const [f, x] of Object.entries(v)) grab(x, `pack.review.${k}.${f}`);
}
const allowed = /^(manifest\.json|manifest\.sig\.json|_headers|robots\.txt|items\/(post|trivia)\/[A-Za-z0-9_.-]+\.json)$/;
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const problems = [];
for (const f of walk(dist)) {
  const rel = f.slice(dist.length + 1).split('\\').join('/');
  if (!allowed.test(rel)) { problems.push(`${rel}: not an allowed public file`); continue; }
  const text = readFileSync(f, 'utf8');
  if (/PRIVATE KEY/.test(text)) problems.push(`${rel}: key material`);
  for (const [t, label] of secrets) if (text.includes(t)) { problems.push(`${rel}: contains confidential editorial text (from ${label})`); break; }
}
if (problems.length) { rmSync(dist, { recursive: true, force: true }); fail('LEAK CHECK FAILED, output deleted:\n  ' + problems.join('\n  ')); }
const finalManifest = JSON.parse(readFileSync(join(dist, 'manifest.json'), 'utf8'));
if (baseline && finalManifest.version < baseline.version) fail(`refusing to publish v${finalManifest.version} below the live v${baseline.version}`);
console.log(`Catalog ready: v${finalManifest.version}, ${finalManifest.items.length} item(s), signed, leak check passed (${secrets.size} confidential strings checked).`);
