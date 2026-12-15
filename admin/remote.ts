/**
 * Remote (phone-friendly) data layer for the content dashboard. Same contract as the local server's /api/* routes, but the content lives in the
 * private GitHub repo: entries.json is read and written through the GitHub contents API with a fine-grained token that the owner pastes on their
 * own device. Signing and publishing never happen here: the dashboard only records the owner's decision (it saves entries.json and starts the
 * "Publish content" GitHub Actions workflow, where the signing key is held as an encrypted secret). No secret is ever stored in this code.
 */
import { LOCATIONS } from '../src/data/locations';
import { CATALOG_POSTS, DEV_LOCATION_POSTS } from '../src/data/posts';
import { planCatalog } from '../src/admin/logic';
import { OWNER_STATUSES, type OwnerFile } from '../src/content/validate';
import type { Manifest } from '../src/catalog/types';

export interface RemoteConfig { owner: string; repo: string; branch: string; token: string }
export type FetchLike = (url: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) => Promise<{ ok: boolean; status: number; json(): Promise<any> }>; // eslint-disable-line @typescript-eslint/no-explicit-any

const API = 'https://api.github.com';
const ENTRIES = 'content/entries.json';
export const WORKFLOW_FILE = 'publish-content.yml';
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
    if (r.status === 403) return `GitHub refused ${what}: the token needs Contents and Actions write access to this repository, or you hit a rate limit.`;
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

  async function state() {
    const f = await readFile(ENTRIES);
    if (!f) throw new Error(`content/entries.json was not found on branch "${cfg.branch}". Create the branch from your main branch, or check the branch name.`);
    const file = JSON.parse(f.text) as OwnerFile;
    let dist: Manifest | null = null;
    try { const d = await readFile('content/dist/manifest.json'); dist = d ? (JSON.parse(d.text) as Manifest) : null; } catch { dist = null; }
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
    // Publishing = start the workflow that signs and deploys. Nothing is signed or uploaded from this device.
    const r = await call(`/actions/workflows/${WORKFLOW_FILE}/dispatches`, { method: 'POST', body: { ref: cfg.branch } });
    if (r.status !== 204 && !r.ok) throw new Error(explain(r, 'starting the publish workflow') + ' Is .github/workflows/' + WORKFLOW_FILE + ' on this branch?');
    return { ...out, written: true, summary: `${plan.summary} Publishing started: GitHub is signing and uploading it now (usually about a minute). Reload to see the new release.` };
  }
  /** Same routes as the local server, so the dashboard UI is identical in both modes. */
  return async function api(path: string, init: { method?: string; body?: string; headers?: Record<string, string> } = {}) {
    const u = new URL(path, 'https://x'); const m = init.method ?? 'GET';
    if (u.pathname === '/api/state' && m === 'GET') return state();
    if (u.pathname === '/api/entries' && m === 'PUT') return save(JSON.parse(init.body ?? 'null'), init.headers?.['x-base-rev']);
    if (u.pathname === '/api/generate' && m === 'POST') return generate(u.searchParams.get('write') === '1');
    if (u.pathname === '/api/releases') return [];
    if (u.pathname === '/api/rollback') throw new Error('Restoring an earlier release is done from the repository (docs/22), not from the phone dashboard.');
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
