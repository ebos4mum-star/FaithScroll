/**
 * LIVE verification against a REAL Supabase project (not PGlite, not mocked). It drives the app's own SupabaseCommunity client with real users,
 * so it checks the migrations, RLS, triggers and RPCs exactly as the shipped app uses them.
 *
 * Needs (environment only, never committed, never printed):
 *   SUPABASE_URL, SUPABASE_ANON_KEY        – the public values the app is built with
 *   SUPABASE_SERVICE_KEY                   – used ONLY to create and delete three throw-away test accounts (verify-*@example.com); store it nowhere
 * Run: npm run verify:supabase     (see docs/21-owner-setup-checklist.md)
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SupabaseCommunity } from '../../src/community/supabase';

const URL = process.env.SUPABASE_URL ?? '', ANON = process.env.SUPABASE_ANON_KEY ?? '', SERVICE = process.env.SUPABASE_SERVICE_KEY ?? '';
if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(URL) || !ANON || !SERVICE) { console.error('Set SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_KEY (see docs/21).'); process.exit(2); }

const results: [boolean, string, string?][] = [];
const check = async (name: string, fn: () => Promise<void>) => { try { await fn(); results.push([true, name]); } catch (e) { results.push([false, name, String((e as Error).message ?? e)]); } };
const must = (c: unknown, m: string) => { if (!c) throw new Error(m); };
const at = async <T>(label: string, p: Promise<T>): Promise<T> => { try { return await p; } catch (e) { throw new Error(`${label}: ${(e as Error).message}`); } };
const rejects = async (p: Promise<unknown> | PromiseLike<unknown>, m: string) => { let failed = false; try { const r = (await p) as { error?: unknown } | undefined; failed = !!(r && 'error' in r && r.error); } catch { failed = true; } must(failed, m); };

const admin = createClient(URL, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });
const stamp = Date.now().toString(36);
const mk = async (tag: string) => {
  const email = `verify-${tag}-${stamp}@example.com`, password = `Vf-${stamp}-${Math.random().toString(36).slice(2)}-Aa1!`;
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw new Error('could not create test user: ' + error?.message);
  const client: SupabaseClient = createClient(URL, ANON, { auth: { persistSession: false, autoRefreshToken: false } });
  const s = await client.auth.signInWithPassword({ email, password });
  if (s.error) throw new Error('test user sign-in failed: ' + s.error.message);
  return { id: data.user.id, client, svc: new SupabaseCommunity(client) };
};
const guestClient = createClient(URL, ANON, { auth: { persistSession: false, autoRefreshToken: false } });
const guest = new SupabaseCommunity(guestClient);

const users: string[] = [];
try {
  const A = await mk('a'); users.push(A.id);
  const B = await mk('b'); users.push(B.id);
  const C = await mk('c'); users.push(C.id);
  const D = await mk('d'); users.push(D.id); // moderator/admin test account (role granted with the service key, as the owner will do)
  { const r = await admin.from('user_roles').insert({ user_id: D.id, role: 'admin' }); if (r.error) console.log('role grant error:', r.error.message); } await D.svc.saveProfile({ handle: `vd_${stamp}`, displayName: 'Verifier Mod', bio: '' });
  let reqId = '', anonId = '', commentId = '';

  await check('profiles: save profile, handle is unique, other users cannot edit it', async () => {
    await A.svc.saveProfile({ handle: `va_${stamp}`, displayName: 'Verifier A', bio: '' });
    await B.svc.saveProfile({ handle: `vb_${stamp}`, displayName: 'Verifier B', bio: '' });
    await C.svc.saveProfile({ handle: `vc_${stamp}`, displayName: 'Verifier C', bio: '' });
    await rejects(C.svc.saveProfile({ handle: `va_${stamp}`, displayName: 'Copycat', bio: '' }), 'duplicate handle must be refused');
    const upd = await B.client.from('profiles').update({ display_name: 'Hacked' }).eq('id', A.id).select(); must(!!upd.error || (upd.data ?? []).length === 0, 'B changed A profile');
    const r = await B.client.from('profiles').select('display_name').eq('id', A.id).maybeSingle();
    must(!r.data || r.data.display_name === 'Verifier A', 'profile of A was changed by B');
  });
  await check('guests can read the prayer wall but cannot write anything', async () => {
    await guest.listWall('all');
    await rejects(guest.createRequest({ body: 'Guest request', category: 'Other', anonymous: false }), 'guest must not create requests');
    await rejects(guestClient.from('post_likes').insert({ post_id: 'x', user_id: A.id }), 'guest must not like');
  });
  await check('prayer requests: create named and anonymous, edit, delete own only', async () => {
    reqId = (await A.svc.createRequest({ body: 'Please pray for my family this week.', category: 'Family', anonymous: false })).id;
    anonId = (await A.svc.createRequest({ body: 'Please pray for me quietly; I am struggling.', category: 'Other', anonymous: true })).id;
    await A.svc.updateRequest(reqId, { body: 'Please pray for my family this week. Thank you.' });
    await rejects(B.svc.updateRequest(reqId, { body: 'tampered' }), 'B must not edit A request');
    await rejects(B.svc.deleteRequest(reqId), 'B must not delete A request');
  });
  await check('anonymous prayers never reveal the author to other people', async () => {
    const wall = await B.svc.listWall('all');
    const row = wall.find((r) => r.id === anonId); must(row, 'anonymous request not visible on wall');
    must(!row!.authorId && !row!.authorHandle && row!.authorDisplay === 'Anonymous', 'author leaked: ' + JSON.stringify({ a: row!.authorId, h: row!.authorHandle }));
    const raw = await B.client.from('prayer_requests').select('author_id').eq('id', anonId);
    must(!raw.data || raw.data.length === 0 || raw.data.every((x: { author_id: string | null }) => !x.author_id), 'raw table exposes anonymous author_id');
  });
  await check('I Prayed for You: counts once per person, notifies the author, cannot be forged', async () => {
    await B.svc.setPrayed(reqId, true); await B.svc.setPrayed(reqId, true); await C.svc.setPrayed(reqId, true);
    const row = (await A.svc.listWall('all')).find((r) => r.id === reqId);
    must(row && row.prayedCount === 2, 'prayed count should be 2, got ' + row?.prayedCount);
    const n = await A.svc.listNotifications(20); must(n.some((x) => x.kind === 'prayed'), 'author was not notified');
    await rejects(B.client.from('prayer_prayers').insert({ request_id: reqId, user_id: C.id }), 'cannot pray on behalf of someone else');
  });
  await check('encouragement and scripture responses; answered prayers and testimony', async () => {
    await B.svc.addResponse(reqId, { kind: 'encouragement', body: 'Praying for you and your family.' });
    await B.svc.addResponse(reqId, { kind: 'scripture', body: 'A verse for you.', scriptureRef: 'Philippians 4:6-7' });
    must((await A.svc.listResponses(reqId)).length >= 2, 'responses missing');
    await rejects(B.svc.markAnswered(reqId, 'x'), 'only the author may mark answered');
    await A.svc.markAnswered(reqId, 'God answered; thank you for praying.');
    const row = (await A.svc.listWall('all')).find((r) => r.id === reqId);
    must(row?.status === 'answered', 'request not answered');
  });
  await check('likes, comments with replies, follows (own rows only)', async () => {
    await at('A like', A.svc.setLike('verify-post', true)); await at('B like', B.svc.setLike('verify-post', true));
    const eng = await at('engagement', A.svc.engagement(['verify-post'])); must(eng['verify-post']?.likes === 2, 'like count should be 2');
    await at('comment', A.svc.addComment('verify-post', 'First comment for verification.'));
    commentId = (await at('list comments', B.svc.listComments('verify-post')))[0]?.id; must(commentId, 'comment missing');
    await at('reply', B.svc.addComment('verify-post', 'A reply.', commentId));
    await rejects(B.svc.deleteComment(commentId), 'B must not delete A comment');
    await rejects(B.client.from('post_likes').insert({ post_id: 'verify-post', user_id: A.id }), 'cannot like as another user');
    await at('follow', B.svc.follow({ type: 'creator', key: 'youtube:verifier-creator' })); must((await B.svc.listFollowing()).length >= 1, 'follow missing');
    await rejects(B.svc.follow({ type: 'creator', key: 'Not A Valid Key' }), 'malformed creator keys must be refused');
    await rejects(C.client.from('follows').insert({ follower_id: A.id, target_type: 'creator', target_id: 'x' }), 'cannot follow as another user');
  });
  await check('notifications: cannot be created or read by the wrong person', async () => {
    await rejects(B.client.from('notifications').insert({ user_id: A.id, kind: 'follow', data: {} }), 'clients must not insert notifications');
    const mine = await C.client.from('notifications').select('id').eq('user_id', A.id);
    must(!mine.data || mine.data.length === 0, 'C can read A notifications');
  });
  await check('reporting and blocking; moderation is closed to ordinary users', async () => {
    await B.svc.report({ type: 'post', id: reqId }, 'spam', 'verification report');
    await B.svc.blockRequestAuthor(anonId); // identity of an anonymous author is never revealed to the caller
    await rejects(B.client.rpc('mod_queue'), 'non-moderators must not read the moderation queue');
    await rejects(B.client.rpc('mod_reveal_author', { p_request: anonId }), 'non-moderators must not reveal authors');
    const reports = await B.client.from('reports').select('id').neq('reporter_id', B.id);
    must(!reports.data || reports.data.length === 0, 'B can read other people reports');
  });
  await check('moderation (as an admin): queue, hide, warn, mute/lift, reveal-author is audited, catalog hold/release', async () => {
    must((await D.svc.myRole()) === 'admin', 'role not recognised');
    must((await A.svc.myRole()) === null, 'ordinary user has a role');
    const bad = (await B.svc.createRequest({ body: 'Verification request that will be reported.', category: 'Other', anonymous: true })).id;
    await A.svc.report({ type: 'prayer_request', id: bad }, 'harassment', 'verification');
    const q = await at('queue', D.svc.queue('open')); const item = q.find((x) => x.targetId === bad); must(item, 'report missing from queue');
    await rejects(D.svc.revealAuthor(bad, ''), 'reveal without a written reason must be refused');
    const who = await at('reveal', D.svc.revealAuthor(bad, 'Verification: confirm audit trail')); must(who === B.id, 'reveal returned the wrong account');
    must((await D.svc.audit(20)).some((a) => /reveal/.test(a.action)), 'reveal was not audited');
    await at('warn', D.svc.warnUser(B.id, 'Verification warning'));
    must((await B.svc.listNotifications(20)).some((n) => n.kind === 'moderation'), 'warned user not notified');
    await at('mute', D.svc.restrictUser(B.id, 'muted', new Date(Date.now() + 3600e3).toISOString(), 'Verification mute'));
    await rejects(B.svc.createRequest({ body: 'Muted users must not post.', category: 'Other', anonymous: false }), 'muted user could post');
    await at('lift', D.svc.liftRestrictions(B.id, 'Verification lift'));
    await B.svc.createRequest({ body: 'After the mute is lifted the user can post again.', category: 'Other', anonymous: false });
    await at('resolve', D.svc.resolveReport(item!.reportId, 'hide', 'Verification hide'));
    must(!(await A.svc.listWall('all')).some((r) => r.id === bad), 'hidden request still visible to others');
    await rejects(A.svc.warnUser(B.id, 'x'), 'ordinary user must not warn');
    await at('hold', D.svc.holdPost('verify-held-post', 'Verification hold'));
    must((await guest.catalogHeld()).includes('verify-held-post'), 'held catalog post not reported to guests');
    await at('release', D.svc.releasePost('verify-held-post', 'Verification release'));
    must(!(await guest.catalogHeld()).includes('verify-held-post'), 'released post still held');
  });
  await check('account deletion removes the account and its public content', async () => {
    await C.svc.deleteAccount();
    const p = await admin.from('profiles').select('id').eq('id', C.id); must(!p.data || p.data.length === 0, 'profile still exists after deletion');
    const pr = await admin.from('prayer_prayers').select('request_id').eq('user_id', C.id); must(!pr.data || pr.data.length === 0, 'prayers of deleted user remain');
    users.splice(users.indexOf(C.id), 1);
  });
} finally {
  for (const id of users) await admin.auth.admin.deleteUser(id).catch(() => {});
}
for (const [okk, name, why] of results) console.log(`${okk ? 'PASS' : 'FAIL'}  ${name}${why ? '\n      ' + why : ''}`);
const failed = results.filter((r) => !r[0]).length;
console.log(failed ? `\n${failed} check(s) FAILED against the real project.` : `\nAll ${results.length} checks passed against the real Supabase project.`);
process.exit(failed ? 1 : 0);
