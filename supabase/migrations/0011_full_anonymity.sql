-- Everyone is publicly Anonymous now -- not merely by default, and not merely in the interface (docs/21).
--
-- Before this migration, the `anonymous` flag on a prayer request let its author choose to show their
-- display name instead, and comments/responses always showed the real display name. Now that there is no
-- public profile to show (no chosen display name, no handle a stranger ever sees), every surface that used
-- to expose p.display_name / p.handle to someone other than the author now returns 'Anonymous' / null
-- instead, regardless of any client-supplied value -- this is enforced here, in the database, not just by
-- removing the compose-time toggle from the app. `is_mine` (and the author's own base-table row) still let
-- the author manage their own content; a moderator's audited `revealAuthor`/`mod_resolve_report` path is
-- untouched and still resolves the real author server-side for accountability.

create or replace view public.prayer_wall as
select r.id, r.category, r.body, r.status, r.testimony, r.anonymous, r.created_at, r.updated_at, r.answered_at,
       null::uuid as author_id, null::text as author_handle, 'Anonymous'::text as author_display,
       (r.author_id = auth.uid()) as is_mine,
       (select count(*) from prayer_prayers x where x.request_id = r.id) as prayed_count,
       exists (select 1 from prayer_prayers x where x.request_id = r.id and x.user_id = auth.uid()) as prayed_by_me,
       (select count(*) from prayer_responses s where s.request_id = r.id and s.moderation_status = 'visible' and s.deleted_at is null) as response_count
from prayer_requests r
where r.moderation_status = 'visible' and r.deleted_at is null and not public.is_blocked_between(auth.uid(), r.author_id);

create or replace function public.post_comments(p_post text) returns table (id uuid, parent_id uuid, author_id uuid, author_handle text, author_display text, body text, created_at timestamptz, is_mine boolean)
language sql stable security definer set search_path = public as $$
  select c.id, c.parent_id, null::uuid, null::text, 'Anonymous'::text, c.body, c.created_at, c.author_id = auth.uid()
  from comments c
  where c.post_id = p_post and c.moderation_status = 'visible' and c.deleted_at is null
    and not public.is_blocked_between(auth.uid(), c.author_id)
  order by c.created_at $$;

create or replace function public.request_responses(p_request uuid) returns table (id uuid, kind text, body text, scripture_ref text, author_handle text, author_display text, created_at timestamptz, is_mine boolean)
language sql stable security definer set search_path = public as $$
  select s.id, s.kind, s.body, s.scripture_ref, null::text, 'Anonymous'::text, s.created_at, s.author_id = auth.uid()
  from prayer_responses s
  join prayer_requests r on r.id = s.request_id
  where s.request_id = p_request and s.moderation_status = 'visible' and s.deleted_at is null
    and r.moderation_status = 'visible' and r.deleted_at is null
    and not public.is_blocked_between(auth.uid(), s.author_id)
  order by s.created_at $$;

-- Blocking a comment's author without ever revealing who they are, mirroring block_request_author (0004).
create function public.block_comment_author(p_comment uuid) returns void
language plpgsql security definer set search_path = public as $$
declare author uuid; uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_authenticated' using errcode = 'P0001'; end if;
  select author_id into author from comments where id = p_comment and moderation_status = 'visible' and deleted_at is null;
  if author is null then raise exception 'not_found' using errcode = 'P0001'; end if;
  if author = uid then raise exception 'forbidden' using errcode = 'P0001'; end if;
  perform public.check_rate('block', 60, interval '1 day');
  insert into blocks(blocker_id, blocked_id) values (uid, author) on conflict do nothing;
end $$;
revoke execute on function public.block_comment_author(uuid) from public, anon;
grant execute on function public.block_comment_author(uuid) to authenticated;
