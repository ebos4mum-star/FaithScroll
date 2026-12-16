/** The phone dashboard's GitHub data layer, against a fake GitHub (no network). */
import { LOCATIONS } from '../src/data/locations';
import { planCatalog } from '../src/admin/logic';
import type { OwnerEntry } from '../src/content/validate';
import { checkConnection, configError, createRemoteApi, type FetchLike, type RemoteConfig } from '../admin/remote';

const cfg: RemoteConfig = { owner: 'someone', repo: 'FaithScroll-content', branch: 'main', token: 'github_pat_' + 'x'.repeat(30) };
const b64 = (s: string) => Buffer.from(s, 'utf8').toString('base64');

function fakeGithub(entries: unknown, opts: { live?: unknown } = {}) {
  const calls: { url: string; method: string; body?: any; auth?: string }[] = []; // eslint-disable-line @typescript-eslint/no-explicit-any
  let text = JSON.stringify(entries); let sha = 'sha-1';
  const history: { sha: string; text: string; date: string }[] = [{ sha: 'c1', text, date: '2027-01-01T00:00:00Z' }];
  const f: FetchLike = async (url, init = {}) => {
    const method = init.method ?? 'GET'; const body = init.body ? JSON.parse(init.body) : undefined;
    calls.push({ url, method, body, auth: init.headers?.Authorization });
    const path = decodeURIComponent(url.split('/contents/')[1]?.split('?')[0] ?? '');
    const res = (status: number, j: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => j });
    if (url === 'https://faithscroll-catalog.pages.dev/manifest.json') return opts.live ? res(200, opts.live) : res(404, {}); // the public catalog: no token is sent
    if (url.includes('/commits?')) return res(200, history.map((h) => ({ sha: h.sha, commit: { message: 'Update content entries (dashboard)', committer: { date: h.date } } })).reverse());
    if (url.includes('/contents/') && method === 'GET') {
      const ref = new URL(url).searchParams.get('ref') ?? '';
      const old = history.find((h) => h.sha === ref);
      if (path === 'content/entries.json' && old) return res(200, { content: b64(old.text), sha: 'old-' + old.sha });
      if (path === 'content/entries.json') return res(200, { content: b64(text), sha });
      return res(404, { message: 'Not Found' });
    }
    if (url.includes('/contents/') && method === 'PUT') {
      if (body.sha !== sha) return res(409, { message: 'conflict' });
      text = Buffer.from(body.content, 'base64').toString('utf8'); sha = 'sha-' + (Number(sha.split('-')[1]) + 1);
      history.push({ sha: 'c' + (history.length + 1), text, date: `2027-01-0${history.length + 1}T00:00:00Z` });
      return res(200, { content: { sha } });
    }
    return res(404, {});
  };
  return { f, calls, get text() { return text; } };
}
const empty = { version: 1, entries: [] };

describe('phone dashboard: connection settings', () => {
  it('accepts a normal configuration', () => { expect(configError(cfg)).toBeNull(); });
  it.each([
    [{ ...cfg, owner: 'a/b' }], [{ ...cfg, repo: '../x' }], [{ ...cfg, branch: 'a..b' }], [{ ...cfg, token: 'short' }], [{ ...cfg, token: 'has space ' + 'x'.repeat(30) }],
  ])('rejects %j', (c) => { expect(configError(c)).not.toBeNull(); });
  it('refuses a public repository so confidential editorial records are never saved publicly', async () => {
    const f: FetchLike = async () => ({ ok: true, status: 200, json: async () => ({ private: false }) });
    const pub = await checkConnection(cfg, f); expect(pub.ok).toBe(false); expect(pub.message).toMatch(/PUBLIC/);
    expect((await checkConnection(cfg, async () => ({ ok: true, status: 200, json: async () => ({ private: true }) }))).isPrivate).toBe(true);
    expect((await checkConnection(cfg, async () => ({ ok: false, status: 401, json: async () => ({}) }))).ok).toBe(false);
  });
});

describe('phone dashboard: GitHub-backed data layer', () => {
  it('loads state and sends the token only to api.github.com', async () => {
    const g = fakeGithub(empty); const api = createRemoteApi(cfg, g.f);
    const s: any = await api('/api/state'); // eslint-disable-line @typescript-eslint/no-explicit-any
    expect(s.file.entries).toEqual([]); expect(s.rev).toBe('sha-1'); expect(s.packs.length).toBeGreaterThan(5); expect(s.dist).toBeNull();
    for (const c of g.calls) {
      if (c.url.startsWith('https://faithscroll-catalog.pages.dev/')) { expect(c.auth).toBeUndefined(); continue; } // the token must never reach another host
      expect(c.url.startsWith('https://api.github.com/repos/someone/FaithScroll-content/')).toBe(true); expect(c.auth).toBe(`Bearer ${cfg.token}`);
    }
    expect(g.calls.every((c) => c.url.includes('ref=main') || c.method !== 'GET' || !c.url.includes('/contents/'))).toBe(true);
  });
  it('saves with a revision check, and refuses a stale copy (another device edited)', async () => {
    const g = fakeGithub(empty); const api = createRemoteApi(cfg, g.f);
    const s: any = await api('/api/state'); // eslint-disable-line @typescript-eslint/no-explicit-any
    const next = { version: 1, entries: [{ id: 'my-draft', status: 'draft', url: '', title: 'Ünïcode — ✝', creator: { name: '' } }] };
    const r: any = await api('/api/entries', { method: 'PUT', body: JSON.stringify(next), headers: { 'x-base-rev': s.rev } });
    expect(r.rev).toBe('sha-2'); expect(JSON.parse(g.text).entries[0].title).toBe('Ünïcode — ✝');
    await expect(api('/api/entries', { method: 'PUT', body: JSON.stringify(next), headers: { 'x-base-rev': s.rev } })).rejects.toThrow(/changed since you opened/);
  });
  it('rejects malformed content before touching GitHub', async () => {
    const g = fakeGithub(empty); const api = createRemoteApi(cfg, g.f);
    await expect(api('/api/entries', { method: 'PUT', body: JSON.stringify({ version: 2, entries: [] }) })).rejects.toThrow(/not a FaithScroll/);
    await expect(api('/api/entries', { method: 'PUT', body: JSON.stringify({ version: 1, entries: [{ id: 'a', url: '', status: 'bogus' }] }) })).rejects.toThrow(/malformed/);
    expect(g.calls).toHaveLength(0);
  });
  it('a dry run validates; publishing never starts anything by hand (saving is the request) and an invalid release is not accepted', async () => {
    const bad = { version: 1, entries: [{ id: 'bad-one', status: 'ready', url: '', title: '', creator: { name: '' } }] };
    const g = fakeGithub(bad); const api = createRemoteApi(cfg, g.f);
    const dry: any = await api('/api/generate', { method: 'POST' });
    expect(dry.ok).toBe(false); expect(dry.written).toBe(false);
    const pub: any = await api('/api/generate?write=1', { method: 'POST' });
    expect(pub.written).toBe(false);
    expect(g.calls.some((c) => c.url.includes('/actions/') || c.method === 'PUT')).toBe(false);
  });
  it('a valid release is reported as handled by Cloudflare, with no GitHub Actions call', async () => {
    const g = fakeGithub(empty); const api = createRemoteApi(cfg, g.f);
    const r: any = await api('/api/generate?write=1', { method: 'POST' });
    expect(r.written).toBe(true); expect(r.summary).toMatch(/Cloudflare/);
    expect(g.calls.some((c) => c.url.includes('/actions/'))).toBe(false);
  });
  it('explains GitHub errors in plain words', async () => {
    const f: FetchLike = async () => ({ ok: false, status: 401, json: async () => ({ message: 'Bad credentials' }) });
    await expect(createRemoteApi(cfg, f)('/api/state')).rejects.toThrow(/rejected the token/);
    const f2: FetchLike = async () => ({ ok: false, status: 403, json: async () => ({}) });
    await expect(createRemoteApi(cfg, f2)('/api/state')).rejects.toThrow(/Contents \(read and write\)/);
  });
  it('lists the saved states from the private repository history', async () => {
    const g = fakeGithub(empty); const api = createRemoteApi(cfg, g.f);
    const r = (await api('/api/releases')) as any[];
    expect(r).toEqual([{ version: 1, generatedAt: '2027-01-01T00:00:00Z', published: 0, current: true }]);
  });
  it('restoring needs a published catalog to number the new release above, and refuses without one', async () => {
    const g = fakeGithub(empty); const api = createRemoteApi(cfg, g.f);
    await api('/api/releases');
    await expect(api('/api/rollback?version=1', { method: 'POST' })).rejects.toThrow(/No catalog has been published/);
  });

  describe('restoring an earlier saved state', () => {
    const R = { by: 'Fictional Test Reviewer', on: '2027-01-01' };
    const mk = (id: string, yt: string, over: Partial<OwnerEntry> = {}): OwnerEntry => ({
      id, status: 'ready', url: `https://www.youtube.com/watch?v=${yt}`, title: `Story ${id}`, creator: { name: 'A Creator' }, ownerConfirmedEmbedRights: true, durationSec: 45,
      newPack: { ...(LOCATIONS.capernaum as object), id: `${id}-pack`, review: { biblical: R, historical: R, theological: R } } as OwnerEntry['newPack'],
      mediaReview: { watchedBy: 'Fictional Test Reviewer', watchedOn: '2027-01-01', attributionConfirmed: true, embeddingRightsConfirmed: true, evidence: 'Fixture' },
      approval: { by: 'Fictional Approver', on: '2027-01-01' }, scriptureLinks: [{ reference: 'Mark 1:21-28', relation: 'direct' }], ...over,
    });
    const plan = (entries: OwnerEntry[], previous: any = null) => planCatalog({ file: { version: 1, entries }, packIds: Object.keys(LOCATIONS), postIds: [], lookup: (id: string) => (LOCATIONS as any)[id], previous, checkedOn: '2027-01-02' }); // eslint-disable-line @typescript-eslint/no-explicit-any
    // Live today: version 2 — alpha published, beta withdrawn on purpose.
    const v1 = plan([mk('alpha', '5t6EEYsx81E'), mk('beta', 'DWifaEKjjtc')]).catalog!.manifest;
    const live = plan([mk('alpha', '5t6EEYsx81E'), mk('beta', 'DWifaEKjjtc', { status: 'unpublished' })], v1).catalog!.manifest;
    const old = { version: 1, entries: [mk('alpha', '5t6EEYsx81E'), mk('beta', 'DWifaEKjjtc')] };
    const setup = () => {
      const g = fakeGithub(old, { live }); const api = createRemoteApi(cfg, g.f);
      return { g, api, put: async () => api('/api/entries', { method: 'PUT', body: JSON.stringify({ version: 1, entries: [mk('alpha', '5t6EEYsx81E'), mk('beta', 'DWifaEKjjtc', { status: 'unpublished' })] }), headers: { 'x-base-rev': 'sha-1' } }) };
    };
    it('previews a restore as a higher version and warns that a withdrawn item would return', async () => {
      const { api, put } = setup(); await put();
      const rel = (await api('/api/releases')) as any[]; expect(rel.map((r) => r.version)).toEqual([2, 1]);
      const p: any = await api('/api/rollback?version=1', { method: 'POST' });
      expect(p.ok).toBe(true); expect(p.changed).toBe(true); expect(p.newVersion).toBe(live.version + 1); expect(p.republished).toEqual(['post:beta']);
    });
    it('refuses to put a withdrawn item back without explicit confirmation, then restores as a new commit', async () => {
      const { g, api, put } = setup(); await put(); await api('/api/releases');
      const rev = (await api('/api/state') as any).rev; // eslint-disable-line @typescript-eslint/no-explicit-any
      await expect(api('/api/rollback?version=1&write=1', { method: 'POST', headers: { 'x-base-rev': rev } })).rejects.toThrow(/Confirm/);
      const puts = () => g.calls.filter((c) => c.method === 'PUT').length;
      const before = puts();
      const r: any = await api('/api/rollback?version=1&write=1&confirm=1', { method: 'POST', headers: { 'x-base-rev': rev } });
      expect(r.written).toBe(true); expect(puts()).toBe(before + 1);
      expect(JSON.parse(g.text).entries.map((e: OwnerEntry) => e.status)).toEqual(['ready', 'ready']);
      expect(g.calls.some((c) => c.url.includes('/actions/'))).toBe(false);
    });
  });
});
