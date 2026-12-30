-- Paged comment threads: a page is up to p_limit top-level comments (oldest first, after the cursor) plus their visible replies.
-- A reply whose parent is hidden/removed/blocked is treated as top-level so no conversation is silently lost.
create function public.post_comments_page(p_post text, p_limit int default 20, p_after timestamptz default null)
returns table (id uuid, parent_id uuid, author_id uuid, author_handle text, author_display text, body text, created_at timestamptz, is_mine boolean, is_root boolean)
language sql stable security definer set search_path = public as $$
  with vis as (
    select c.* from comments c
    where c.post_id = p_post and c.moderation_status = 'visible' and c.deleted_at is null
      and not public.is_blocked_between(auth.uid(), c.author_id)
  ), roots as (
    select v.* from vis v
    where (v.parent_id is null or not exists (select 1 from vis x where x.id = v.parent_id))
      and (p_after is null or v.created_at > p_after)
    order by v.created_at limit least(greatest(p_limit, 1), 50)
  )
  select r.id, r.parent_id, r.author_id, p.handle, p.display_name, r.body, r.created_at, r.author_id = auth.uid(), true
    from roots r join profiles p on p.id = r.author_id
  union all
  select v.id, v.parent_id, v.author_id, p.handle, p.display_name, v.body, v.created_at, v.author_id = auth.uid(), false
    from vis v join profiles p on p.id = v.author_id
    where v.parent_id in (select id from roots) and v.id not in (select id from roots)
  order by 7 $$;
grant execute on function public.post_comments_page(text, int, timestamptz) to anon, authenticated;
