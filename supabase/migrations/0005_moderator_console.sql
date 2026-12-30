-- Moderator console support: roles, warnings, audit history, restoration, mandatory reasons, restricted access to anonymous authors.

create function public.is_admin(uid uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from user_roles where user_id = uid and role = 'admin') $$;

create function public.assert_admin() returns void language plpgsql stable as $$
begin
  if not public.is_admin(auth.uid()) then raise exception 'forbidden' using errcode = 'P0001'; end if;
end $$;

-- 'admin' | 'moderator' | null. Lets a console decide what to offer; every action is still re-checked server-side.
create function public.my_role() returns text language sql stable security definer set search_path = public as
$$ select case when public.is_admin(auth.uid()) then 'admin' when public.is_moderator(auth.uid()) then 'moderator' end $$;

-- Every moderation action must carry a reason (dismissing a report is the only exception).
create function public.require_reason() returns trigger language plpgsql as $$
begin
  if NEW.action <> 'report_dismiss' and char_length(trim(coalesce(NEW.reason, ''))) < 3 then raise exception 'reason_required' using errcode = 'P0001'; end if;
  return NEW;
end $$;
create trigger t_mod_reason before insert on public.mod_actions for each row execute function public.require_reason();

-- Role separation: moderators may mute (max 30 days) and hide/restore; permanent bans and author reveals are admin-only.
create or replace function public.mod_restrict_user(p_user uuid, p_kind text, p_until timestamptz, p_reason text default '') returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.assert_moderator();
  if p_kind not in ('muted','banned') then raise exception 'bad_kind' using errcode = 'P0001'; end if;
  if public.is_moderator(p_user) then raise exception 'forbidden' using errcode = 'P0001'; end if;
  if p_kind = 'banned' then perform public.assert_admin(); end if;
  if p_kind = 'muted' and (p_until is null or p_until > now() + interval '30 days') then raise exception 'mute_too_long' using errcode = 'P0001'; end if;
  insert into mod_actions(moderator_id, action, target_type, target_id, reason) values (auth.uid(), p_kind, 'user', p_user::text, p_reason);
  insert into user_restrictions(user_id, kind, reason, until, created_by) values (p_user, p_kind, p_reason, p_until, auth.uid());
  perform public.notify(p_user, 'moderation', null, 'user', p_user::text, jsonb_build_object('restriction', p_kind));
end $$;

create or replace function public.mod_reveal_author(p_request uuid, p_reason text) returns uuid
language plpgsql security definer set search_path = public as $$
declare author uuid;
begin
  perform public.assert_admin();
  if char_length(trim(coalesce(p_reason, ''))) < 10 then raise exception 'reason_required' using errcode = 'P0001'; end if;
  select author_id into author from prayer_requests where id = p_request;
  if author is null then raise exception 'not_found' using errcode = 'P0001'; end if;
  insert into mod_actions(moderator_id, action, target_type, target_id, reason) values (auth.uid(), 'reveal_author', 'prayer_request', p_request::text, p_reason);
  return author;
end $$;

-- Anonymous request authors are never listed in queues. A moderator can still act on the request (hide, mute, report resolution
-- resolve the author inside the database); only an admin can ask to see the account, with a written reason that is audited.
create or replace function public.mod_queue(p_status text default 'open')
returns table (report_id uuid, target_type text, target_id text, reason text, details text, created_at timestamptz, report_count bigint, target_body text, target_author uuid, target_state text)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.assert_moderator();
  return query
  select r.id, r.target_type, r.target_id, r.reason, r.details, r.created_at,
         (select count(*) from reports x where x.target_type = r.target_type and x.target_id = r.target_id),
         case r.target_type
           when 'comment' then (select c.body from comments c where c.id::text = r.target_id)
           when 'prayer_request' then (select q.body from prayer_requests q where q.id::text = r.target_id)
           when 'prayer_response' then (select s.body from prayer_responses s where s.id::text = r.target_id) end,
         case r.target_type
           when 'comment' then (select c.author_id from comments c where c.id::text = r.target_id)
           when 'prayer_request' then (select q.author_id from prayer_requests q where q.id::text = r.target_id and not q.anonymous)
           when 'prayer_response' then (select s.author_id from prayer_responses s where s.id::text = r.target_id)
           when 'user' then r.target_id::uuid end,
         case r.target_type
           when 'comment' then (select c.moderation_status from comments c where c.id::text = r.target_id)
           when 'prayer_request' then (select q.moderation_status from prayer_requests q where q.id::text = r.target_id)
           when 'prayer_response' then (select s.moderation_status from prayer_responses s where s.id::text = r.target_id) end
  from reports r where r.status = p_status order by 7 desc, r.created_at;
end $$;

create or replace function public.mod_pending()
returns table (target_type text, target_id uuid, body text, author_id uuid, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.assert_moderator();
  return query
    select 'comment', c.id, c.body, c.author_id, c.created_at from comments c where c.moderation_status = 'pending_review' and c.deleted_at is null
    union all select 'prayer_request', q.id, q.body, case when q.anonymous then null else q.author_id end, q.created_at from prayer_requests q where q.moderation_status = 'pending_review' and q.deleted_at is null
    union all select 'prayer_response', s.id, s.body, s.author_id, s.created_at from prayer_responses s where s.moderation_status = 'pending_review' and s.deleted_at is null
    order by 5;
end $$;

-- Items that were hidden or removed, so they can be restored (mod_set_status ... 'visible').
create function public.mod_hidden(p_limit int default 50)
returns table (target_type text, target_id uuid, body text, state text, author_id uuid, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.assert_moderator();
  return query
    select * from (
      select 'comment'::text, c.id, c.body, c.moderation_status, c.author_id, c.created_at from comments c where c.moderation_status in ('hidden','removed') and c.deleted_at is null
      union all select 'prayer_request', q.id, q.body, q.moderation_status, case when q.anonymous then null else q.author_id end, q.created_at from prayer_requests q where q.moderation_status in ('hidden','removed') and q.deleted_at is null
      union all select 'prayer_response', s.id, s.body, s.moderation_status, s.author_id, s.created_at from prayer_responses s where s.moderation_status in ('hidden','removed') and s.deleted_at is null
    ) x order by 6 desc limit least(greatest(p_limit, 1), 200);
end $$;

-- A formal warning: recorded in the audit log and delivered to the person as an in-app notification (no email, no push).
create function public.mod_warn_user(p_user uuid, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.assert_moderator();
  if public.is_moderator(p_user) then raise exception 'forbidden' using errcode = 'P0001'; end if;
  insert into mod_actions(moderator_id, action, target_type, target_id, reason) values (auth.uid(), 'warn', 'user', p_user::text, p_reason);
  perform public.notify(p_user, 'moderation', null, 'user', p_user::text, jsonb_build_object('warning', true));
end $$;

-- Context for a decision. Contains no private local data (notes, reflections, history never leave devices) and no email address.
create function public.mod_user_summary(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.assert_moderator();
  return jsonb_build_object(
    'handle', (select handle from profiles where id = p_user),
    'joined', (select created_at from profiles where id = p_user),
    'warnings', (select count(*) from mod_actions where action = 'warn' and target_id = p_user::text),
    'restrictions', coalesce((select jsonb_agg(jsonb_build_object('kind', kind, 'until', until, 'reason', reason)) from user_restrictions where user_id = p_user and (until is null or until > now())), '[]'::jsonb),
    'reports_against', (select count(*) from reports r where r.target_type = 'user' and r.target_id = p_user::text));
end $$;

create function public.mod_audit(p_limit int default 50, p_before timestamptz default null)
returns table (id uuid, moderator_handle text, action text, target_type text, target_id text, reason text, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.assert_moderator();
  return query
    select a.id, (select handle from profiles where profiles.id = a.moderator_id), a.action, a.target_type, a.target_id, a.reason, a.created_at
    from mod_actions a where p_before is null or a.created_at < p_before order by a.created_at desc limit least(greatest(p_limit, 1), 200);
end $$;

revoke execute on function public.is_admin(uuid), public.assert_admin(), public.my_role(), public.mod_hidden(int), public.mod_warn_user(uuid, text),
  public.mod_user_summary(uuid), public.mod_audit(int, timestamptz) from public, anon;
grant execute on function public.my_role(), public.mod_hidden(int), public.mod_warn_user(uuid, text), public.mod_user_summary(uuid), public.mod_audit(int, timestamptz) to authenticated;
