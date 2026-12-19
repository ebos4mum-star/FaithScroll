#!/usr/bin/env node
// Builds the phone-friendly content dashboard into dist-dashboard/ (static files; deploy it to a PRIVATE Cloudflare Pages project).
//   npm run dashboard:build
// It contains no secrets: on first use the owner connects it to the private content repository with their own GitHub token.
import { build } from 'esbuild';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : 'dist-dashboard');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
// __DEV__ false: the production dashboard carries no sample posts (the production app has none either).
await build({ define: { __DEV__: 'false', 'process.env.EXPO_PUBLIC_DEV_CONTENT': '""' }, entryPoints: [join(root, 'admin', 'app.ts')], outfile: join(out, 'app.js'), bundle: true, platform: 'browser', format: 'iife', target: 'es2020', minify: true, logLevel: 'error', loader: { '.json': 'json' }, absWorkingDir: root });
let html = readFileSync(join(root, 'admin', 'index.html'), 'utf8');
html = html.replace('<meta name="admin-token" content="__TOKEN__">', '<meta name="admin-mode" content="remote"><meta name="robots" content="noindex,nofollow">');
html = html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; frame-src https://www.youtube.com https://www.tiktok.com https://www.instagram.com https://www.facebook.com; style-src 'unsafe-inline'; connect-src https://api.github.com https://faithscroll-catalog.pages.dev; img-src 'self' data: https:; base-uri 'none'; form-action 'none'">`);
html = html.replace('<title>FaithScroll content dashboard</title>', '<title>FaithScroll content</title><meta name="theme-color" content="#12110E"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon.svg">');
writeFileSync(join(out, 'index.html'), html);
writeFileSync(join(out, 'manifest.webmanifest'), JSON.stringify({ name: 'FaithScroll content', short_name: 'FS Content', start_url: '/', display: 'standalone', background_color: '#12110E', theme_color: '#12110E', icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }] }));
writeFileSync(join(out, 'icon.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#12110E"/><path d="M32 12v40M20 24h24" stroke="#C7A65E" stroke-width="5" stroke-linecap="round"/></svg>');
writeFileSync(join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
writeFileSync(join(out, '_headers'), '/*\n  X-Frame-Options: DENY\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Cache-Control: no-store\n  X-Robots-Tag: noindex, nofollow\n');
console.log('Dashboard built in', out);
