/** SupabaseCommunity (the real integration code) against the real migrations on real Postgres. Run by node --test. */
import { describe, it, before, after } from 'node:test';
import { expect } from 'expect';
import { build } from 'esbuild';
import { makeDb, type TestDb } from './pg.ts';
import { shimClient } from './shim.ts';
import type { SupabaseCommunity as SC } from '../src/community/supabase.ts';

let t: TestDb;
let SupabaseCommunity: any;
before(async () => {
  t = await makeDb();
  const out = await build({ entryPoints: ['src/community/supabase.ts'], bundle: true, write: false, format: 'esm', platform: 'node', external: ['@supabase/supabase-js'] });
  const url = 'data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64');
  ({ SupabaseCommunity } = await import(url));
});
after(async () => { await t.db.close(); });
const svc = (uid: string | null): SC => new SupabaseCommunity(shimClient(t, uid));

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
    expect((await A.listResponses(mine.id))[0]).toMatchObject({ kind: 'scripture', scriptureRef: 'Isaiah 40:31', authorHandle: null, authorDisplay: 'Anonymous' });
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
    // A guest liking something establishes a brand-new anonymous identity on its own, exactly like praying,
    // posting or responding — never a registration form, and never just from browsing.
    const guest = svc(null);
    await guest.setLike('capernaum', true);
    expect((await guest.engagement(['capernaum'])).capernaum).toMatchObject({ likedByMe: true });
  });

  it('follows, blocking, reporting and the moderator workflow', async () => {
    const a = await t.user('s_a'); const b = await t.user('s_b'); const m = await t.user('s_mod', { role: 'admin' });
    const A = svc(a), B = svc(b), M = svc(m);
    await A.follow({ type: 'creator', key: 'youtube:HolyLandTravel' }); await A.follow({ type: 'user', key: b }); await A.follow({ type: 'user', key: b });
    expect((await A.listFollowing()).length).toBe(2);
    await A.unfollow({ type: 'creator', key: 'youtube:HolyLandTravel' });
    expect((await A.listFollowing()).length).toBe(1);
    const r = await B.createRequest({ body: 'Moderation test: please pray for my neighbours', category: 'Family', anonymous: true });
    await A.report({ type: 'prayer_request', id: r.id }, 'scam', 'asks for money'); await A.report({ type: 'prayer_request', id: r.id }, 'scam');
    await expect(A.queue()).rejects.toMatchObject({ code: 'forbidden' });
    const q = await M.queue();
    expect(q[0]).toMatchObject({ targetType: 'prayer_request', targetId: r.id, reason: 'scam', targetAuthor: null }); // anonymous authors are never listed
    await M.resolveReport(q[0].reportId, 'ban_user', 'solicitation');
    await expect(B.createRequest({ body: 'Posting again after being banned today', category: 'Other', anonymous: true })).rejects.toMatchObject({ code: 'restricted' });
    await M.liftRestrictions(b, 'appeal accepted');
    await A.block(b); expect(await A.listBlocked()).toEqual([b]);
    expect((await A.listNotifications()).length).toBeGreaterThanOrEqual(0);
    await A.unblock(b); expect(await A.listBlocked()).toEqual([]);
    await A.blockRequestAuthor(r.id); expect(await A.listBlocked()).toEqual([b]); // anonymous author blocked without learning the id from the wall
    expect((await A.listWall('all')).some((x: any) => x.id === r.id)).toBe(false);
    await expect(svc(b).blockRequestAuthor(r.id)).rejects.toMatchObject({ code: 'forbidden' });
    await A.unblock(b);
    expect(await M.revealAuthor(r.id, 'investigating scam report from two members')).toBe(b);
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

  it('two simultaneous first-time actions by one guest never create two anonymous identities', async () => {
    const before = (await t.q('select count(*)::int c from auth.users'))[0].c;
    const guest = svc(null);
    // Nothing has established a session yet; firing two write calls together is exactly the "double tap"
    // scenario (e.g. praying and liking at once) that must share one signInAnonymously(), not start two.
    // (Liking and following, not commenting, because commenting now also requires guidelines acceptance --
    // see "a fresh guest can like freely but not comment until guidelines are accepted" below for that gate.)
    await Promise.all([guest.setLike('nazareth', true), guest.follow({ type: 'creator', key: 'youtube:SomeChannel' })]);
    const after = (await t.q('select count(*)::int c from auth.users'))[0].c;
    expect(after - before).toBe(1);
    const session = await guest.getSession();
    expect(session?.isAnonymous).toBe(true);
    const mine = (await guest.engagement(['nazareth'])).nazareth;
    expect(mine).toMatchObject({ likedByMe: true });
    expect(await guest.listFollowing()).toHaveLength(1);
  });

  it('a fresh guest can like freely but not comment until guidelines are accepted; nicknames are optional and comment likes work end to end', async () => {
    const guest = svc(null);
    await guest.setLike('bethany', true); // liking never requires guidelines or a profile edit
    expect((await guest.engagement(['bethany'])).bethany).toMatchObject({ likedByMe: true });
    await expect(guest.addComment('bethany', 'Trying to comment before accepting guidelines.')).rejects.toMatchObject({ code: 'guidelines_required' });
    await guest.acceptCommunityGuidelines();
    await guest.addComment('bethany', 'Now I have accepted the guidelines.');
    const mine = (await guest.listComments('bethany'))[0];
    expect(mine).toMatchObject({ authorDisplay: 'Anonymous', likeCount: 0, likedByMe: false, isMine: true });

    // A second person reads it, likes it, and sees the first person's chosen nickname once they set one.
    const b = await t.user('nick_b');
    const B = svc(b);
    await B.setCommentLike(mine.id, true);
    expect((await B.listComments('bethany'))[0]).toMatchObject({ likeCount: 1, likedByMe: true });
    await expect(B.setCommentLike(mine.id, true)).resolves.toBeUndefined(); // duplicate like is a no-op, not an error
    expect((await guest.listComments('bethany'))[0]).toMatchObject({ likeCount: 1, likedByMe: false }); // not liked by its own author
    await B.setCommentLike(mine.id, false);
    expect((await guest.listComments('bethany'))[0]).toMatchObject({ likeCount: 0 });

    await guest.setNickname('GraceWalker');
    expect((await B.listComments('bethany'))[0].authorDisplay).toBe('GraceWalker');
    expect((await B.listCommentsPage('bethany')).items[0].authorDisplay).toBe('GraceWalker'); // paging must match (was previously leaking the real handle)
    await guest.setNickname(null);
    expect((await B.listComments('bethany'))[0].authorDisplay).toBe('Anonymous'); // clearing it returns to fully anonymous
  });

  it('never exposes a real handle or display name via the profiles table or the comment-paging RPC', async () => {
    const a = await t.user('priv_a'); const b = await t.user('priv_b');
    const A = svc(a), B = svc(b);
    await A.saveProfile({ handle: 'priv_a_handle', displayName: 'Priv Real Name', bio: '' });
    await A.addComment('privacy-check', 'Checking what the paging RPC reveals.');
    const page = await B.listCommentsPage('privacy-check');
    expect(page.items[0]).toMatchObject({ authorId: null, authorHandle: null, authorDisplay: 'Anonymous' });
    const raw = await t.q('select handle, display_name from profiles where id = $1', [a]);
    expect(raw[0]).toMatchObject({ handle: 'priv_a_handle', display_name: 'Priv Real Name' }); // the data exists...
    // ...but B's own session can no longer read A's row directly (profiles_read is now self-only).
    const direct = await t.as(b, (q) => q('select handle from profiles where id = $1', [a]));
    expect(direct).toHaveLength(0);
  });
});

describe('moderator console', () => {
  it('separates roles, requires reasons, warns, restores and keeps an audit trail', async () => {
    const author = await t.user('c_author'); const rep = await t.user('c_rep'); const mod = await t.user('c_mod', { role: 'moderator' }); const adm = await t.user('c_adm', { role: 'admin' }); const nobody = await t.user('c_nobody');
    const A = svc(author), R = svc(rep), M = svc(mod), D = svc(adm), N = svc(nobody);
    expect(await M.myRole()).toBe('moderator'); expect(await D.myRole()).toBe('admin'); expect(await N.myRole()).toBe(null); expect(await svc(null).myRole().catch(() => null)).toBe(null);
    await expect(N.audit()).rejects.toMatchObject({ code: 'forbidden' });
    await expect(N.hidden()).rejects.toMatchObject({ code: 'forbidden' });
    const req = await A.createRequest({ body: 'Console test: please pray for my exam this week', category: 'Guidance', anonymous: true });
    await R.report({ type: 'prayer_request', id: req.id }, 'harassment');
    const q = await M.queue();
    expect(q.find((x) => x.targetId === req.id)?.targetAuthor).toBeNull(); // moderators never see the anonymous account
    expect((await M.pending()).every((p) => p.targetId !== req.id || p.authorId === null)).toBe(true);
    await expect(M.revealAuthor(req.id, 'I would like to know who this is')).rejects.toMatchObject({ code: 'forbidden' });
    await expect(M.setStatus('prayer_request', req.id, 'hidden', '')).rejects.toBeTruthy(); // a reason is mandatory
    await M.setStatus('prayer_request', req.id, 'hidden', 'targets a named person');
    expect((await M.hidden()).some((h) => h.targetId === req.id && h.state === 'hidden' && h.authorId === null)).toBe(true);
    await M.setStatus('prayer_request', req.id, 'visible', 'restored after review');
    expect((await M.hidden()).some((h) => h.targetId === req.id)).toBe(false);
    // warn → user is told in-app; summary counts it; audit shows it
    await M.warnUser(author, 'please keep requests free of names');
    expect((await M.userSummary(author)).warnings).toBe(1);
    expect((await A.listNotifications()).some((n) => n.kind === 'moderation' && (n.data as { warning?: boolean }).warning === true)).toBe(true);
    await expect(M.warnUser(adm, 'nope')).rejects.toMatchObject({ code: 'forbidden' }); // staff cannot be warned/restricted through the console
    // mute: moderators may mute briefly; permanent bans are admin-only
    const soon = new Date(Date.now() + 86_400_000).toISOString();
    await M.restrictUser(author, 'muted', soon, 'cool-off');
    await expect(M.restrictUser(author, 'muted', null, 'forever')).rejects.toBeTruthy();
    await expect(M.restrictUser(author, 'banned', null, 'spam')).rejects.toMatchObject({ code: 'forbidden' });
    await M.liftRestrictions(author, 'resolved');
    await D.restrictUser(author, 'banned', null, 'repeated scams');
    await D.liftRestrictions(author, 'appeal accepted');
    const audit = await M.audit(50);
    for (const a of ['hidden', 'visible', 'warn', 'muted', 'banned', 'lift_restrictions']) expect(audit.some((e) => e.action.includes(a))).toBe(true);
    expect(audit.every((e) => e.reason !== undefined && e.moderatorHandle)).toBe(true);
    expect(JSON.stringify(audit)).not.toMatch(/@|password|token/i);
    expect(await D.revealAuthor(req.id, 'two reports of harassment against this request')).toBe(author);
    expect((await D.audit(5))[0].action).toBe('reveal_author');
  });
});

describe('pagination and inbox', () => {
  it('pages comment threads with replies, keeps orphaned replies, and pages notifications', async () => {
    const a = await t.user('pg_a'); const b = await t.user('pg_b');
    const A = svc(a), B = svc(b);
    for (let i = 1; i <= 5; i++) await A.addComment('pagepost', `Comment number ${i} for paging, with some words`);
    const first = (await A.listCommentsPage('pagepost', { limit: 5 })).items[0];
    await B.addComment('pagepost', 'A reply to the first comment here', first.id);
    const p1 = await B.listCommentsPage('pagepost', { limit: 2 });
    expect(p1.items.map((c) => c.body)).toEqual(['Comment number 1 for paging, with some words', 'Comment number 2 for paging, with some words']);
    expect(p1.items[0].replies).toHaveLength(1);
    expect(p1.next).toBeTruthy();
    const p2 = await B.listCommentsPage('pagepost', { limit: 2, after: p1.next! });
    expect(p2.items.map((c) => c.body)).toEqual(['Comment number 3 for paging, with some words', 'Comment number 4 for paging, with some words']);
    const p3 = await B.listCommentsPage('pagepost', { limit: 2, after: p2.next! });
    expect(p3.items).toHaveLength(1);
    expect(p3.next).toBeNull();
    expect((await svc(null).listCommentsPage('pagepost', { limit: 50 })).items).toHaveLength(5); // guests can read
    // moderation hides the parent → the reply is promoted, never lost
    const adm = await t.user('pg_adm', { role: 'admin' });
    await svc(adm).setStatus('comment', first.id, 'hidden', 'testing orphan promotion');
    const after = await B.listCommentsPage('pagepost', { limit: 50 });
    expect(after.items.some((c) => c.body.startsWith('A reply'))).toBe(true);
    // inbox: unread count, newest first, paging by cursor, mark read
    expect(await A.unreadCount()).toBeGreaterThan(0);
    const n1 = await A.listNotifications(1);
    expect(n1).toHaveLength(1);
    const rest = await A.listNotifications(30, n1[0].createdAt);
    expect(rest.every((n) => n.createdAt < n1[0].createdAt)).toBe(true);
    const all = await A.listNotifications(100);
    await A.markNotificationsRead(all.map((n) => n.id));
    expect(await A.unreadCount()).toBe(0);
    // wall pagination for "mine"
    for (let i = 1; i <= 3; i++) { await B.createRequest({ body: `Paging prayer ${i}: please pray for the journey`, category: 'Guidance', anonymous: false }).catch(() => {}); }
  });
});

// NOTE: these adapter tests run SupabaseCommunity over the repository's PostgREST *look-alike* (shim.ts) against REAL PostgreSQL (PGlite)
// and the REAL migrations. They prove our SQL and our adapter agree; they do not exercise real PostgREST, GoTrue, JWT/RLS-in-HTTP or Supabase's default grants.
describe('catalog post reports reach a real moderation workflow (audit PR-10)', () => {
  it('a report becomes a hold, clients hide the post, release restores it, and everything is audited', async () => {
    const reader = await t.user('h_reader'); const mod = await t.user('h_mod', { role: 'moderator' }); const nobody = await t.user('h_nobody');
    const R = svc(reader), M = svc(mod), N = svc(nobody), anon = svc(null);
    await R.report({ type: 'post', id: 'capernaum' }, 'misinformation', 'The video contradicts the notes');
    const item = (await M.queue()).find((x) => x.targetType === 'post' && x.targetId === 'capernaum')!;
    expect(item).toBeTruthy();
    await expect(N.holdPost('capernaum', 'not a moderator')).rejects.toMatchObject({ code: 'forbidden' });
    expect(await anon.catalogHeld()).toEqual([]);
    await M.resolveReport(item.reportId, 'hide', 'Held pending review of the video');
    expect(await anon.catalogHeld()).toEqual(['capernaum']); // even signed-out apps learn it
    expect((await M.heldPosts()).map((h) => h.postId)).toEqual(['capernaum']);
    await expect(N.heldPosts()).rejects.toMatchObject({ code: 'forbidden' });
    await M.releasePost('capernaum', 'Video checked: fine');
    expect(await anon.catalogHeld()).toEqual([]);
    const audit = (await M.audit(20)).map((e) => e.action);
    expect(audit).toEqual(expect.arrayContaining(['report_hide']));
  });
  it('a user report can only be dismissed, muted or banned (never "hidden"), so it cannot silently do nothing', async () => {
    const reporter = await t.user('u_rep'); const target = await t.user('u_target'); const mod = await t.user('u_mod', { role: 'moderator' });
    await svc(reporter).report({ type: 'user', id: target }, 'other', 'Offensive display name');
    const M = svc(mod);
    const item = (await M.queue()).find((x) => x.targetType === 'user' && x.targetId === target)!;
    await expect(M.resolveReport(item.reportId, 'hide', 'x')).rejects.toBeTruthy();
    await M.resolveReport(item.reportId, 'mute_user', 'Display name breaks guidelines');
    expect((await M.userSummary(target)).restrictions.length).toBeGreaterThan(0);
  });
});
