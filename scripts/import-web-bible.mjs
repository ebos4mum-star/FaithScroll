// Converts the World English Bible (public domain, eBible.org USFM edition) into compact per-book JSON files in assets/bible/web/.
// Usage: node scripts/import-web-bible.mjs <dir-with-eng-web_usfm-files>   (download: https://ebible.org/Scriptures/eng-web_usfm.zip)
// The text is NOT modified: only markup (Strong's numbers, footnotes, cross references) is removed. Apocrypha are not imported.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const CODES = ['GEN','EXO','LEV','NUM','DEU','JOS','JDG','RUT','1SA','2SA','1KI','2KI','1CH','2CH','EZR','NEH','EST','JOB','PSA','PRO','ECC','SNG','ISA','JER','LAM','EZK','DAN','HOS','JOL','AMO','OBA','JON','MIC','NAM','HAB','ZEP','HAG','ZEC','MAL','MAT','MRK','LUK','JHN','ACT','ROM','1CO','2CO','GAL','EPH','PHP','COL','1TH','2TH','1TI','2TI','TIT','PHM','HEB','JAS','1PE','2PE','1JN','2JN','3JN','JUD','REV'];
const src = process.argv[2]; if (!src) throw new Error('give the USFM directory');
const out = new URL('../assets/bible/web/', import.meta.url).pathname; mkdirSync(out, { recursive: true });

const clean = (s) => s
  .replace(/\\f .*?\\f\*/g, '').replace(/\\x .*?\\x\*/g, '')
  .replace(/\\\+?w ([^|\\]*)\|[^\\]*\\\+?w\*/g, '$1')
  .replace(/\\\+?[a-z]+[0-9]?\*/g, '').replace(/\\\+?(wj|nd|add|qs|k|bk|tl|sc|em|bd|it|sig|wh|w)\s?/g, '')
  .replace(/\s+/g, ' ').trim();

let verses = 0;
for (const code of CODES) {
  const file = readdirSync(src).find((f) => f.includes(code + 'eng-web') && f.endsWith('.usfm'));
  if (!file) throw new Error('missing ' + code);
  const lines = readFileSync(join(src, file), 'utf8').split(/\r?\n/);
  const chapters = []; let cur = null; let v = null; let brk = true; let pendingLine = false;
  for (const raw of lines) {
    const m = raw.match(/^\\([a-z]+[0-9]?)\s?(.*)$/); if (!m) continue;
    const [, tag, rest] = m;
    if (tag === 'c') { cur = { v: [] }; chapters.push(cur); v = null; brk = true; continue; }
    if (!cur) continue;
    if (tag === 'd') { cur.t = clean(rest); continue; }
    if (['p', 'm', 'pi1', 'nb', 'pc', 'mi', 'b', 'li1', 'ili'].includes(tag) || tag.startsWith('q')) {
      if (tag === 'b' || !tag.startsWith('q')) brk = true;
      if (tag.startsWith('q')) pendingLine = !!v;
      if (!rest.trim()) continue;
    } else if (tag !== 'v') continue;
    let body = rest;
    const vm = tag === 'v' ? rest.match(/^(\d+)(?:-\d+)?\s?(.*)$/) : null;
    if (vm) { v = [Number(vm[1]), '', brk ? 1 : 0]; cur.v.push(v); brk = false; pendingLine = false; body = vm[2]; }
    const t = clean(body); if (!t || !v) continue;
    v[1] += (v[1] ? (pendingLine ? '\n' : ' ') : '') + t; pendingLine = false;
  }
  for (const c of chapters) for (const x of c.v) verses++;
  writeFileSync(join(out, code + '.json'), JSON.stringify({ c: chapters.map((c) => (c.t ? { t: c.t, v: c.v } : { v: c.v })) }));
}
console.log('books', CODES.length, 'verses', verses);
