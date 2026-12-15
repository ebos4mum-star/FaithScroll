/** The phone dashboard's GitHub data layer, against a fake GitHub (no network). */
import { checkConnection, configError, createRemoteApi, type FetchLike, type RemoteConfig } from '../admin/remote';

const cfg: RemoteConfig = { owner: 'someone', repo: 'FaithScroll-content', branch: 'main', token: 'github_pat_' + 'x'.repeat(30) };
const b64 = (s: string) => Buffer.from(s, 'utf8').toString('base64');

function fakeGithub(entries: unknown, opts: { dist?: unknown; failDispatch?: number } = {}) {
  const calls: { url: string; method: string; body?: any; auth?: string }[] = []; // eslint-disable-line @typescript-eslint/no-explicit-any
  let text = JSON.stringify(entries); let sha = 'sha-1';
  const f: FetchLike = async (url, init = {}) => {
    const method = init.method ?? 'GET'; const body = init.body ? JSON.parse(init.body) : undefined;
    calls.push({ url, method, body, auth: init.headers?.Authorization });
    const path = decodeURIComponent(url.split('/contents/')[1]?.split('?')[0] ?? '');
    const res = (status: number, j: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => j });
    if (url.includes('/contents/') && method === 'GET') {
      if (path === 'content/entries.json') return res(200, { content: b64(text), sha });
      if (path === 'content/dist/manifest.json' && opts.dist) return res(200, { content: b64(JSON.stringify(opts.dist)), sha: 'd' });
      return res(404, { message: 'Not Found' });
    }
    if (url.includes('/contents/') && method === 'PUT') {
      if (body.sha !== sha) return res(409, { message: 'conflict' });
      text = Buffer.from(body.content, 'base64').toString('utf8'); sha = 'sha-' + (Number(sha.split('-')[1]) + 1);
      return res(200, { content: { sha } });
    }
    if (url.includes('/actions/workflows/') && method === 'POST') return res(opts.failDispatch ?? 204, {});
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
    for (const c of g.calls) { expect(c.url.startsWith('https://api.github.com/repos/someone/FaithScroll-content/')).toBe(true); expect(c.auth).toBe(`Bearer ${cfg.token}`); }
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
  it('a dry run validates but never starts publishing; publish starts the workflow only when everything passes', async () => {
    const bad = { version: 1, entries: [{ id: 'bad-one', status: 'ready', url: '', title: '', creator: { name: '' } }] };
    const g = fakeGithub(bad); const api = createRemoteApi(cfg, g.f);
    const dry: any = await api('/api/generate', { method: 'POST' });
    expect(dry.ok).toBe(false); expect(dry.written).toBe(false);
    const pub: any = await api('/api/generate?write=1', { method: 'POST' });
    expect(pub.written).toBe(false); expect(g.calls.some((c) => c.url.includes('/actions/workflows/'))).toBe(false);
  });
  it('starts the publish workflow on the content branch for a valid release, and says so plainly if GitHub refuses', async () => {
    const g = fakeGithub(empty); const api = createRemoteApi(cfg, g.f);
    const r: any = await api('/api/generate?write=1', { method: 'POST' }); // first release of an empty catalog is still a valid release
    expect(r.written).toBe(true); expect(r.summary).toMatch(/Publishing started/);
    const d = g.calls.find((c) => c.url.includes('/actions/workflows/publish-content.yml/dispatches'))!;
    expect(d.method).toBe('POST'); expect(d.body).toEqual({ ref: 'main' });
    const failing = fakeGithub(empty, { failDispatch: 404 });
    await expect(createRemoteApi(cfg, failing.f)('/api/generate?write=1', { method: 'POST' })).rejects.toThrow(/publish-content\.yml/);
  });
  it('explains GitHub errors in plain words', async () => {
    const f: FetchLike = async () => ({ ok: false, status: 401, json: async () => ({ message: 'Bad credentials' }) });
    await expect(createRemoteApi(cfg, f)('/api/state')).rejects.toThrow(/rejected the token/);
    const f2: FetchLike = async () => ({ ok: false, status: 403, json: async () => ({}) });
    await expect(createRemoteApi(cfg, f2)('/api/state')).rejects.toThrow(/Contents and Actions/);
  });
  it('restoring a release is not offered from the phone', async () => {
    await expect(createRemoteApi(cfg, fakeGithub(empty).f)('/api/rollback?version=1', { method: 'POST' })).rejects.toThrow(/repository/);
    expect(await createRemoteApi(cfg, fakeGithub(empty).f)('/api/releases')).toEqual([]);
  });
});
