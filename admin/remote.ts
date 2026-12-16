/**
 * Remote (phone-friendly) data layer for the content dashboard. Same contract as the local server's /api/* routes, but the content lives in the
 * private GitHub repo: entries.json is read and written through the GitHub contents API with a fine-grained token that the owner pastes on their
 * own device. Signing and publishing never happen here: the dashboard only records the owner's decision by saving entries.json. Cloudflare Pages
 * builds every change to that private repository, validates it, signs it with the encrypted secret key it holds, and deploys it. No secret is ever stored in this code.
 */
import { LOCATIONS } from '../src/data/locations';
import { CATALOG_POSTS, DEV_LOCATION_POSTS } from '../src/data/posts';
import { planCatalog } from '../src/admin/logic';
import { OWNER_STATUSES, type OwnerFile } from '../src/content/validate';
import type { Manifest } from '../src/catalog/types';
import { parseManifest } from '../src/catalog/sync';

export interface RemoteConfig { owner: string; repo: string; branch: string; token: string; catalogUrl?: string }
/** The public signed catalog. It is the source of truth for "what is live" and for numbering the next release. */
export const LIVE_CATALOG_URL = 'https://faithscroll-catalog.pages.dev/';
export type FetchLike = (url: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) => Promise<{ ok: boolean; status: number; json(): Promise<any> }>; // eslint-disable-line @typescript-eslint/no-explicit-any

const API = 'https://api.github.com';
const ENTRIES = 'content/entries.json';
export const NAME = /^[A-Za-z0-9_.-]{1,100}$/;
export const BRANCH = /^[A-Za-z0-9_./-]{1,100}$/;

export function configError(c: Partial<RemoteConfig>): string | null {
  if (!c.owner || !NAME.test(c.owner)) return 'Owner must be a GitHub user or organisation name.';
  if (!c.repo || !NAME.test(c.repo)) return 'Repository must be a GitHub repository name.';
  if (!c.branch || !BRANCH.test(c.branch) || c.branch.includes('..')) return 'Branch name is not valid.';
  if (!c.token || c.token.length < 20 || /\s/.test(c.token)) return 'Paste your GitHub token (a fine-grained token limited to this one repository).';
  return null;
}

const b64enc = (s: string) => { const bytes = new TextEncoder().encode(s); let bin = ''; bytes.forEach((b) => (bin += String.fromCharCode(b))); return btoa(bin); };
const b64dec = (s: string) => { const bin = atob(s.replace(/\s/g, '')); return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))); };
const lookup = (id: string) => (LOCATIONS as Record<string, never>)[id];

export function createRemoteApi(cfg: RemoteConfig, fetchImpl: FetchLike) {
  const bad = configError(cfg); if (bad) throw new Error(bad);
  const base = `${API}/repos/${cfg.owner}/${cfg.repo}`;
  const headers = { Authorization: `Bearer ${cfg.token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' };
  const call = async (path: string, init: { method?: string; body?: unknown } = {}) => {
    const r = await fetchImpl(base + path, { method: init.method ?? 'GET', headers, body: init.body === undefined ? undefined : JSON.stringify(init.body) });
    let j: any = null; try { j = await r.json(); } catch { /* empty body */ } // eslint-disable-line @typescript-eslint/no-explicit-any
    return { ok: r.ok, status: r.status, j };
  };
  const explain = (r: { status: number; j: any }, what: string) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    if (r.status === 401) return `GitHub rejected the token (${what}). Create a new token and reconnect.`;
    if (r.status === 403) return `GitHub refused ${what}: the token needs Contents (read and write) access to this repository, or you hit a rate limit.`;
    if (r.status === 404) return `Not found while ${what}: check the owner, repository and branch names and that the token can see this private repository.`;
    return `GitHub error ${r.status} while ${what}${r.j?.message ? ': ' + String(r.j.message).slice(0, 160) : ''}.`;
  };
  const readFile = async (path: string) => {
    const r = await call(`/contents/${path}?ref=${encodeURIComponent(cfg.branch)}`);
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(explain(r, `reading ${path}`));
    if (Array.isArray(r.j) || typeof r.j?.content !== 'string') throw new Error(`${path} is not a file.`);
    return { text: b64dec(r.j.content), sha: String(r.j.sha) };
  };

  /** What is live right now. Fetched WITHOUT the GitHub token (a different host must never see it). */
  async function liveManifest(): Promise<Manifest | null> {
    try { const r = await fetchImpl((cfg.catalogUrl ?? LIVE_CATALOG_URL).replace(/\/?$/, '/') + 'manifest.json', { headers: {} }); return r.ok ? parseManifest(JSON.stringify(await r.json())) : null; } catch { return null; }
  }
  async function state() {
    const f = await readFile(ENTRIES);
    if (!f) throw new Error(`content/entries.json was not found on branch "${cfg.branch}". Create the branch from your main branch, or check the branch name.`);
    const file = JSON.parse(f.text) as OwnerFile;
    const dist = await liveManifest();
    let library: Record<string, unknown>[] = [];
    try { const l = await readFile('content/library/packs.json'); library = l ? JSON.parse(l.text) : []; } catch { library = []; }
    return { rev: f.sha, file, packs: Object.values(LOCATIONS).map((p) => ({ id: p.id, name: p.name, category: p.category, review: p.review })), postIds: [...DEV_LOCATION_POSTS, ...CATALOG_POSTS].map((p) => p.id), dist, library };
  }
  async function save(body: OwnerFile, baseRev?: string) {
    if (!body || body.version !== 1 || !Array.isArray(body.entries) || body.entries.length > 2000) throw new Error('not a FaithScroll entries file');
    const ids = new Set<string>();
    for (const e of body.entries) {
      if (!e || typeof e.id !== 'string' || typeof e.url !== 'string' || !OWNER_STATUSES.includes(e.status)) throw new Error('malformed entry');
      if (ids.has(e.id)) throw new Error(`duplicate id ${e.id}`);
      ids.add(e.id);
    }
    const cur = await readFile(ENTRIES);
    if (!cur) throw new Error('content/entries.json is missing on this branch.');
    if (baseRev !== undefined && cur.sha !== baseRev) throw new Error('The content changed since you opened it (another device or a direct edit). Reload the page, then re-apply your change.');
    const r = await call(`/contents/${ENTRIES}`, { method: 'PUT', body: { message: 'Update content entries (dashboard)', content: b64enc(JSON.stringify(body, null, 2) + '\n'), sha: cur.sha, branch: cfg.branch } });
    if (r.status === 409 || r.status === 422) throw new Error('The content changed while saving. Reload the page, then re-apply your change.');
    if (!r.ok) throw new Error(explain(r, 'saving'));
    return { ok: true as const, rev: String(r.j.content.sha) };
  }
  async function generate(write: boolean) {
    const s = await state();
    const plan = planCatalog({ file: s.file, packIds: s.packs.map((p) => p.id), postIds: s.postIds, lookup, previous: s.dist, checkedOn: new Date().toISOString().slice(0, 10) });
    const out = { ok: plan.ok, changed: plan.changed, version: plan.version, summary: plan.summary, issues: plan.issues, written: false };
    if (!write || !plan.ok || !plan.changed) return out;
    // Nothing is started from here: the saved entries.json IS the publish request. Cloudflare builds every change to the private repository,
    // validates it, signs it with the secret key it holds, and deploys it. A release that fails validation is never deployed.
    return { ...out, written: true, summary: `${plan.summary} It is saved in your private repository, so Cloudflare is validating, signing and publishing it now (usually about a minute). Reload to see the new release.` };
  }
  /* ----- restoring an earlier saved state of the content (the private repository's own history) ----- */
  interface Snap { version: number; sha: string; date: string; published: number; message: string }
  let snaps: Snap[] = [];
  const countReady = (text: string) => { try { return (JSON.parse(text) as OwnerFile).entries.filter((e) => e.status === 'ready').length; } catch { return 0; } };
  async function releases() {
    const r = await call(`/commits?sha=${encodeURIComponent(cfg.branch)}&path=${ENTRIES}&per_page=30`);
    if (!r.ok || !Array.isArray(r.j)) throw new Error(explain(r, 'reading the content history'));
    const list = r.j as { sha: string; commit: { message: string; committer?: { date?: string } } }[];
    const rows = await Promise.all(list.map(async (c, i) => {
      const f = await call(`/contents/${ENTRIES}?ref=${c.sha}`);
      return { version: list.length - i, sha: c.sha, date: c.commit.committer?.date ?? '', published: f.ok && typeof f.j?.content === 'string' ? countReady(b64dec(f.j.content)) : 0, message: c.commit.message.split('\n')[0] } as Snap;
    }));
    snaps = rows;
    return rows.map((x, i) => ({ version: x.version, generatedAt: x.date, published: x.published, current: i === 0 }));
  }
  async function rollbackPlan(version: number) {
    if (!snaps.length) await releases();
    const snap = snaps.find((x) => x.version === version);
    if (!snap) throw new Error('That saved state is no longer in the history list. Reload the page.');
    const f = await call(`/contents/${ENTRIES}?ref=${snap.sha}`);
    if (!f.ok || typeof f.j?.content !== 'string') throw new Error(explain(f, 'reading that saved state'));
    const old = JSON.parse(b64dec(f.j.content)) as OwnerFile;
    const s = await state();
    if (!s.dist) throw new Error('No catalog has been published yet, so there is nothing to restore against.');
    const plan = planCatalog({ file: old, packIds: s.packs.map((p) => p.id), postIds: s.postIds, lookup, previous: s.dist, checkedOn: new Date().toISOString().slice(0, 10) });
    const nowIds = new Set(plan.catalog?.manifest.items.map((i) => `${i.kind}:${i.id}`) ?? []);
    const before = new Set(s.dist.items.map((i) => `${i.kind}:${i.id}`));
    const gone = new Set(s.dist.removed.map((x) => `${x.kind}:${x.id}`));
    return { old, snap, plan, s,
      view: { ok: plan.ok, issues: plan.issues, fromVersion: version, currentVersion: s.dist.version, newVersion: plan.version, changed: plan.changed,
        // Items taken down on purpose (for example at a creator's request) would go live again: the owner must confirm.
        republished: [...nowIds].filter((k) => gone.has(k)), added: [...nowIds].filter((k) => !before.has(k) && !gone.has(k)), removed: [...before].filter((k) => !nowIds.has(k)),
        summary: !plan.ok ? plan.summary : !plan.changed ? 'That saved state already matches what is live; nothing to do.' : `Restoring this saved state publishes version ${plan.version} (the live version is ${s.dist.version}). Apps never go backwards: it is a new, higher, freshly signed release.` } };
  }
  async function rollback(version: number, write: boolean, confirm: boolean, baseRev?: string) {
    const p = await rollbackPlan(version);
    if (!write || !p.view.ok || !p.view.changed) return { ...p.view, written: false };
    if (p.view.republished.length && !confirm) throw new Error(`Restoring would put back ${p.view.republished.length} item(s) that were taken down since. Confirm that this is intended.`);
    const cur = await readFile(ENTRIES);
    if (!cur) throw new Error('content/entries.json is missing on this branch.');
    if (baseRev !== undefined && cur.sha !== baseRev) throw new Error('The content changed since you opened it. Reload the page, then try again.');
    const r = await call(`/contents/${ENTRIES}`, { method: 'PUT', body: { message: `Restore saved content state of ${p.snap.date.slice(0, 10)} (dashboard)`, content: b64enc(JSON.stringify(p.old, null, 2) + '\n'), sha: cur.sha, branch: cfg.branch } });
    if (!r.ok) throw new Error(explain(r, 'restoring'));
    return { ...p.view, written: true };
  }
  /** Same routes as the local server, so the dashboard UI is identical in both modes. */
  return async function api(path: string, init: { method?: string; body?: string; headers?: Record<string, string> } = {}) {
    const u = new URL(path, 'https://x'); const m = init.method ?? 'GET';
    if (u.pathname === '/api/state' && m === 'GET') return state();
    if (u.pathname === '/api/entries' && m === 'PUT') return save(JSON.parse(init.body ?? 'null'), init.headers?.['x-base-rev']);
    if (u.pathname === '/api/generate' && m === 'POST') return generate(u.searchParams.get('write') === '1');
    if (u.pathname === '/api/releases') return releases();
    if (u.pathname === '/api/rollback' && m === 'POST') return rollback(Number(u.searchParams.get('version')), u.searchParams.get('write') === '1', u.searchParams.get('confirm') === '1', init.headers?.['x-base-rev']);
    throw new Error('unsupported');
  };
}

/** Verifies the connection before the dashboard opens. Returns the repository's visibility so a public repo can be flagged. */
export async function checkConnection(cfg: RemoteConfig, fetchImpl: FetchLike): Promise<{ ok: boolean; message: string; isPrivate?: boolean }> {
  const bad = configError(cfg); if (bad) return { ok: false, message: bad };
  const r = await fetchImpl(`${API}/repos/${cfg.owner}/${cfg.repo}`, { headers: { Authorization: `Bearer ${cfg.token}`, Accept: 'application/vnd.github+json' } });
  if (r.status === 401) return { ok: false, message: 'GitHub rejected the token.' };
  if (!r.ok) return { ok: false, message: r.status === 404 ? 'Repository not found, or the token cannot see it.' : `GitHub error ${r.status}.` };
  const j = await r.json();
  // Entries hold confidential editorial records (reviewer names, permission evidence, drafts). They must never go to a public repository.
  if (!j.private) return { ok: false, isPrivate: false, message: 'This repository is PUBLIC. The dashboard only connects to a PRIVATE repository, because entries contain reviewer names and permission records. Create a private content repository and use that.' };
  return { ok: true, isPrivate: true, message: 'Connected.' };
}
