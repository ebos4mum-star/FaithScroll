#!/usr/bin/env node
// Local content helper. No network, no dependencies.
//   npm run content:add -- <url> [--pack <existing-pack-id>] [--id <slug>]   append a draft entry
//   npm run content:list                                                       show entries and status
//   npm run content:check                                                      full validation (jest)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const FILE = join(dirname(fileURLToPath(import.meta.url)), '..', 'content', 'entries.json');
const load = () => JSON.parse(readFileSync(FILE, 'utf8'));
const save = (d) => writeFileSync(FILE, JSON.stringify(d, null, 2) + '\n');

function guess(url) {
  let u;
  try { u = new URL(url); } catch { return null; }
  const h = u.hostname.replace(/^www\.|^m\./, '');
  if (/(^|\.)youtube\.com$|^youtu\.be$/.test(h)) return { provider: 'YouTube', kind: u.pathname.startsWith('/shorts/') ? 'short' : 'video' };
  if (/tiktok\.com$/.test(h)) return { provider: 'TikTok', kind: u.pathname.includes('/photo/') ? 'photo slideshow' : 'video' };
  if (/instagram\.com$/.test(h)) return { provider: 'Instagram', kind: u.pathname.startsWith('/reel') ? 'reel' : 'post (image/carousel)' };
  if (/facebook\.com$|^fb\.watch$/.test(h)) return { provider: 'Facebook', kind: /\/(videos|reel)/.test(u.pathname) || h === 'fb.watch' ? 'video/reel' : 'post/photo' };
  return null;
}

const [cmd, ...args] = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };

if (cmd === 'add') {
  const url = args.find((a) => /^https?:\/\//.test(a));
  const g = url && guess(url);
  if (!g) { console.error('Give a YouTube, TikTok, Instagram or Facebook link: npm run content:add -- https://…'); process.exit(1); }
  const d = load();
  const id = opt('--id') ?? `${g.provider.toLowerCase()}-${d.entries.length + 1}`;
  if (d.entries.some((e) => e.id === id)) { console.error(`id "${id}" already exists`); process.exit(1); }
  const pack = opt('--pack');
  d.entries.push({
    id, status: 'draft', url, title: 'TODO: your own title (not the creator’s caption)',
    creator: { name: 'TODO', profileUrl: '' }, ownerConfirmedEmbedRights: false,
    ...(pack ? { pack } : { newPack: { id: `${id}-pack`, name: 'TODO', region: 'TODO', modernSetting: 'TODO', category: 'TODO', story: ['TODO paragraph 1', 'TODO paragraph 2'], heritage: [{ basis: 'account', text: 'TODO' }], historicalContext: [{ basis: 'evidence', text: 'TODO' }], spiritual: 'TODO', application: ['TODO'], topics: ['TODO'], characters: [], miracles: [], events: [], prayerAnchors: ['TODO', 'TODO'], scripture: [{ reference: 'Mark 1:21-28', summary: 'TODO paraphrase' }], prayer: 'TODO', reflection: 'TODO', reflectionQuestions: ['TODO'] } }),
  });
  save(d);
  console.log(`Added draft "${id}" (${g.provider}, ${g.kind}). Edit content/entries.json, set status to "ready", then run: npm run content:check`);
} else if (cmd === 'list') {
  const d = load();
  if (!d.entries.length) console.log('No entries yet. See docs/10-content-workflow.md');
  for (const e of d.entries) console.log(`${e.status.padEnd(6)} ${e.id.padEnd(28)} ${(guess(e.url)?.provider ?? '?').padEnd(10)} ${e.title}`);
} else {
  console.log('Usage: content.mjs add <url> [--pack id] [--id slug] | list   (validation: npm run content:check)');
  process.exit(cmd ? 1 : 0);
}
