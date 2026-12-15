/** Node-side half of the local admin dashboard: reads/writes content/ on disk. Bundled by scripts/admin.mjs (no network access). */
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { LOCATIONS } from '../src/data/locations';
import { CATALOG_POSTS } from '../src/data/posts';
import { planCatalog } from '../src/admin/logic';
import { signManifestText } from '../src/catalog/sign';
import { OWNER_STATUSES, validateOwnerFile, type OwnerFile } from '../src/content/validate';
import { parseManifest } from '../src/catalog/sync';
import type { Manifest } from '../src/catalog/types';

const lookup = (id: string) => (LOCATIONS as Record<string, never>)[id];
const atomic = (path: string, text: string) => { const t = path + '.tmp'; writeFileSync(t, text); renameSync(t, path); };

export function readDist(root: string): Manifest | null {
  const p = join(root, 'content', 'dist', 'manifest.json');
  try { return existsSync(p) ? parseManifest(readFileSync(p, 'utf8')) : null; } catch { return null; }
}
/** Revision token of entries.json (audit AD-07): a save made from a stale copy is refused instead of silently overwriting. */
export const revOf = (root: string) => createHash('sha256').update(readFileSync(join(root, 'content', 'entries.json'))).digest('hex').slice(0, 16);
export function readState(root: string) {
  const file = JSON.parse(readFileSync(join(root, 'content', 'entries.json'), 'utf8')) as OwnerFile;
  return { rev: revOf(root), file, packs: Object.values(LOCATIONS).map((p) => ({ id: p.id, name: p.name, category: p.category, review: p.review })), postIds: CATALOG_POSTS.map((p) => p.id), dist: readDist(root) };
}
/** Structural sanity only: drafts are allowed to be incomplete. A timestamped backup is kept before every write. */
export function saveFile(root: string, body: unknown, baseRev?: string): { ok: true; rev: string } {
  if (baseRev !== undefined && baseRev !== revOf(root)) throw new Error('entries.json changed since you opened it (another window or an edit on disk). Reload the page, then re-apply your change.');
  const f = body as OwnerFile;
  if (!f || f.version !== 1 || !Array.isArray(f.entries) || f.entries.length > 2000) throw new Error('not a FaithScroll entries file');
  const ids = new Set<string>();
  for (const e of f.entries) {
    if (!e || typeof e.id !== 'string' || typeof e.url !== 'string' || !OWNER_STATUSES.includes(e.status)) throw new Error('malformed entry');
    if (ids.has(e.id)) throw new Error(`duplicate id ${e.id}`);
    ids.add(e.id);
  }
  const dir = join(root, 'content'), bk = join(dir, '.backup');
  mkdirSync(bk, { recursive: true });
  copyFileSync(join(dir, 'entries.json'), join(bk, `entries.${Date.now()}.json`));
  readdirSync(bk).sort().slice(0, -20).forEach((n) => rmSync(join(bk, n)));
  atomic(join(dir, 'entries.json'), JSON.stringify(f, null, 2) + '\n');
  return { ok: true, rev: revOf(root) };
}
export function generate(root: string, write: boolean, opts: { unsignedDev?: boolean } = {}) {
  let key: { pem: string; id: string } | null = null;
  const keyFile = process.env.FAITHSCROLL_SIGNING_KEY_FILE;
  if (keyFile) key = { pem: readFileSync(keyFile, 'utf8'), id: process.env.FAITHSCROLL_SIGNING_KEY_ID || 'k1' };
  if (write && !key && !opts.unsignedDev) throw new Error('Refusing to write an unsigned catalog. Set FAITHSCROLL_SIGNING_KEY_FILE to your offline Ed25519 key (see docs/16-catalog-signing.md), or pass --unsigned-dev for local testing only.');
  const s = readState(root);
  const plan = planCatalog({ file: s.file, packIds: s.packs.map((p) => p.id), postIds: s.postIds, lookup, previous: s.dist, checkedOn: new Date().toISOString().slice(0, 10) });
  if (write && plan.ok && plan.catalog && plan.changed) {
    const out = join(root, 'content', 'dist');
    mkdirSync(out, { recursive: true });
    for (const [path, text] of Object.entries(plan.catalog.files)) {
      if (path === 'manifest.json') continue;
      mkdirSync(join(out, path, '..'), { recursive: true });
      atomic(join(out, path), text);
    }
    if (key) atomic(join(out, 'manifest.sig.json'), JSON.stringify(signManifestText(plan.catalog.files['manifest.json'], key.pem, key.id)));
    atomic(join(out, 'manifest.json'), plan.catalog.files['manifest.json']); // manifest last: a half-written release is never visible
  }
  return { ok: plan.ok, changed: plan.changed, version: plan.version, summary: plan.summary, issues: plan.issues, written: write && plan.ok && plan.changed };
}
export function validateOnDisk(root: string) { const s = readState(root); return validateOwnerFile(s.file, s.packs.map((p) => p.id), s.postIds, lookup).issues; }
export { generateSigningKey as newKey } from '../src/catalog/sign';
