-- Audit remediation (SEC-01 … SEC-14). Applies on top of 0001–0006; nothing is deployed yet.

-- ---------------------------------------------------------------------------------------------
-- SEC-01: moderators no longer read base tables directly. They use the audited definer RPCs only,
-- so an anonymous request's author can only be learned through mod_reveal_author (admin, reasoned, logged).
-- ---------------------------------------------------------------------------------------------
drop policy req_own on public.prayer_requests;
create policy req_own on public.prayer_requests for select to authenticated using (author_id = auth.uid());
drop policy comments_read on public.comments;
create policy comments_read on public.comments for select to anon, authenticated using (
  (moderation_status = 'visible' and deleted_at is null and not public.is_blocked_between(auth.uid(), author_id))
  or author_id = auth.uid());
drop policy resp_read on public.prayer_responses;
create policy resp_read on public.prayer_responses for select to anon, authenticated using (
  (moderation_status = 'visible' and deleted_at is null and not public.is_blocked_between(auth.uid(), author_id)
     and exists (select 1 from prayer_requests r where r.id = request_id and r.moderation_status = 'visible' and r.deleted_at is null))
  or author_id = auth.uid());

-- ---------------------------------------------------------------------------------------------
-- SEC-04 / SEC-10: helper functions are internal. Only an explicit list is callable by clients.
-- is_blocked_between stays executable (row-level policies evaluate it as the caller) but now answers
-- only about the caller's own relationships, so it cannot be used to probe other people's blocks.
-- ---------------------------------------------------------------------------------------------
create or replace function public.is_blocked_between(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select a is not null and b is not null and auth.uid() is not null and auth.uid() in (a, b)
        and exists (select 1 from blocks where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a)) $$;

-- Triggers that call the internal helpers run with the owner's rights (auth.uid() still identifies the caller).
alter function public.rate_only() security definer set search_path = public;
alter function public.guard_content() security definer set search_path = public;
alter function public.guard_update() security definer set search_path = public;

create or replace function public.check_rate(p_action text, p_max int, p_window interval) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); n int;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = 'P0001'; end if;
  if random() < 0.02 then delete from rate_events where at < now() - interval '2 days'; end if; -- bounded growth (no cron needed)
  select count(*) into n from rate_events where user_id = uid and action = p_action and at > now() - p_window;
  if n >= p_max then raise exception 'rate_limited:%', p_action using errcode = 'P0001'; end if;
  insert into rate_events(user_id, action) values (uid, p_action);
end $$;

-- ---------------------------------------------------------------------------------------------
-- SEC-02 / SEC-14: every public text field is scored. Edits of published text are re-scored, and
-- very new accounts get the same extra scrutiny on edits as on first posts.
-- ---------------------------------------------------------------------------------------------
create or replace function public.guard_content() returns trigger language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); risk int; young boolean; j jsonb := to_jsonb(NEW);
begin
  perform public.assert_can_post(uid);
  if NEW.author_id is distinct from uid then raise exception 'forbidden' using errcode = 'P0001'; end if;
  risk := greatest(public.content_risk(NEW.body), public.content_risk(coalesce(j->>'testimony', '')));
  if risk >= 5 then raise exception 'rejected_spam' using errcode = 'P0001'; end if;
  young := exists (select 1 from profiles where id = uid and created_at > now() - interval '1 hour');
  NEW.moderation_status := case when risk >= 2 or (young and risk >= 1) then 'pending_review' else 'visible' end;
  perform public.check_rate(TG_ARGV[0], TG_ARGV[1]::int, TG_ARGV[2]::interval);
  perform public.check_rate(TG_ARGV[0] || '_day', TG_ARGV[3]::int, interval '1 day');
  return NEW;
end $$;

create or replace function public.guard_update() returns trigger language plpgsql security definer set search_path = public as $$
declare override boolean := coalesce(current_setting('app.mod_override', true), '') = '1';
        risk int := 0; young boolean; jn jsonb := to_jsonb(NEW); jo jsonb := to_jsonb(OLD); changed boolean := false;
begin
  if override then return NEW; end if;
  if NEW.author_id is distinct from OLD.author_id or NEW.created_at is distinct from OLD.created_at
     or NEW.moderation_status is distinct from OLD.moderation_status then
    raise exception 'forbidden' using errcode = 'P0001'; end if;
  if OLD.moderation_status in ('hidden','removed') then raise exception 'forbidden' using errcode = 'P0001'; end if;
  perform public.assert_can_post(auth.uid());
  if NEW.body is distinct from OLD.body then
    changed := true; risk := greatest(risk, public.content_risk(NEW.body));
  end if;
  if (jn->>'testimony') is distinct from (jo->>'testimony') then
    changed := true; risk := greatest(risk, public.content_risk(coalesce(jn->>'testimony', '')));
  end if;
  if changed then
    if risk >= 5 then raise exception 'rejected_spam' using errcode = 'P0001'; end if;
    young := exists (select 1 from profiles where id = auth.uid() and created_at > now() - interval '1 hour');
    if risk >= 2 or (young and risk >= 1) then NEW.moderation_status := 'pending_review'; end if;
    perform public.check_rate('edit', 30, interval '1 hour');
  end if;
  return NEW;
end $$;

-- A testimony may only exist on an answered request and is limited in length.
alter table public.prayer_requests add constraint testimony_len check (testimony is null or char_length(testimony) <= 1000);

-- Profile text (display name, bio) is public: score it and keep official-looking handles reserved.
create function public.guard_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if NEW.handle ~ '^((faithscroll|admin|administrator|moderator)[0-9_]*|mod|support|staff|official|system|root|help|security)$' then
    raise exception 'reserved_handle' using errcode = 'P0001'; end if;
  if public.content_risk(NEW.display_name || ' ' || NEW.bio) >= 2 then raise exception 'rejected_spam' using errcode = 'P0001'; end if;
  return NEW;
end $$;
create trigger t_profile_guard before insert or update of handle, display_name, bio on public.profiles for each row execute function public.guard_profile();

-- ---------------------------------------------------------------------------------------------
-- SEC-03: moderators cannot reverse administrator sanctions. Admins lift anything; a moderator can lift
-- only a mute that the same moderator imposed.
-- ---------------------------------------------------------------------------------------------
create or replace function public.mod_lift_restrictions(p_user uuid, p_reason text default '') returns void
language plpgsql security definer set search_path = public as $$
declare n int; total int;
begin
  perform public.assert_moderator();
  select count(*) into total from user_restrictions where user_id = p_user;
  if public.is_admin(auth.uid()) then
    delete from user_restrictions where user_id = p_user;
  else
    delete from user_restrictions where user_id = p_user and kind = 'muted' and created_by = auth.uid();
    get diagnostics n = row_count;
    if total > 0 and n = 0 then raise exception 'forbidden' using errcode = 'P0001'; end if;
  end if;
  insert into mod_actions(moderator_id, action, target_type, target_id, reason) values (auth.uid(), 'lift_restrictions', 'user', p_user::text, p_reason);
end $$;

-- ---------------------------------------------------------------------------------------------
-- SEC-08: a person who deletes their account while restricted stays restricted if they sign up again
-- with the same email. Only a SHA-256 of the lower-cased email is kept, for one year, and this must be
-- disclosed in the privacy policy (owner/legal decision recorded in docs/15).
-- ---------------------------------------------------------------------------------------------
create table public.restriction_tombstones (
  email_hash text not null,
  kind text not null check (kind in ('muted','banned')),
  until timestamptz,
  reason text not null default '',
  created_at timestamptz not null default now()
);
create index on public.restriction_tombstones (email_hash);
alter table public.restriction_tombstones enable row level security;
revoke all on public.restriction_tombstones from anon, authenticated;

create function public.apply_tombstones() returns trigger language plpgsql security definer set search_path = public as $$
declare h text;
begin
  select encode(sha256(convert_to(lower(email), 'UTF8')), 'hex') into h from auth.users where id = NEW.id;
  if h is null then return NEW; end if;
  delete from restriction_tombstones where created_at < now() - interval '1 year';
  insert into user_restrictions(user_id, kind, reason, until, created_by)
    select NEW.id, kind, 'restriction carried over from a deleted account', until, null
    from restriction_tombstones where email_hash = h and (until is null or until > now());
  return NEW;
end $$;
create trigger t_profile_tombstones after insert on public.profiles for each row execute function public.apply_tombstones();

create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); h text;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = 'P0001'; end if;
  select encode(sha256(convert_to(lower(email), 'UTF8')), 'hex') into h from auth.users where id = uid;
  if h is not null then
    insert into restriction_tombstones(email_hash, kind, until, reason)
      select h, kind, until, reason from user_restrictions where user_id = uid and (until is null or until > now());
  end if;
  delete from comments where author_id = uid;
  delete from prayer_responses where author_id = uid;
  delete from prayer_requests where author_id = uid;
  delete from notifications where user_id = uid or actor_id = uid;
  delete from follows where follower_id = uid or (target_type = 'user' and target_key = uid::text);
  delete from post_likes where user_id = uid;
  delete from prayer_prayers where user_id = uid;
  delete from blocks where blocker_id = uid or blocked_id = uid;
  delete from rate_events where user_id = uid;
  update reports set reporter_id = null where reporter_id = uid;
  delete from profiles where id = uid;
  delete from auth.users where id = uid; -- cascades remaining rows; requires the function owner to own auth access (Supabase: postgres)
end $$;

-- ---------------------------------------------------------------------------------------------
-- PR-10: reports about catalog posts enter a real workflow. A moderator can HOLD a post; every app then
-- hides it (catalog_held() is fetched with the engagement counts) until a moderator releases it. All holds
-- and releases are audited with a reason. The owner makes the permanent decision (unpublish) in the dashboard.
-- ---------------------------------------------------------------------------------------------
create table public.catalog_holds (
  post_id text primary key check (post_id ~ '^[a-z0-9][a-z0-9-]{0,79}$'),
  reason text not null,
  held_by uuid not null,
  held_at timestamptz not null default now()
);
alter table public.catalog_holds enable row level security;
revoke all on public.catalog_holds from anon, authenticated;

create function public.catalog_held() returns table (post_id text)
language sql stable security definer set search_path = public as $$ select post_id from catalog_holds $$;

create function public.mod_hold_post(p_post text, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.assert_moderator();
  if p_post !~ '^[a-z0-9][a-z0-9-]{0,79}$' then raise exception 'bad_target' using errcode = 'P0001'; end if;
  insert into mod_actions(moderator_id, action, target_type, target_id, reason) values (auth.uid(), 'hold_post', 'post', p_post, p_reason);
  insert into catalog_holds(post_id, reason, held_by) values (p_post, p_reason, auth.uid())
    on conflict (post_id) do update set reason = excluded.reason, held_by = excluded.held_by, held_at = now();
end $$;

create function public.mod_release_post(p_post text, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.assert_moderator();
  insert into mod_actions(moderator_id, action, target_type, target_id, reason) values (auth.uid(), 'release_post', 'post', p_post, p_reason);
  delete from catalog_holds where post_id = p_post;
end $$;

create function public.mod_held_posts() returns table (post_id text, reason text, held_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.assert_moderator();
  return query select h.post_id, h.reason, h.held_at from catalog_holds h order by h.held_at desc;
end $$;

create or replace function public.mod_resolve_report(p_report uuid, p_action text, p_reason text default '') returns void
language plpgsql security definer set search_path = public as $$
declare r reports; author uuid;
begin
  perform public.assert_moderator();
  select * into r from reports where id = p_report;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  if p_action = 'dismiss' then
    update reports set status = 'dismissed', resolved_by = auth.uid(), resolved_at = now() where target_type = r.target_type and target_id = r.target_id and status = 'open';
  else
    if p_action in ('hide','remove') then
      if r.target_type in ('comment','prayer_request','prayer_response') then
        perform public.mod_set_status(r.target_type, r.target_id::uuid, case p_action when 'hide' then 'hidden' else 'removed' end, p_reason);
      elsif r.target_type = 'post' then
        perform public.mod_hold_post(r.target_id, p_reason);
      else raise exception 'bad_target' using errcode = 'P0001'; end if;
    elsif p_action in ('mute_user','ban_user') then
      author := case r.target_type
        when 'user' then r.target_id::uuid
        when 'comment' then (select author_id from comments where id::text = r.target_id)
        when 'prayer_request' then (select author_id from prayer_requests where id::text = r.target_id)
        when 'prayer_response' then (select author_id from prayer_responses where id::text = r.target_id) end;
      if author is null then raise exception 'not_found' using errcode = 'P0001'; end if;
      perform public.mod_restrict_user(author, case p_action when 'mute_user' then 'muted' else 'banned' end,
        case p_action when 'mute_user' then now() + interval '7 days' else null end, p_reason);
    else raise exception 'bad_action' using errcode = 'P0001';
    end if;
    update reports set status = 'actioned', resolved_by = auth.uid(), resolved_at = now() where target_type = r.target_type and target_id = r.target_id and status = 'open';
  end if;
  insert into mod_actions(moderator_id, action, target_type, target_id, reason) values (auth.uid(), 'report_' || p_action, r.target_type, r.target_id, p_reason);
end $$;

-- ---------------------------------------------------------------------------------------------
-- Privilege review result: functions are private unless listed here.
-- ---------------------------------------------------------------------------------------------
revoke execute on function public.is_moderator(uuid), public.assert_can_post(uuid), public.check_rate(text, int, interval),
  public.content_risk(text), public.assert_moderator(), public.guard_profile(), public.apply_tombstones(),
  public.rate_only(), public.guard_content(), public.guard_update(), public.guard_no_duplicate(), public.comment_rules(),
  public.touch_updated(), public.follow_rules(), public.pray_rules(), public.response_rules(), public.require_reason(),
  public.on_answered(), public.on_follow(), public.on_prayed(), public.on_reply(), public.on_response()
  from public, anon, authenticated;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
revoke execute on function public.mod_hold_post(text, text), public.mod_release_post(text, text), public.mod_held_posts(),
  public.mod_resolve_report(uuid, text, text), public.mod_lift_restrictions(uuid, text) from public, anon;
grant execute on function public.mod_hold_post(text, text), public.mod_release_post(text, text), public.mod_held_posts(),
  public.mod_resolve_report(uuid, text, text), public.mod_lift_restrictions(uuid, text) to authenticated;
grant execute on function public.catalog_held() to anon, authenticated;

-- Anything created later is private by default.
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
