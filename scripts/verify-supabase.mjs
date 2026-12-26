#!/usr/bin/env node
// Bundles and runs scripts/live/verify.ts against the REAL Supabase project named in the environment. See docs/21-owner-setup-checklist.md.
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const out = join(mkdtempSync(join(tmpdir(), 'fs-live-')), 'verify.mjs');
await build({ entryPoints: ['scripts/live/verify.ts'], outfile: out, bundle: true, platform: 'node', format: 'esm', logLevel: 'error', external: [], banner: { js: "import{createRequire as __cr}from'node:module';const require=__cr(import.meta.url);" } });
process.exit(spawnSync('node', [out], { stdio: 'inherit' }).status ?? 1);
