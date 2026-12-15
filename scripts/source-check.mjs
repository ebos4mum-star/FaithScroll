#!/usr/bin/env node
// Checks each candidate video in content/sources/candidates.json against YouTube's official oEmbed endpoint:
// is it public and embeddable, and who is the creator? Writes the result back. This is NOT a rights check: a named person must still
// watch each video and confirm attribution and embedding permission (see docs/23). Only public information is read or written.
import { readFileSync, writeFileSync } from 'node:fs';
const path = new URL('../content/sources/candidates.json', import.meta.url);
const data = JSON.parse(readFileSync(path, 'utf8'));
const today = new Date().toISOString().slice(0, 10);
for (const c of data.candidates) {
  try {
    const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(c.url));
    if (r.ok) { const j = await r.json(); c.check = { status: 'embeddable', title: j.title, creator: j.author_name, creatorUrl: j.author_url, checkedOn: today }; }
    else c.check = { status: r.status === 401 || r.status === 403 ? 'embedding-disabled' : r.status === 404 ? 'not-found-or-private' : `http-${r.status}`, checkedOn: today };
  } catch (e) { c.check = { status: 'unreachable', checkedOn: today }; }
  console.log(`${(c.check.status).padEnd(20)} ${c.pack.padEnd(18)} ${c.url}  ${c.check.creator ?? ''}`);
}
writeFileSync(path, JSON.stringify(data, null, 1) + '\n');
