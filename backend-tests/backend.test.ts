/** Runs under `node --test` (real Postgres via PGlite), not Jest. Executed from __tests__/backend.test.ts. */
import { describe, it, before as beforeAll, after as afterAll } from 'node:test';
import { expect } from 'expect';
import { readFileSync } from 'node:fs';
import { makeDb, type TestDb } from './pg.ts';

let t: TestDb;
beforeAll(async () => { t = await makeDb(); });
afterAll(async () => { await t.db.close(); });

const req = (body = 'Please pray for my mother who is recovering from surgery', anonymous = true) =>
  ['insert into prayer_requests(author_id, category, body, anonymous) values (auth.uid(), $1, $2, $3) returning id', ['Healing', body, anonymous]] as [string, unknown[]];

describe('migrations', () => {
  it('apply cleanly and enable RLS on every community table', async () => {
    const rows = await t.q(`select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and not c.relrowsecurity`);
    expect(rows).toEqual([]);
  });
});

describe('guests (anon role)', () => {
  it('can read the public wall and comments but cannot write or read private tables', async () => {
    const a = await t.user('guestseed');
    await t.as(a, (q) => q(...req('A visible request for guests to read')));
    await t.as(null, async (q) => {
      expect((await q('select * from prayer_wall')).length).toBeGreaterThan(0);
      await expect(q('insert into comments(post_id, author_id, body) values ($1, $2, $3)', ['capernaum', a, 'hi'])).rejects.toThrow();
      await expect(q('select * from notifications')).rejects.toThrow();
      await expect(q('select * from prayer_requests')).rejects.toThrow();
      await expect(q('select * from rate_events')).rejects.toThrow();
    });
  });
});

describe('profiles', () => {
  it('validates handles and lets users edit only themselves', async () => {
    const a = await t.user('alice'); const b = await t.user('bob');
    await expect(t.q(`insert into profiles(id, handle, display_name) values ($1, 'Bad Handle', 'x')`, [t.uuid()])).rejects.toThrow();
    await t.as(a, async (q) => { await q(`update profiles set bio = 'hello' where id = $1`, [a]); });
    const r = await t.as(a, (q) => q(`update profiles set bio = 'hacked' where id = $1 returning id`, [b]));
    expect(r).toEqual([]);
  });
});

describe('prayer wall: anonymity with accountability', () => {
  it('hides the author from others but keeps it for the author and logged moderator access', async () => {
    const author = await t.user('anon_author'); const other = await t.user('reader'); const mod = await t.user('mod1', { role: 'admin' }); const plainMod = await t.user('mod1b', { role: 'moderator' });
    const [{ id }] = await t.as(author, (q) => q(...req()));
    const view = await t.as(other, (q) => q('select * from prayer_wall where id = $1', [id]));
    expect(view[0]).toMatchObject({ author_id: null, author_handle: null, author_display: 'Anonymous', anonymous: true, is_mine: false });
    expect(await t.as(other, (q) => q('select * from prayer_requests where id = $1', [id]))).toEqual([]);
    expect((await t.as(author, (q) => q('select author_id from prayer_requests where id = $1', [id])))[0].author_id).toBe(author);
    await expect(t.as(other, (q) => q('select mod_reveal_author($1, $2)', [id, 'curious']))).rejects.toThrow(/forbidden/);
    await expect(t.as(plainMod, (q) => q('select mod_reveal_author($1, $2)', [id, 'investigating a scam report']))).rejects.toThrow(/forbidden/); // moderators cannot unmask
    await expect(t.as(mod, (q) => q('select mod_reveal_author($1, $2)', [id, 'short']))).rejects.toThrow(/reason_required/);
    expect((await t.as(mod, (q) => q('select mod_reveal_author($1, $2) as a', [id, 'investigating a scam report'])))[0].a).toBe(author);
    expect((await t.q(`select count(*)::int c from mod_actions where action='reveal_author'`))[0].c).toBe(1);
  });
  it('is Anonymous to everyone else even for a row stored with anonymous = false (defense in depth)', async () => {
    const a = await t.user('public_author'); const o = await t.user('reader2');
    const [{ id }] = await t.as(a, (q) => q(...req('Praise and prayer for our church family this week', false)));
    const v = (await t.as(o, (q) => q('select * from prayer_wall where id = $1', [id])))[0];
    expect(v).toMatchObject({ author_id: null, author_handle: null, author_display: 'Anonymous', anonymous: false });
  });
});

describe('I prayed for you, responses, answered prayers', () => {
  it('counts prayers, notifies anonymously, supports scripture responses and answered testimonies', async () => {
    const author = await t.user('pr_author'); const p1 = await t.user('pr_one'); const p2 = await t.user('pr_two');
    const [{ id }] = await t.as(author, (q) => q(...req('Praying for wisdom about a hard decision at work')));
    await t.as(p1, (q) => q('insert into prayer_prayers(request_id, user_id) values ($1, auth.uid())', [id]));
    await t.as(p2, (q) => q('insert into prayer_prayers(request_id, user_id) values ($1, auth.uid())', [id]));
    await expect(t.as(p1, (q) => q('insert into prayer_prayers(request_id, user_id) values ($1, auth.uid())', [id]))).rejects.toThrow();
    const v = (await t.as(p1, (q) => q('select prayed_count::int c, prayed_by_me from prayer_wall where id = $1', [id])))[0];
    expect(v).toEqual({ c: 2, prayed_by_me: true });
    const n = await t.as(author, (q) => q(`select kind, actor_id from notifications where kind = 'prayed'`));
    expect(n).toHaveLength(2); expect(n.every((x) => x.actor_id === null)).toBe(true);

    await expect(t.as(p1, (q) => q(`insert into prayer_responses(request_id, author_id, kind, body) values ($1, auth.uid(), 'scripture', 'x')`, [id]))).rejects.toThrow();
    await t.as(p1, (q) => q(`insert into prayer_responses(request_id, author_id, kind, body, scripture_ref) values ($1, auth.uid(), 'scripture', 'Wisdom is promised to those who ask.', 'James 1:5')`, [id]));
    await t.as(p2, (q) => q(`insert into prayer_responses(request_id, author_id, kind, body) values ($1, auth.uid(), 'encouragement', 'Standing with you.')`, [id]));
    const rs = await t.as(author, (q) => q('select * from request_responses($1)', [id]));
    expect(rs.map((r) => r.kind)).toEqual(['scripture', 'encouragement']);
    expect(rs[0].scripture_ref).toBe('James 1:5');
    expect((await t.as(author, (q) => q(`select count(*)::int c from notifications where kind='response'`)))[0].c).toBe(2);

    await t.as(author, (q) => q(`update prayer_requests set status='answered', testimony='The decision became clear and I felt at peace.' where id = $1`, [id]));
    const ans = (await t.as(p1, (q) => q('select status, testimony, answered_at from prayer_wall where id = $1', [id])))[0];
    expect(ans.status).toBe('answered'); expect(ans.answered_at).not.toBeNull();
    expect((await t.as(p1, (q) => q(`select count(*)::int c from notifications where kind='answered'`)))[0].c).toBe(1);
    await t.as(p1, (q) => q('delete from prayer_prayers where request_id = $1 and user_id = auth.uid()', [id]));
  });
});

describe('editing, deleting and tamper-resistance', () => {
  it('lets authors edit/delete their own requests only and protects moderation fields', async () => {
    const a = await t.user('ed_author'); const b = await t.user('ed_other');
    const [{ id }] = await t.as(a, (q) => q(...req('A request that I will edit shortly after posting it')));
    await t.as(a, (q) => q(`update prayer_requests set body = 'An edited request about the same situation', anonymous = false where id = $1`, [id]));
    expect(await t.as(b, (q) => q(`update prayer_requests set body = 'hijack' where id = $1 returning id`, [id]))).toEqual([]);
    await expect(t.as(a, (q) => q(`update prayer_requests set moderation_status = 'hidden' where id = $1`, [id]))).rejects.toThrow();
    await expect(t.as(a, (q) => q(`update prayer_requests set author_id = $2 where id = $1`, [id, b]))).rejects.toThrow();
    await t.as(a, (q) => q(`update prayer_requests set deleted_at = now() where id = $1`, [id]));
    expect(await t.as(b, (q) => q('select * from prayer_wall where id = $1', [id]))).toEqual([]);
  });
});

describe('spam, scams and rate limits', () => {
  it('rejects obvious scams, queues suspicious posts for review and blocks duplicates', async () => {
    const a = await t.user('sp_user');
    await expect(t.as(a, (q) => q(...req('Send money by gift card, WhatsApp me at https://scam.example now')))).rejects.toThrow(/rejected_spam/);
    const [{ id }] = await t.as(a, (q) => q(...req('Please look at https://example.org for details about my need')));
    const st = (await t.as(a, (q) => q('select moderation_status s from prayer_requests where id = $1', [id])))[0].s;
    expect(st).toBe('pending_review');
    const o = await t.user('sp_other');
    expect(await t.as(o, (q) => q('select * from prayer_wall where id = $1', [id]))).toEqual([]);
    const b = await t.user('dup_user');
    await t.as(b, (q) => q('insert into comments(post_id, author_id, body) values ($1, auth.uid(), $2)', ['galilee', 'Beautiful reminder of peace.']));
    await expect(t.as(b, (q) => q('insert into comments(post_id, author_id, body) values ($1, auth.uid(), $2)', ['galilee', 'Beautiful reminder of peace.']))).rejects.toThrow(/duplicate/);
  });
  it('rate-limits prayer requests and comments', async () => {
    const a = await t.user('rl_user');
    await t.as(a, (q) => q(...req('First request, please pray for my studies')));
    await t.as(a, (q) => q(...req('Second request, please pray for my family')));
    await expect(t.as(a, (q) => q(...req('Third request, please pray for my health')))).rejects.toThrow(/rate_limited/);
    const b = await t.user('rl_comment');
    for (let i = 0; i < 5; i++) await t.as(b, (q) => q('insert into comments(post_id, author_id, body) values ($1, auth.uid(), $2)', ['jordan', `Comment number ${i} on this post`]));
    await expect(t.as(b, (q) => q('insert into comments(post_id, author_id, body) values ($1, auth.uid(), $2)', ['jordan', 'One comment too many']))).rejects.toThrow(/rate_limited/);
  });
  it('requires a profile and honours bans', async () => {
    const ghost = t.uuid(); await t.q('insert into auth.users(id) values ($1)', [ghost]);
    await expect(t.as(ghost, (q) => q(...req()))).rejects.toThrow(/profile_required/);
    const a = await t.user('ban_target'); const m = await t.user('mod_ban', { role: 'admin' });
    await t.as(m, (q) => q(`select mod_restrict_user($1, 'banned', null, 'spam')`, [a]));
    await expect(t.as(a, (q) => q(...req('Trying to post while banned from the community')))).rejects.toThrow(/restricted/);
    await t.as(m, (q) => q(`select mod_lift_restrictions($1, 'appeal accepted')`, [a]));
    await t.as(a, (q) => q(...req('Back after the restriction was lifted by a moderator')));
  });
});

describe('comments, replies, likes, follows', () => {
  it('threads one level deep, notifies replies and reports engagement', async () => {
    const a = await t.user('c_a'); const b = await t.user('c_b');
    const [{ id: root }] = await t.as(a, (q) => q('insert into comments(post_id, author_id, body) values ($1, auth.uid(), $2) returning id', ['bethlehem', 'What a lovely reflection on Bethlehem.']));
    const [{ id: reply }] = await t.as(b, (q) => q('insert into comments(post_id, author_id, parent_id, body) values ($1, auth.uid(), $2, $3) returning id', ['bethlehem', root, 'Agreed, thank you for sharing.']));
    await expect(t.as(a, (q) => q('insert into comments(post_id, author_id, parent_id, body) values ($1, auth.uid(), $2, $3)', ['bethlehem', reply, 'Reply to a reply is not allowed']))).rejects.toThrow(/replies_one_level/);
    await expect(t.as(a, (q) => q('insert into comments(post_id, author_id, parent_id, body) values ($1, auth.uid(), $2, $3)', ['galilee', root, 'Wrong post for this parent comment']))).rejects.toThrow(/bad_parent/);
    expect((await t.as(a, (q) => q(`select actor_id from notifications where kind='reply'`)))[0].actor_id).toBe(b);
    await t.as(a, (q) => q('insert into post_likes(user_id, post_id) values (auth.uid(), $1)', ['bethlehem']));
    await t.as(b, (q) => q('insert into post_likes(user_id, post_id) values (auth.uid(), $1)', ['bethlehem']));
    const e = (await t.as(a, (q) => q(`select * from post_engagement(array['bethlehem','nothing'])`)));
    expect(e[0]).toMatchObject({ post_id: 'bethlehem', liked_by_me: true }); expect(Number(e[0].likes)).toBe(2); expect(Number(e[0].comments)).toBe(2);
    expect(Number(e[1].likes)).toBe(0);
    expect((await t.as(null, (q) => q(`select * from post_comments('bethlehem')`)))).toHaveLength(2);
  });
  it('supports user and creator follows with validation', async () => {
    const a = await t.user('f_a'); const b = await t.user('f_b');
    await t.as(a, (q) => q(`insert into follows(follower_id, target_type, target_key) values (auth.uid(), 'user', $1)`, [b]));
    await t.as(a, (q) => q(`insert into follows(follower_id, target_type, target_key) values (auth.uid(), 'creator', 'youtube:HolyLandTravel')`));
    await expect(t.as(a, (q) => q(`insert into follows(follower_id, target_type, target_key) values (auth.uid(), 'user', $1)`, [a]))).rejects.toThrow(/cannot_follow_self/);
    await expect(t.as(a, (q) => q(`insert into follows(follower_id, target_type, target_key) values (auth.uid(), 'creator', 'javascript:alert(1)')`))).rejects.toThrow(/bad_creator_key/);
    expect(Number((await t.as(null, (q) => q(`select follower_count('user', $1) c`, [b])))[0].c)).toBe(1);
    expect((await t.as(b, (q) => q(`select actor_id from notifications where kind='follow'`)))[0].actor_id).toBe(a);
  });
});

describe('blocking, reporting and moderation', () => {
  it('blocks hide content both ways and stop interaction', async () => {
    const a = await t.user('bl_a'); const b = await t.user('bl_b');
    const [{ id }] = await t.as(b, (q) => q(...req('A request from the person who will be blocked soon')));
    expect(await t.as(a, (q) => q('select id from prayer_wall where id = $1', [id]))).toHaveLength(1);
    await t.as(a, (q) => q('insert into blocks(blocker_id, blocked_id) values (auth.uid(), $1)', [b]));
    expect(await t.as(a, (q) => q('select id from prayer_wall where id = $1', [id]))).toEqual([]);
    const [{ id: mine }] = await t.as(a, (q) => q(...req('A request from the person who did the blocking')));
    expect(await t.as(b, (q) => q('select id from prayer_wall where id = $1', [mine]))).toEqual([]);
    await expect(t.as(b, (q) => q('insert into prayer_prayers(request_id, user_id) values ($1, auth.uid())', [mine]))).rejects.toThrow(/blocked/);
    await t.as(a, (q) => q('delete from blocks where blocked_id = $1', [b]));
    expect(await t.as(a, (q) => q('select id from prayer_wall where id = $1', [id]))).toHaveLength(1);
  });
  it('report → moderator queue → hide, audited, author notified; non-moderators denied', async () => {
    const author = await t.user('rp_author'); const rep = await t.user('rp_reporter'); const mod = await t.user('rp_mod', { role: 'admin' });
    const [{ id }] = await t.as(author, (q) => q('insert into comments(post_id, author_id, body) values ($1, auth.uid(), $2) returning id', ['jericho', 'This comment will be reported by someone']));
    await t.as(rep, (q) => q(`insert into reports(reporter_id, target_type, target_id, reason) values (auth.uid(), 'comment', $1, 'harassment')`, [id]));
    await expect(t.as(rep, (q) => q(`insert into reports(reporter_id, target_type, target_id, reason) values (auth.uid(), 'comment', $1, 'spam')`, [id]))).rejects.toThrow();
    await expect(t.as(rep, (q) => q('select * from mod_queue()'))).rejects.toThrow(/forbidden/);
    await expect(t.as(null, (q) => q('select * from mod_queue()'))).rejects.toThrow();
    const queue = await t.as(mod, (q) => q('select * from mod_queue()'));
    expect(queue[0]).toMatchObject({ target_type: 'comment', target_id: id, target_author: author });
    await expect(t.as(mod, (q) => q(`select mod_set_status('comment', $1, 'visible', '')`, [id]))).rejects.toThrow(/reason_required/);
    await t.as(mod, (q) => q(`select mod_resolve_report($1, 'hide', 'harassment confirmed')`, [queue[0].report_id]));
    expect(await t.as(rep, (q) => q(`select * from post_comments('jericho')`))).toEqual([]);
    expect((await t.as(author, (q) => q(`select data from notifications where kind='moderation'`)))[0].data).toEqual({ status: 'hidden' });
    expect((await t.q(`select count(*)::int c from mod_actions where action in ('set_hidden','report_hide')`))[0].c).toBe(2);
    expect((await t.as(rep, (q) => q(`select status from reports`)))[0].status).toBe('actioned');
    await expect(t.as(author, (q) => q(`update comments set moderation_status='visible' where id = $1`, [id]))).rejects.toThrow();
  });
  it('approves or removes pending content', async () => {
    const a = await t.user('pend_a', { old: false }); const mod = await t.user('pend_mod', { role: 'moderator' });
    const [{ id }] = await t.as(a, (q) => q(...req('Could you please pray for me? Details at https://example.org/help')));
    expect((await t.as(mod, (q) => q('select * from mod_pending()'))).some((r) => r.target_id === id)).toBe(true);
    await t.as(mod, (q) => q(`select mod_set_status('prayer_request', $1, 'visible', 'reviewed and approved')`, [id]));
    expect(await t.as(mod, (q) => q('select id from prayer_wall where id = $1', [id]))).toHaveLength(1);
  });
});

describe('account deletion', () => {
  it('removes the account and everything it shared', async () => {
    const a = await t.user('del_a'); const b = await t.user('del_b');
    const [{ id }] = await t.as(a, (q) => q(...req('A request that disappears with the account')));
    await t.as(b, (q) => q('insert into prayer_prayers(request_id, user_id) values ($1, auth.uid())', [id]));
    await t.as(a, (q) => q('insert into post_likes(user_id, post_id) values (auth.uid(), $1)', ['cana']));
    await t.as(a, (q) => q('select delete_my_account()'));
    expect((await t.q('select count(*)::int c from auth.users where id = $1', [a]))[0].c).toBe(0);
    for (const tbl of ['profiles', 'prayer_requests', 'post_likes']) expect((await t.q(`select count(*)::int c from ${tbl} where ${tbl === 'profiles' ? 'id' : tbl === 'prayer_requests' ? 'author_id' : 'user_id'} = $1`, [a]))[0].c).toBe(0);
    expect((await t.q('select count(*)::int c from prayer_prayers where request_id = $1', [id]))[0].c).toBe(0);
    expect((await t.as(b, (q) => q('select id from prayer_wall where id = $1', [id])))).toEqual([]);
  });
});

describe('spam heuristic parity', () => {
  it('SQL content_risk() matches the shared vectors (also asserted against src/community/guard.ts in Jest)', async () => {
    const vectors = JSON.parse(readFileSync(new URL('./risk-vectors.json', import.meta.url), 'utf8')) as [string, number][];
    for (const [text, score] of vectors) expect([text, (await t.q('select content_risk($1) s', [text]))[0].s]).toEqual([text, score]);
  });
});
