// Minimal static server for the exported web build (dev/test only; NOT a production host).
// Usage: node scripts/serve-web.mjs <dir> [port]. Falls back to index.html (SPA) or <path>/index.html for pre-rendered pages.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm', '.png': 'image/png', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.txt': 'text/plain', '.xml': 'application/xml' };

/** Parses the build's `_headers` file (Netlify/Cloudflare syntax) so tests run under the real Content-Security-Policy. */
export function parseHeaders(text) {
  const rules = []; let cur = null;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    if (!/^\s/.test(line)) { cur = { pattern: line.trim(), headers: {} }; rules.push(cur); }
    else if (cur) { const i = line.indexOf(':'); cur.headers[line.slice(0, i).trim()] = line.slice(i + 1).trim(); }
  }
  return rules;
}
const matches = (pat, p) => new RegExp('^' + pat.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$').test(p);

export function serve(root, port = 0) {
  const hf = path.join(root, '_headers');
  const rules = fs.existsSync(hf) ? parseHeaders(fs.readFileSync(hf, 'utf8')) : [];
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent((req.url ?? '/').split('?')[0]);
    let p = path.join(root, path.normalize(rel).replace(/^(\.\.[/\\])+/, ''));
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
    if (!fs.existsSync(p)) p = path.join(root, 'index.html');
    // host rules apply to the REQUESTED path (SPA fallbacks keep the route's headers, as on Netlify/Cloudflare)
    const extra = {};
    for (const r of rules) if (matches(r.pattern, rel.replace(/\/$/, '') || '/') || matches(r.pattern, rel)) Object.assign(extra, r.headers);
    res.writeHead(200, { 'content-type': TYPES[path.extname(p)] ?? 'application/octet-stream', 'cache-control': 'no-cache', ...extra });
    fs.createReadStream(p).pipe(res);
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok({ server, url: `http://127.0.0.1:${server.address().port}` })));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { url } = await serve(path.resolve(process.argv[2] ?? 'dist'), Number(process.argv[3] ?? 8080));
  console.log(`Serving on ${url}`);
}
