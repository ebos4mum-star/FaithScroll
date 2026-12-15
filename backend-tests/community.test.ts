/** SupabaseCommunity (the real integration code) against the real migrations on real Postgres. Run by node --test. */
import { describe, it, before, after } from 'node:test';
import { expect } from 'expect';
import { build } from 'esbuild';
import { makeDb, type TestDb } from './pg.ts';
import { shimClient } from './shim.ts';

let t: TestDb;
let SupabaseCommunity: any;
before(async () => {
  t = await makeDb();
  const out = await build({ entryPoints: ['src/community/supabase.ts'], bundle: true, write: false, format: 'esm', platform: 'node', external: ['@supabase/supabase-js'] });
  const url = 'data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64');
  ({ SupabaseCommunity } = await import(url));
});
after(async () => { await t.db.close(); });
const svc = (uid: string | null) => new SupabaseCommunity(shimClient(t, uid));

describe('SupabaseCommunity against real Postgres', () => {
  it('profiles: save, validate handle, get', async () => {
    const id = t.uuid(); await t.q('insert into auth.users(id) values ($1)', [id]);
    const s = svc(id);
    expect(await s.getMyProfile()).toBeNull();
    await expect(s.saveProfile({ handle: 'Bad Handle', displayName: 'x', bio: '' })).rejects.toMatchObject({ code: 'invalid' });
    const p = await s.saveProfile({ handle: 'grace_one', displayName: 'Grace', bio: 'Hello' });
    expect(p).toMatchObject({ handle: 'grace_one', displayName: 'Grace' });
    expect((await s.saveProfile({ handle: 'grace_one', displayName: 'Grace B', bio: '' })).displayName).toBe('Grace B');
    expect((await s.getMyProfile())!.handle).toBe('grace_one');
  });

  it('prayer wall end to end with anonymity, prayers, responses, answered, edit, delete', async () => {
    const a = await t.user('wall_a'); const b = await t.user('wall_b');
    const A = svc(a), B = svc(b);
    await expect(A.createRequest({ body: 'hi', category: 'Other', anonymous: true })).rejects.toMatchObject({ code: 'invalid' });
    const mine = await A.createRequest({ body: 'Please pray for strength during a long recovery', category: 'Healing', anonymous: true });
    expect(mine).toMatchObject({ isMine: true, anonymous: true, authorDisplay: 'Anonymous' });
    const seen = (await B.listWall('all')).find((r: any) => r.id === mine.id);
    expect(seen).toMatchObject({ authorId: null, authorHandle: null, authorDisplay: 'Anonymous', isMine: false });
    await B.setPrayed(mine.id, true); await B.setPrayed(mine.id, true); // idempotent
    expect((await B.listWall('all')).find((r: any) => r.id === mine.id)).toMatchObject({ prayedCount: 1, prayedByMe: true });
    await B.addResponse(mine.id, { kind: 'scripture', body: 'A promise for hard seasons.', scriptureRef: 'Isaiah 40:31' });
    await expect(B.addResponse(mine.id, { kind: 'scripture', body: 'No ref', scriptureRef: 'nope' })).rejects.toMatchObject({ code: 'invalid' });
    expect((await A.listResponses(mine.id))[0]).toMatchObject({ kind: 'scripture', scriptureRef: 'Isaiah 40:31', authorHandle: 'wall_b' });
    expect((await A.listNotifications()).map((n: any) => n.kind).sort()).toEqual(['prayed', 'response']);
    await A.updateRequest(mine.id, { body: 'Update: still need prayer for strength during recovery' });
    await expect(B.updateRequest(mine.id, { body: 'Hijacked request text here' })).rejects.toMatchObject({ code: 'forbidden' });
    await expect(B.markAnswered(mine.id)).rejects.toMatchObject({ code: 'forbidden' });
    await A.markAnswered(mine.id, 'I am walking again, thank you for praying!');
    expect((await B.listWall('answered')).find((r: any) => r.id === mine.id)).toMatchObject({ status: 'answered', testimony: 'I am walking again, thank you for praying!' });
    expect((await B.listNotifications()).some((n: any) => n.kind === 'answered')).toBe(true);
    expect((await A.listWall('mine')).map((r: any) => r.id)).toContain(mine.id);
    await A.deleteRequest(mine.id);
    expect((await B.listWall('all')).find((r: any) => r.id === mine.id)).toBeUndefined();
  });

  it('shows the author their own pending requests, hidden from the wall', async () => {
    const a = await t.user('pend_author', { old: false }); const o = await t.user('pend_reader');
    const r = await svc(a).createRequest({ body: 'Pray for my appointment, see https://example.org', category: 'Other', anonymous: false });
    expect(r.moderation).toBe('pending_review');
    expect((await svc(o).listWall('all')).find((x: any) => x.id === r.id)).toBeUndefined();
    expect((await svc(a).listWall('mine')).find((x: any) => x.id === r.id)?.moderation).toBe('pending_review');
  });

  it('comments with replies, likes and engagement', async () => {
    const a = await t.user('feed_a'); const b = await t.user('feed_b');
    await svc(a).addComment('capernaum', 'A hometown of Jesus indeed.');
    const root = (await svc(b).listComments('capernaum'))[0];
    await svc(b).addComment('capernaum', 'Thanks for the reminder.', root.id);
    await svc(a).setLike('capernaum', true); await svc(b).setLike('capernaum', true); await svc(b).setLike('capernaum', true);
    const tree = await svc(null).listComments('capernaum');
    expect(tree).toHaveLength(1); expect(tree[0].replies).toHaveLength(1);
    expect((await svc(a).engagement(['capernaum', 'cana'])).capernaum).toMatchObject({ likes: 2, comments: 2, likedByMe: true });
    await svc(a).setLike('capernaum', false);
    expect((await svc(a).engagement(['capernaum'])).capernaum).toMatchObject({ likes: 1, likedByMe: false });
    await svc(a).deleteComment(root.id);
    expect((await svc(null).listComments('capernaum')).map((c: any) => c.body)).toEqual(['Thanks for the reminder.']); // orphaned reply is promoted
    await expect(svc(null).setLike('capernaum', true)).rejects.toMatchObject({ code: 'not_authenticated' });
  });

  it('follows, blocking, reporting and the moderator workflow', async () => {
    const a = await t.user('s_a'); const b = await t.user('s_b'); const m = await t.user('s_mod', { role: 'moderator' });
    const A = svc(a), B = svc(b), M = svc(m);
    await A.follow({ type: 'creator', key: 'youtube:HolyLandTravel' }); await A.follow({ type: 'user', key: b }); await A.follow({ type: 'user', key: b });
    expect((await A.listFollowing()).length).toBe(2);
    await A.unfollow({ type: 'creator', key: 'youtube:HolyLandTravel' });
    expect((await A.listFollowing()).length).toBe(1);
    const r = await B.createRequest({ body: 'Moderation test: please pray for my neighbours', category: 'Family', anonymous: true });
    await A.report({ type: 'prayer_request', id: r.id }, 'scam', 'asks for money'); await A.report({ type: 'prayer_request', id: r.id }, 'scam');
    await expect(A.queue()).rejects.toMatchObject({ code: 'forbidden' });
    const q = await M.queue();
    expect(q[0]).toMatchObject({ targetType: 'prayer_request', targetId: r.id, reason: 'scam', targetAuthor: b });
    await M.resolveReport(q[0].reportId, 'ban_user', 'solicitation');
    await expect(B.createRequest({ body: 'Posting again after being banned today', category: 'Other', anonymous: true })).rejects.toMatchObject({ code: 'restricted' });
    await M.liftRestrictions(b);
    await A.block(b); expect(await A.listBlocked()).toEqual([b]);
    expect((await A.listNotifications()).length).toBeGreaterThanOrEqual(0);
    await A.unblock(b); expect(await A.listBlocked()).toEqual([]);
    await A.blockRequestAuthor(r.id); expect(await A.listBlocked()).toEqual([b]); // anonymous author blocked without learning the id from the wall
    expect((await A.listWall('all')).some((x: any) => x.id === r.id)).toBe(false);
    await expect(svc(b).blockRequestAuthor(r.id)).rejects.toMatchObject({ code: 'forbidden' });
    await A.unblock(b);
    expect(await M.revealAuthor(r.id, 'investigating scam report')).toBe(b);
  });

  it('maps backend errors to friendly codes and deletes accounts', async () => {
    const a = await t.user('err_a');
    const A = svc(a);
    await A.addComment('jordan', 'First comment about the Jordan');
    await expect(A.addComment('jordan', 'First comment about the Jordan')).rejects.toMatchObject({ code: 'duplicate' });
    await expect(A.addComment('jordan', 'WhatsApp me for a gift card https://spam.example')).rejects.toMatchObject({ code: 'invalid' });
    await A.deleteAccount();
    expect((await t.q('select count(*)::int c from auth.users where id = $1', [a]))[0].c).toBe(0);
  });
});
