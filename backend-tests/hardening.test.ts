/** Adversarial regression tests for the V1 audit (SEC-01…SEC-14). Real Postgres (PGlite) running the real migrations 0001–0007.
 *  These attack the database the way a hostile client would (direct table reads, unlisted columns, helper RPCs). They are NOT mocks. */
import { describe, it, before as beforeAll, after as afterAll } from 'node:test';
import { expect } from 'expect';
import { makeDb, type TestDb } from './pg.ts';

let t: TestDb;
beforeAll(async () => { t = await makeDb(); });
afterAll(async () => { await t.db.close(); });

const ins = (body = 'Please pray for my mother who is recovering from surgery', anonymous = true) =>
  ['insert into prayer_requests(author_id, category, body, anonymous) values (auth.uid(), $1, $2, $3) returning id', ['Healing', body, anonymous]] as [string, unknown[]];

describe('SEC-01 moderators cannot read anonymous authors directly', () => {
  it('base-table reads by a moderator or admin only return their own rows', async () => {
    const writer = await t.user('hw_writer'); const mod = await t.user('hw_mod', { role: 'moderator' }); const admin = await t.user('hw_admin', { role: 'admin' });
    await t.as(writer, (q) => q(...ins('Quietly asking for prayer about a family matter')));
    for (const who of [mod, admin]) {
      expect(await t.as(who, (q) => q('select author_id from prayer_requests'))).toEqual([]);
      expect(await t.as(who, (q) => q('select author_id from comments'))).toEqual([]);
      expect(await t.as(who, (q) => q('select author_id from prayer_responses'))).toEqual([]);
    }
    expect(await t.as(writer, (q) => q('select author_id from prayer_requests'))).toHaveLength(1);
  });
  it('the console queues still work and never list the anonymous author', async () => {
    const writer = await t.user('hw_w2'); const mod = await t.user('hw_mod2', { role: 'moderator' }); const rep = await t.user('hw_rep');
    const [{ id }] = await t.as(writer, (q) => q(...ins('Another private request needing care')));
    await t.as(rep, (q) => q(`insert into reports(reporter_id, target_type, target_id, reason) values (auth.uid(), 'prayer_request', $1, 'other')`, [id]));
    const queue = await t.as(mod, (q) => q(`select target_body, target_author from mod_queue('open') where target_id = $1`, [id]));
    expect(queue[0].target_author).toBeNull();
    expect(queue[0].target_body).toContain('private request');
  });
});

describe('SEC-02 every public text field is scored', () => {
  const SPAM = 'GIVEAWAY! WhatsApp +1 555 123 4567 click the link https://scam.example https://x.example bitcoin';
  it('rejects spam in a testimony on update and on insert', async () => {
    const u = await t.user('hw_t1');
    const [{ id }] = await t.as(u, (q) => q(...ins('Please pray for my exam preparation this week')));
    await expect(t.as(u, (q) => q(`update prayer_requests set status='answered', testimony=$2 where id=$1`, [id, SPAM]))).rejects.toThrow(/rejected_spam/);
    await expect(t.as(u, (q) => q(`insert into prayer_requests(author_id, category, body, anonymous, testimony) values (auth.uid(),'Healing','Another honest request for prayer today',false,$1)`, [SPAM]))).rejects.toThrow(/rejected_spam/);
  });
  it('holds a suspicious testimony for review instead of publishing it, and lets a clean one through', async () => {
    const u = await t.user('hw_t2');
    const [{ id }] = await t.as(u, (q) => q(...ins('Praying for healing after my operation this month', false)));
    const held = await t.as(u, (q) => q(`update prayer_requests set status='answered', testimony='God answered! See our story https://church.example/story' where id=$1 returning moderation_status`, [id]));
    expect(held[0].moderation_status).toBe('pending_review');
    expect(await t.as(null, (q) => q('select * from prayer_wall where id = $1', [id]))).toEqual([]);
    const u2 = await t.user('hw_t3');
    const [{ id: id2 }] = await t.as(u2, (q) => q(...ins('Praying for peace in my family this week', false)));
    await t.as(u2, (q) => q(`update prayer_requests set status='answered', testimony='Thank you all, we are at peace.' where id=$1`, [id2]));
    expect((await t.as(null, (q) => q('select testimony from prayer_wall where id = $1', [id2])))[0].testimony).toMatch(/at peace/);
  });
  it('scores profile text and reserves official-looking handles', async () => {
    const u = await t.user('hw_prof');
    await expect(t.as(u, (q) => q(`update profiles set bio=$1 where id=auth.uid()`, [SPAM.slice(0, 200)]))).rejects.toThrow(/rejected_spam/);
    for (const h of ['faithscroll', 'admin', 'moderator2', 'support']) {
      await expect(t.as(u, (q) => q(`update profiles set handle=$1 where id=auth.uid()`, [h]))).rejects.toThrow(/reserved_handle/);
    }
    await t.as(u, (q) => q(`update profiles set handle='hw_prof_ok' where id=auth.uid()`));
  });
  it('edits by brand-new accounts that add a link are held', async () => {
    const u = await t.user('hw_new', { old: false });
    const [{ id }] = await t.as(u, (q) => q(...ins('A plain request that is fine for now please', false)));
    const r = await t.as(u, (q) => q(`update prayer_requests set body='A plain request, details at https://example.org/x' where id=$1 returning moderation_status`, [id]));
    expect(r[0].moderation_status).toBe('pending_review');
  });
});

describe('SEC-03 moderators cannot reverse administrator sanctions', () => {
  it('only admins lift bans; a moderator lifts only a mute they imposed', async () => {
    const admin = await t.user('hw_a', { role: 'admin' }); const mod = await t.user('hw_m', { role: 'moderator' }); const mod2 = await t.user('hw_m2', { role: 'moderator' });
    const banned = await t.user('hw_banned'); const muted = await t.user('hw_muted');
    await t.as(admin, (q) => q(`select mod_restrict_user($1,'banned',null,'repeated harassment of members')`, [banned]));
    await expect(t.as(mod, (q) => q(`select mod_lift_restrictions($1,'trying to undo it')`, [banned]))).rejects.toThrow(/forbidden/);
    expect(await t.q('select 1 from user_restrictions where user_id=$1', [banned])).toHaveLength(1);
    await t.as(mod, (q) => q(`select mod_restrict_user($1,'muted', now() + interval '3 days','cooling off after heated thread')`, [muted]));
    await expect(t.as(mod2, (q) => q(`select mod_lift_restrictions($1,'not my sanction')`, [muted]))).rejects.toThrow(/forbidden/);
    await t.as(mod, (q) => q(`select mod_lift_restrictions($1,'resolved after talking')`, [muted]));
    expect(await t.q('select 1 from user_restrictions where user_id=$1', [muted])).toEqual([]);
    await t.as(admin, (q) => q(`select mod_lift_restrictions($1,'appeal accepted by the team')`, [banned]));
    expect(await t.q('select 1 from user_restrictions where user_id=$1', [banned])).toEqual([]);
  });
});

describe('SEC-04 internal functions and privileges', () => {
  it('anonymous clients can execute only the documented read functions', async () => {
    const rows = await t.q(`select p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace
      where n.nspname='public' and p.prorettype <> 'trigger'::regtype and has_function_privilege('anon', p.oid, 'EXECUTE') order by 1`);
    expect(rows.map((r) => r.proname)).toEqual(['catalog_held', 'follower_count', 'is_blocked_between', 'post_comments', 'post_comments_page', 'post_engagement', 'request_responses']);
  });
  it('signed-in clients cannot call internal helpers, and mod_* stays role-gated', async () => {
    const u = await t.user('hw_plain'); const mod = await t.user('hw_modx', { role: 'moderator' });
    for (const sql of [`select is_moderator('${mod}')`, `select assert_can_post('${mod}')`, `select check_rate('junk', 100000, interval '1 year')`, `select content_risk('x')`]) {
      await expect(t.as(u, (q) => q(sql))).rejects.toThrow(/permission denied/);
    }
    await expect(t.as(u, (q) => q(`select * from mod_queue('open')`))).rejects.toThrow(/forbidden/);
    await expect(t.as(null, (q) => q(`select * from mod_queue('open')`))).rejects.toThrow(/permission denied/);
  });
  it('block relationships cannot be probed by third parties', async () => {
    const a = await t.user('hw_ba'); const b = await t.user('hw_bb'); const spy = await t.user('hw_spy');
    await t.as(a, (q) => q('insert into blocks(blocker_id, blocked_id) values (auth.uid(), $1)', [b]));
    expect((await t.as(a, (q) => q('select is_blocked_between($1,$2) v', [a, b])))[0].v).toBe(true);
    expect((await t.as(spy, (q) => q('select is_blocked_between($1,$2) v', [a, b])))[0].v).toBe(false);
    expect((await t.as(null, (q) => q('select is_blocked_between($1,$2) v', [a, b])))[0].v).toBe(false);
  });
});

describe('PR-10 reports about catalog posts reach a real moderation workflow', () => {
  it('a hold hides the post for everyone, is audited, can be released, and is moderator-only', async () => {
    const rep = await t.user('hw_rep2'); const mod = await t.user('hw_mod3', { role: 'moderator' }); const plain = await t.user('hw_plain2');
    await t.as(rep, (q) => q(`insert into reports(reporter_id, target_type, target_id, reason) values (auth.uid(),'post','capernaum','copyright')`));
    const queue = await t.as(mod, (q) => q(`select report_id from mod_queue('open') where target_type='post'`));
    expect(queue).toHaveLength(1);
    await expect(t.as(plain, (q) => q(`select mod_hold_post('capernaum','no authority')`))).rejects.toThrow(/forbidden/);
    await t.as(mod, (q) => q(`select mod_resolve_report($1,'hide','copyright complaint under review')`, [queue[0].report_id]));
    expect((await t.as(null, (q) => q('select post_id from catalog_held()'))).map((r) => r.post_id)).toEqual(['capernaum']);
    expect((await t.as(mod, (q) => q('select post_id from mod_held_posts()'))).map((r) => r.post_id)).toEqual(['capernaum']);
    expect((await t.q(`select count(*)::int c from mod_actions where action in ('hold_post','report_hide') and target_id='capernaum'`))[0].c).toBe(2);
    await expect(t.as(mod, (q) => q(`select mod_hold_post('Bad Id!','reason here')`))).rejects.toThrow(/bad_target|check/);
    await t.as(mod, (q) => q(`select mod_release_post('capernaum','owner confirmed rights')`));
    expect(await t.as(null, (q) => q('select post_id from catalog_held()'))).toEqual([]);
  });
  it('hide/remove on a user report is refused instead of silently succeeding', async () => {
    const rep = await t.user('hw_rep3'); const mod = await t.user('hw_mod4', { role: 'moderator' }); const target = await t.user('hw_target');
    await t.as(rep, (q) => q(`insert into reports(reporter_id, target_type, target_id, reason) values (auth.uid(),'user',$1,'other')`, [target]));
    const [{ report_id }] = await t.as(mod, (q) => q(`select report_id from mod_queue('open') where target_type='user'`));
    await expect(t.as(mod, (q) => q(`select mod_resolve_report($1,'hide','reason given')`, [report_id]))).rejects.toThrow(/bad_target/);
  });
});

describe('anonymous-only signup hook (0012)', () => {
  it('allows an anonymous user and rejects everyone else', async () => {
    const allow = await t.q(`select public.before_user_created_anonymous_only('{"user": {"is_anonymous": true}}'::jsonb) as r`);
    expect(allow[0].r).toEqual({});
    const email = await t.q(`select public.before_user_created_anonymous_only('{"user": {"is_anonymous": false, "email": "nobody@example.test"}}'::jsonb) as r`);
    expect(email[0].r).toMatchObject({ error: { http_code: 403 } });
    const missing = await t.q(`select public.before_user_created_anonymous_only('{"user": {}}'::jsonb) as r`);
    expect(missing[0].r).toMatchObject({ error: { http_code: 403 } });
  });
  it('is not callable by anon or authenticated clients, only supabase_auth_admin', async () => {
    await expect(t.as(null, (q) => q(`select public.before_user_created_anonymous_only('{"user":{"is_anonymous":true}}'::jsonb)`))).rejects.toThrow(/permission denied/);
    const u = await t.user('hook_probe');
    await expect(t.as(u, (q) => q(`select public.before_user_created_anonymous_only('{"user":{"is_anonymous":true}}'::jsonb)`))).rejects.toThrow(/permission denied/);
  });
});

describe('SEC-08 restrictions survive account deletion and re-registration', () => {
  it('re-creating an account with the same email inherits an active ban', async () => {
    const admin = await t.user('hw_a2', { role: 'admin' }); const u = await t.user('hw_evader');
    await t.as(admin, (q) => q(`select mod_restrict_user($1,'banned',null,'serious repeated abuse of the wall')`, [u]));
    await t.as(u, (q) => q('select delete_my_account()'));
    expect(await t.q('select 1 from profiles where id=$1', [u])).toEqual([]);
    const again = await t.user('hw_evader'); // same email hw_evader@example.test
    const r = await t.q(`select kind from user_restrictions where user_id=$1`, [again]);
    expect(r.map((x) => x.kind)).toEqual(['banned']);
    await expect(t.as(again, (q) => q(...ins('Trying again after deletion please'))).catch((e) => { throw e; })).rejects.toThrow(/restricted/);
  });
  it('stores only a hash of the email', async () => {
    const rows = await t.q('select email_hash from restriction_tombstones');
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) expect(r.email_hash).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('SEC-10 rate-event table growth', () => {
  it('clients cannot call check_rate', async () => {
    await t.q(`select check_rate('prune_probe', 100000, interval '1 minute')`).then(() => { throw new Error('should have raised'); }, (e) => { expect(String(e.message)).toMatch(/not_authenticated/); });
  });

  it('old rows are pruned opportunistically (deterministic: a fixed seed makes check_rate\'s 2% chance land on a known call)', async () => {
    await t.q(`insert into rate_events(user_id, action, at) select gen_random_uuid(), 'old', now() - interval '5 days' from generate_series(1,50)`);
    const u = await t.user('hw_rate');
    // setseed() fixes the session's random() sequence from this point on, regardless of any random() calls
    // earlier in the suite: with seed 0.5, call #120 (index 119) is the first to land under 0.02 (verified
    // directly against this PGlite build), so 130 calls guarantees the prune fires every run, not ~95% of them.
    await t.q(`select setseed(0.5)`);
    for (let i = 0; i < 130; i++) {
      await t.as(u, (q) => q(`insert into post_likes(user_id, post_id) values (auth.uid(), $1) on conflict do nothing`, ['p' + i]));
    }
    const left = (await t.q(`select count(*)::int c from rate_events where action='old'`))[0].c;
    expect(left).toBe(0);
  });
});

describe('table authorization review (all RLS tables, anonymous and signed-in)', () => {
  it('anonymous users can read no private table; signed-in users cannot write protected tables', async () => {
    const u = await t.user('hw_auth');
    for (const tbl of ['user_roles', 'user_restrictions', 'mod_actions', 'rate_events', 'restriction_tombstones', 'catalog_holds', 'reports', 'notifications', 'blocks', 'follows', 'post_likes', 'prayer_prayers', 'comment_likes', 'profiles']) {
      await expect(t.as(null, (q) => q(`select * from ${tbl}`))).rejects.toThrow(/permission denied/);
    }
    for (const tbl of ['user_restrictions', 'mod_actions', 'rate_events', 'restriction_tombstones', 'catalog_holds']) {
      await expect(t.as(u, (q) => q(`select * from ${tbl}`))).rejects.toThrow(/permission denied/);
    }
    expect(await t.as(u, (q) => q('select * from user_roles'))).toEqual([]); // sees only its own (none)
    await expect(t.as(u, (q) => q(`insert into user_roles(user_id, role) values (auth.uid(), 'admin')`))).rejects.toThrow(/permission denied/);
    await expect(t.as(u, (q) => q(`update profiles set id = id where id <> auth.uid()`))).rejects.toThrow(/permission denied/); // identity columns are not writable
  });
});
