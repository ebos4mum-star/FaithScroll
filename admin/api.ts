/** Node-side half of the local admin dashboard: reads/writes content/ on disk. Bundled by scripts/admin.mjs (no network access). */
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { LOCATIONS } from '../src/data/locations';
import { CATALOG_POSTS, DEV_LOCATION_POSTS } from '../src/data/posts';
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
/** Unreviewed teaching packs prepared in advance (content/library/packs.json). They have no media: the owner attaches a real, rights-checked link in the dashboard. */
export function readLibrary(root: string): Record<string, unknown>[] {
  const p = join(root, 'content', 'library', 'packs.json');
  try { return existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')) as Record<string, unknown>[]) : []; } catch { return []; }
}
export function readState(root: string) {
  const file = JSON.parse(readFileSync(join(root, 'content', 'entries.json'), 'utf8')) as OwnerFile;
  return { rev: revOf(root), file, packs: Object.values(LOCATIONS).map((p) => ({ id: p.id, name: p.name, category: p.category, review: p.review })), postIds: [...DEV_LOCATION_POSTS, ...CATALOG_POSTS].map((p) => p.id), dist: readDist(root), library: readLibrary(root) };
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
    // Keep the owner's content exactly as released, so any release can later be restored as a NEW, higher-numbered release (AD-08).
    const rel = join(root, 'content', 'releases');
    mkdirSync(rel, { recursive: true });
    atomic(join(rel, `v${plan.version}.json`), JSON.stringify({ version: plan.version, generatedAt: plan.catalog.manifest.generatedAt, file: s.file }, null, 2) + '\n');
  }
  return { ok: plan.ok, changed: plan.changed, version: plan.version, summary: plan.summary, issues: plan.issues, written: write && plan.ok && plan.changed };
}
export function validateOnDisk(root: string) { const s = readState(root); return validateOwnerFile(s.file, s.packs.map((p) => p.id), s.postIds, lookup).issues; }
export { generateSigningKey as newKey } from '../src/catalog/sign';


/* ---------- release history and rollback (AD-08) ---------- */
export interface ReleaseInfo { version: number; generatedAt: string; published: number; current: boolean }
interface Snapshot { version: number; generatedAt: string; file: OwnerFile }
const releasesDir = (root: string) => join(root, 'content', 'releases');
function readSnapshot(root: string, version: number): Snapshot {
  if (!Number.isInteger(version) || version < 1) throw new Error('invalid release number');
  const p = join(releasesDir(root), `v${version}.json`);
  if (!existsSync(p)) throw new Error(`Release ${version} has no saved copy of its content (releases made before this feature cannot be restored).`);
  return JSON.parse(readFileSync(p, 'utf8')) as Snapshot;
}
export function listReleases(root: string): ReleaseInfo[] {
  const cur = readDist(root)?.version ?? 0;
  const dir = releasesDir(root);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((n) => /^v\d+\.json$/.test(n)).map((n) => { try { const r = JSON.parse(readFileSync(join(dir, n), 'utf8')) as Snapshot; return { version: r.version, generatedAt: r.generatedAt, published: r.file.entries.filter((e) => e.status === 'ready').length, current: r.version === cur }; } catch { return null; } })
    .filter((x): x is ReleaseInfo => !!x).sort((a, b) => b.version - a.version);
}

/**
 * What restoring release `version` would do. Never edits anything. The result is ALWAYS a new release numbered above the current one, signed afresh,
 * so apps that already hold a newer catalog accept it: the clients' rollback and downgrade protection is not weakened or bypassed.
 */
export function planRollback(root: string, version: number) {
  const snap = readSnapshot(root, version);
  const s = readState(root);
  if (!s.dist) throw new Error('No catalog has been released yet.');
  const plan = planCatalog({ file: snap.file, packIds: s.packs.map((p) => p.id), postIds: s.postIds, lookup, previous: s.dist, checkedOn: new Date().toISOString().slice(0, 10) });
  const nowIds = new Set(plan.catalog?.manifest.items.map((i) => `${i.kind}:${i.id}`) ?? []);
  const before = new Set(s.dist.items.map((i) => `${i.kind}:${i.id}`));
  const gone = new Set(s.dist.removed.map((r) => `${r.kind}:${r.id}`));
  return {
    ok: plan.ok, issues: plan.issues, fromVersion: version, currentVersion: s.dist.version, newVersion: plan.version, changed: plan.changed,
    // Items that will go live again. They may have been taken down on purpose (e.g. a creator's removal request), so the owner must confirm each time.
    republished: [...nowIds].filter((k) => gone.has(k)),
    added: [...nowIds].filter((k) => !before.has(k) && !gone.has(k)),
    removed: [...before].filter((k) => !nowIds.has(k)),
    summary: !plan.ok ? plan.summary : !plan.changed ? `Release ${version} already matches what is live; nothing to do.` : `Restoring release ${version} publishes version ${plan.version} (the current live version is ${s.dist.version}).`,
  };
}

export function rollback(root: string, version: number, opts: { baseRev?: string; confirmRepublish?: boolean; unsignedDev?: boolean } = {}) {
  const preview = planRollback(root, version);
  if (!preview.ok) throw new Error(preview.summary);
  if (!preview.changed) return { ...preview, written: false };
  if (preview.republished.length && !opts.confirmRepublish) throw new Error(`This restores ${preview.republished.length} item(s) that were taken down since: ${preview.republished.join(', ')}. Confirm that they may go live again.`);
  if (!process.env.FAITHSCROLL_SIGNING_KEY_FILE && !opts.unsignedDev) throw new Error('Refusing to write an unsigned catalog. Set FAITHSCROLL_SIGNING_KEY_FILE (see docs/16-catalog-signing.md).');
  const snap = readSnapshot(root, version);
  const entriesPath = join(root, 'content', 'entries.json');
  const original = readFileSync(entriesPath, 'utf8');
  saveFile(root, snap.file, opts.baseRev); // keeps a timestamped backup and checks for concurrent edits
  try {
    const r = generate(root, true, { unsignedDev: opts.unsignedDev });
    if (!r.written) throw new Error(r.summary);
    return { ...preview, written: true, newVersion: r.version };
  } catch (e) {
    atomic(entriesPath, original); // restore the owner's working file if signing or writing failed
    throw e;
  }
}
