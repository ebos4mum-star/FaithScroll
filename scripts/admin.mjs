#!/usr/bin/env node
// Local content dashboard. Binds to 127.0.0.1 only; nothing leaves your machine.
//   npm run admin              start at http://127.0.0.1:4173 (content) and /moderation (moderator console)
//   npm run catalog:build      generate content/dist/ from the published entries (no UI)
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const codeRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = codeRoot; // where the dashboard code lives
const contentRoot = process.env.FAITHSCROLL_CONTENT_ROOT || codeRoot; // where content/ is read and written (tests point this at a temp folder)
const out = join(root, 'admin', '.build');
mkdirSync(out, { recursive: true });
// The staff tool runs on the owner's machine and compares against the sample catalog, so it always sees development content.
const common = { define: { __DEV__: 'true' }, bundle: true, logLevel: 'error', loader: { '.json': 'json' }, absWorkingDir: root };
await build({ ...common, entryPoints: ['admin/api.ts'], outfile: join(out, 'api.mjs'), platform: 'node', format: 'esm', target: 'node20' });
const api = await import(pathToFileURL(join(out, 'api.mjs')).href + '?t=' + Date.now());

if (process.argv[2] === 'catalog') {
  if (process.argv[3] === 'keygen') { const k = api.newKey(); console.log(`Public key (put in EXPO_PUBLIC_CATALOG_PUBLIC_KEYS as k1:<this>):\n${k.publicKey}\n\nPrivate key (store OFFLINE, never commit; save as a .pem file outside the repository):\n${k.privatePem}`); process.exit(0); }
  if (process.argv[3] === 'rollback') {
    const v = Number(process.argv[4]);
    try {
      const preview = api.planRollback(contentRoot, v);
      console.log(preview.summary + (preview.republished.length ? `\nWill go live again: ${preview.republished.join(', ')}` : ''));
      if (!process.argv.includes('--apply')) { console.log('Dry run. Add --apply (and --confirm-republish if items are listed above) to publish it as a new, signed release.'); process.exit(0); }
      const r = api.rollback(contentRoot, v, { confirmRepublish: process.argv.includes('--confirm-republish'), unsignedDev: process.argv.includes('--unsigned-dev') });
      console.log(r.written ? `Published version ${r.newVersion}. Upload content/dist/ to your host.` : 'Nothing to publish.');
    } catch (e) { console.error(String(e.message)); process.exit(1); }
    process.exit(0);
  }
  let r;
  try { r = api.generate(contentRoot, true, { unsignedDev: process.argv.includes('--unsigned-dev') }); } catch (e) { console.error(String(e.message)); process.exit(1); }
  console.log(r.summary + (r.written ? `\nWrote content/dist/ (version ${r.version}). Upload that folder to any static host.` : ''));
  for (const i of r.issues.filter((x) => x.level === 'error')) console.error(`  ✗ ${i.entryId}: ${i.message}`);
  process.exit(r.ok ? 0 : 1);
}

await build({ ...common, entryPoints: ['admin/app.ts'], outfile: join(out, 'app.js'), platform: 'browser', format: 'iife', target: 'es2020', minify: !process.env.ADMIN_DEBUG, sourcemap: process.env.ADMIN_DEBUG ? 'inline' : false });
await build({ ...common, entryPoints: ['admin/moderation.ts'], outfile: join(out, 'moderation.js'), platform: 'browser', format: 'iife', target: 'es2020', minify: true });
const modHtml = readFileSync(join(root, 'admin', 'moderation.html'), 'utf8');
const token = randomBytes(16).toString('hex');
const PORT = Number(process.env.ADMIN_PORT ?? 4173);
const html = readFileSync(join(root, 'admin', 'index.html'), 'utf8').replace('__TOKEN__', token);
const send = (res, code, body, type = 'application/json') => { res.writeHead(code, { 'content-type': type + '; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'content-security-policy': "frame-ancestors 'none'" }); res.end(typeof body === 'string' ? body : JSON.stringify(body)); };
const readBody = (req) => new Promise((ok, no) => { let n = 0; const c = []; req.on('data', (d) => { n += d.length; if (n > 5_000_000) { no(new Error('too large')); req.destroy(); } else c.push(d); }); req.on('end', () => ok(Buffer.concat(c).toString('utf8'))); req.on('error', no); });

createServer(async (req, res) => {
  try {
    // DNS-rebinding / cross-site protection: only our own localhost origin, and a per-run token for every API call.
    const host = req.headers.host ?? '';
    if (host !== `127.0.0.1:${PORT}` && host !== `localhost:${PORT}`) return send(res, 403, { error: 'forbidden host' });
    const url = new URL(req.url ?? '/', 'http://x');
    if (url.pathname === '/') return send(res, 200, html, 'text/html');
    if (url.pathname === '/moderation') return send(res, 200, modHtml, 'text/html');
    if (url.pathname === '/moderation.js') return send(res, 200, readFileSync(join(out, 'moderation.js'), 'utf8'), 'text/javascript');
    if (url.pathname === '/app.js') return send(res, 200, readFileSync(join(out, 'app.js'), 'utf8'), 'text/javascript');
    if (!url.pathname.startsWith('/api/')) return send(res, 404, { error: 'not found' });
    if (req.headers['x-admin-token'] !== token) return send(res, 401, { error: 'bad token' });
    if (url.pathname === '/api/state' && req.method === 'GET') return send(res, 200, api.readState(contentRoot));
    if (url.pathname === '/api/entries' && req.method === 'PUT') return send(res, 200, api.saveFile(contentRoot, JSON.parse(await readBody(req)), req.headers['x-base-rev']));
    if (url.pathname === '/api/releases' && req.method === 'GET') return send(res, 200, api.listReleases(contentRoot));
    if (url.pathname === '/api/rollback' && req.method === 'POST') {
      const v = Number(url.searchParams.get('version'));
      if (url.searchParams.get('write') !== '1') return send(res, 200, api.planRollback(contentRoot, v));
      return send(res, 200, api.rollback(contentRoot, v, { baseRev: req.headers['x-base-rev'], confirmRepublish: url.searchParams.get('confirm') === '1' }));
    }
    if (url.pathname === '/api/generate' && req.method === 'POST') return send(res, 200, api.generate(contentRoot, url.searchParams.get('write') === '1'));
    return send(res, 404, { error: 'not found' });
  } catch (e) { send(res, 400, { error: String(e?.message ?? e) }); }
}).listen(PORT, '127.0.0.1', () => console.log(`FaithScroll content dashboard: http://127.0.0.1:${PORT}  (local only; Ctrl+C to stop)`));
