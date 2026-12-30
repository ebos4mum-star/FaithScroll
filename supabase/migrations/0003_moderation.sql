-- Administrative moderation. Every function re-checks the caller's role; every action is audited.

create function public.assert_moderator() returns void language plpgsql stable as $$
begin
  if not public.is_moderator(auth.uid()) then raise exception 'forbidden' using errcode = 'P0001'; end if;
end $$;

create function public.mod_queue(p_status text default 'open')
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
           when 'prayer_request' then (select q.author_id from prayer_requests q where q.id::text = r.target_id)
           when 'prayer_response' then (select s.author_id from prayer_responses s where s.id::text = r.target_id)
           when 'user' then r.target_id::uuid end,
         case r.target_type
           when 'comment' then (select c.moderation_status from comments c where c.id::text = r.target_id)
           when 'prayer_request' then (select q.moderation_status from prayer_requests q where q.id::text = r.target_id)
           when 'prayer_response' then (select s.moderation_status from prayer_responses s where s.id::text = r.target_id) end
  from reports r where r.status = p_status order by 7 desc, r.created_at;
end $$;

create function public.mod_pending()
returns table (target_type text, target_id uuid, body text, author_id uuid, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.assert_moderator();
  return query
    select 'comment', c.id, c.body, c.author_id, c.created_at from comments c where c.moderation_status = 'pending_review' and c.deleted_at is null
    union all select 'prayer_request', q.id, q.body, q.author_id, q.created_at from prayer_requests q where q.moderation_status = 'pending_review' and q.deleted_at is null
    union all select 'prayer_response', s.id, s.body, s.author_id, s.created_at from prayer_responses s where s.moderation_status = 'pending_review' and s.deleted_at is null
    order by 5;
end $$;

create function public.mod_set_status(p_type text, p_id uuid, p_status text, p_reason text default '') returns void
language plpgsql security definer set search_path = public as $$
declare author uuid;
begin
  perform public.assert_moderator();
  if p_status not in ('visible','hidden','removed') then raise exception 'bad_status' using errcode = 'P0001'; end if;
  perform set_config('app.mod_override', '1', true);
  if p_type = 'comment' then update comments set moderation_status = p_status where id = p_id returning author_id into author;
  elsif p_type = 'prayer_request' then update prayer_requests set moderation_status = p_status where id = p_id returning author_id into author;
  elsif p_type = 'prayer_response' then update prayer_responses set moderation_status = p_status where id = p_id returning author_id into author;
  else perform set_config('app.mod_override', '', true); raise exception 'bad_target' using errcode = 'P0001'; end if;
  perform set_config('app.mod_override', '', true);
  if author is null then raise exception 'not_found' using errcode = 'P0001'; end if;
  insert into mod_actions(moderator_id, action, target_type, target_id, reason) values (auth.uid(), 'set_' || p_status, p_type, p_id::text, p_reason);
  if p_status <> 'visible' then perform public.notify(author, 'moderation', null, p_type, p_id::text, jsonb_build_object('status', p_status)); end if;
end $$;

create function public.mod_restrict_user(p_user uuid, p_kind text, p_until timestamptz, p_reason text default '') returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.assert_moderator();
  if p_kind not in ('muted','banned') then raise exception 'bad_kind' using errcode = 'P0001'; end if;
  if public.is_moderator(p_user) then raise exception 'forbidden' using errcode = 'P0001'; end if;
  insert into user_restrictions(user_id, kind, reason, until, created_by) values (p_user, p_kind, p_reason, p_until, auth.uid());
  insert into mod_actions(moderator_id, action, target_type, target_id, reason) values (auth.uid(), p_kind, 'user', p_user::text, p_reason);
end $$;

create function public.mod_lift_restrictions(p_user uuid, p_reason text default '') returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.assert_moderator();
  delete from user_restrictions where user_id = p_user;
  insert into mod_actions(moderator_id, action, target_type, target_id, reason) values (auth.uid(), 'lift_restrictions', 'user', p_user::text, p_reason);
end $$;

-- action: dismiss | hide | remove | mute_user | ban_user
create function public.mod_resolve_report(p_report uuid, p_action text, p_reason text default '') returns void
language plpgsql security definer set search_path = public as $$
declare r reports; author uuid;
begin
  perform public.assert_moderator();
  select * into r from reports where id = p_report;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  if p_action = 'dismiss' then
    update reports set status = 'dismissed', resolved_by = auth.uid(), resolved_at = now() where target_type = r.target_type and target_id = r.target_id and status = 'open';
  else
    if p_action in ('hide','remove') and r.target_type in ('comment','prayer_request','prayer_response') then
      perform public.mod_set_status(r.target_type, r.target_id::uuid, case p_action when 'hide' then 'hidden' else 'removed' end, p_reason);
    elsif p_action in ('mute_user','ban_user') then
      author := case r.target_type
        when 'user' then r.target_id::uuid
        when 'comment' then (select author_id from comments where id::text = r.target_id)
        when 'prayer_request' then (select author_id from prayer_requests where id::text = r.target_id)
        when 'prayer_response' then (select author_id from prayer_responses where id::text = r.target_id) end;
      if author is null then raise exception 'not_found' using errcode = 'P0001'; end if;
      perform public.mod_restrict_user(author, case p_action when 'mute_user' then 'muted' else 'banned' end,
        case p_action when 'mute_user' then now() + interval '7 days' else null end, p_reason);
    elsif p_action not in ('hide','remove') then raise exception 'bad_action' using errcode = 'P0001';
    end if; -- catalog posts: recorded here; unpublish the item in the catalog dashboard
    update reports set status = 'actioned', resolved_by = auth.uid(), resolved_at = now() where target_type = r.target_type and target_id = r.target_id and status = 'open';
  end if;
  insert into mod_actions(moderator_id, action, target_type, target_id, reason) values (auth.uid(), 'report_' || p_action, r.target_type, r.target_id, p_reason);
end $$;

-- Accountability for anonymous prayer requests: moderators can see who wrote one, and that access is logged.
create function public.mod_reveal_author(p_request uuid, p_reason text) returns uuid
language plpgsql security definer set search_path = public as $$
declare author uuid;
begin
  perform public.assert_moderator();
  if coalesce(trim(p_reason), '') = '' then raise exception 'reason_required' using errcode = 'P0001'; end if;
  select author_id into author from prayer_requests where id = p_request;
  if author is null then raise exception 'not_found' using errcode = 'P0001'; end if;
  insert into mod_actions(moderator_id, action, target_type, target_id, reason) values (auth.uid(), 'reveal_author', 'prayer_request', p_request::text, p_reason);
  return author;
end $$;

revoke execute on function public.mod_queue(text), public.mod_pending(), public.mod_set_status(text, uuid, text, text),
  public.mod_restrict_user(uuid, text, timestamptz, text), public.mod_lift_restrictions(uuid, text),
  public.mod_resolve_report(uuid, text, text), public.mod_reveal_author(uuid, text) from public, anon;
grant execute on function public.mod_queue(text), public.mod_pending(), public.mod_set_status(text, uuid, text, text),
  public.mod_restrict_user(uuid, text, timestamptz, text), public.mod_lift_restrictions(uuid, text),
  public.mod_resolve_report(uuid, text, text), public.mod_reveal_author(uuid, text) to authenticated;
