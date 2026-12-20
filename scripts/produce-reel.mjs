#!/usr/bin/env node
// Immersive Reel Video Standard — Original Reel production pipeline.
//
// A LOCAL tool for footage FaithScroll owns or has explicit, recorded permission to modify (see each recipe's
// `rights` block). It never downloads or modifies third-party content (YouTube, TikTok, etc.) on its own, never
// calls a paid API, and never uploads or publishes anything — it only writes files to the local `outDir`. Getting
// those files into the app's reviewed catalog is a separate, existing, human step (src/catalog), unchanged here.
//
// Usage:
//   node scripts/produce-reel.mjs <recipe.json> [--dry-run]
//   node scripts/produce-reel.mjs --check <existing-output.mp4>
//
// Recipe JSON shape (see RECIPE_EXAMPLE in produce-reel.core.cjs for a complete, runnable example):
// {
//   "outDir": "build/reels",
//   "name": "capernaum-paralytic",
//   "width": 1080, "height": 1920,                 // optional, default 1080x1920 ("1080 × 1920 vertical output")
//   "crf": 20,                                       // optional libx264 quality (lower = higher quality/bigger file)
//   "rights": {                                      // required — mirrors src/types.ts VideoRights; never inferred
//     "source": "...", "rightsHolder": "...", "licence": "...", "attribution": "...",
//     "permittedTransformations": ["crop-to-vertical", "trim", "burn-in-captions", "add-branding"],
//     "confirmedBy": "...", "confirmedOn": "YYYY-MM-DD"
//   },
//   "clips": [                                       // required, 1 or more — "Multiple clip assembly"
//     { "path": "raw/capernaum-a.mov", "inPoint": 2.0, "outPoint": 14.5,
//       "crop": { "x": "center", "y": "top" } }        // "Manual and configurable crop positioning"
//   ],
//   "narration": { "path": "audio/narration.wav", "mode": "replace" },  // optional; mode: "replace" | "mix"
//   "subtitles": { "path": "captions/capernaum.srt", "burnIn": true },  // optional — "Subtitle tracks and burned-in captions"
//   "scriptureOverlay": { "reference": "Mark 2:1-12", "text": "...", "startSec": 1, "durationSec": 5 }, // optional
//   "branding": { "logo": "assets/brand/mark.png", "position": "top-right", "slogan": "You'll never walk alone." }, // optional
//   "attribution": "Footage: Name / Source, used with permission",     // optional, burned in near the end
//   "thumbnail": { "atSec": 1.5 }                      // optional, default: 1s in
// }
//
// Crop positioning: each clip is scaled to fill WxH (cover, never stretched) and then cropped to it; `crop.x`/`y`
// choose where the crop is anchored ("left"|"center"|"right" / "top"|"center"|"bottom", or a 0..1 fraction) when
// the source is a different aspect ratio than the vertical output — this is the "manual and configurable crop
// positioning" requirement, not an automatic best-guess.
//
// Every optional feature (narration, subtitle burn-in, branding) is also checked at recipe-validation time
// against `rights.permittedTransformations`, so this tool can never silently do something to the footage beyond
// what its recorded rights actually allow.

import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import core from './produce-reel.core.cjs';

const { RECIPE_EXAMPLE, buildFfmpegArgs, validateRecipe, validateOutput } = core;

function ffmpegAvailable() {
  return spawnSync('ffmpeg', ['-version']).status === 0;
}

function run(recipe, { dryRun }) {
  const errors = validateRecipe(recipe);
  if (errors.length) { console.error('Recipe errors:\n' + errors.map((e) => `  - ${e}`).join('\n')); process.exit(1); }
  const outFile = join(recipe.outDir, `${recipe.name}.mp4`);
  const thumbFile = join(recipe.outDir, `${recipe.name}.jpg`);
  const args = buildFfmpegArgs(recipe, outFile);
  if (dryRun) { console.log('ffmpeg ' + args.map((a) => (/\s|[[\];]/.test(a) ? JSON.stringify(a) : a)).join(' ')); return; }
  if (!ffmpegAvailable()) { console.error('ffmpeg is not installed/on PATH. Install it locally (e.g. `brew install ffmpeg`) to actually produce output; use --dry-run to inspect the command without it.'); process.exit(1); }
  mkdirSync(recipe.outDir, { recursive: true });
  console.log(`Encoding ${outFile} ...`);
  const r1 = spawnSync('ffmpeg', args, { stdio: 'inherit' });
  if (r1.status !== 0) { console.error('ffmpeg encode failed.'); process.exit(r1.status ?? 1); }
  const atSec = recipe.thumbnail?.atSec ?? 1;
  const r2 = spawnSync('ffmpeg', ['-y', '-ss', String(atSec), '-i', outFile, '-vframes', '1', thumbFile], { stdio: 'inherit' });
  if (r2.status !== 0) console.error('Thumbnail generation failed (encode itself succeeded).');
  const width = recipe.width ?? 1080, height = recipe.height ?? 1920;
  const result = validateOutput(outFile, width, height);
  console.log(result.ok ? `Quality check passed: ${result.info.width}x${result.info.height}, ${(result.info.durationSec ?? 0).toFixed(1)}s` : `Quality check FAILED:\n${result.problems.map((p) => `  - ${p}`).join('\n')}`);
  console.log('\nThis file is local only. Getting it into the reviewed catalog is a separate, human editorial step (see src/catalog) \u2014 this tool never publishes or uploads anything.');
}

function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--check')) {
    const i = argv.indexOf('--check');
    const outFile = argv[i + 1];
    if (!outFile || !existsSync(outFile)) { console.error('usage: produce-reel.mjs --check <output.mp4>'); process.exit(2); }
    const result = validateOutput(outFile, 1080, 1920);
    console.log(result.ok ? `OK: ${result.info.width}x${result.info.height}, ${(result.info.durationSec ?? 0).toFixed(1)}s` : `FAILED:\n${result.problems.map((p) => `  - ${p}`).join('\n')}`);
    process.exit(result.ok ? 0 : 1);
  }
  const recipePath = argv.find((a) => !a.startsWith('--'));
  if (!recipePath) {
    console.log('usage: node scripts/produce-reel.mjs <recipe.json> [--dry-run]\n\nSee RECIPE_EXAMPLE in scripts/produce-reel.core.cjs for the full recipe shape, or run:\n  node -e "console.log(JSON.stringify(require(\'./scripts/produce-reel.core.cjs\').RECIPE_EXAMPLE, null, 2))"');
    process.exit(2);
  }
  const recipe = JSON.parse(readFileSync(recipePath, 'utf8'));
  run(recipe, { dryRun: argv.includes('--dry-run') });
}

main();
