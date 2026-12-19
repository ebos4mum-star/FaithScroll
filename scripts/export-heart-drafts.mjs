#!/usr/bin/env node
// One-off export: bundles src/heart/draftCards.ts (and topics.ts, for titles/categories) with esbuild under __DEV__,
// then writes the current draft encouragement-card library as plain JSON to stdout, grouped by topic in the same
// order as src/heart/topics.ts. Used to mirror drafts into the private FaithScroll-content repo for human review
// (mirrors scripts/verify-production-bundle.mjs's own esbuild technique for reading TS modules from a plain script).
import { build } from 'esbuild';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = join(root, 'admin', '.build');
mkdirSync(tmp, { recursive: true });
const outfile = join(tmp, 'heart-drafts.mjs');
await build({
  stdin: { contents: "export { DRAFT_CARDS } from '../../src/heart/draftCards'; export { TOPICS } from '../../src/heart/topics';", resolveDir: tmp, loader: 'ts' },
  outfile, bundle: true, platform: 'node', format: 'esm', target: 'node20', logLevel: 'error', absWorkingDir: root, define: { __DEV__: 'true' },
});
const mod = await import(pathToFileURL(outfile).href + '?t=' + Date.now());
rmSync(outfile, { force: true });

const byTopic = new Map(mod.TOPICS.map((t) => [t.id, { title: t.title, category: t.category, cards: [] }]));
for (const c of mod.DRAFT_CARDS) for (const topicId of c.topicIds) byTopic.get(topicId)?.cards.push(c);

writeFileSync(join(root, 'admin', '.build', 'heart-export.json'), JSON.stringify({ topics: Object.fromEntries(byTopic), cards: mod.DRAFT_CARDS }, null, 2));
console.log(`Exported ${mod.DRAFT_CARDS.length} draft cards across ${mod.TOPICS.length} topics to admin/.build/heart-export.json`);
