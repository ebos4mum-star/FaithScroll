-- Fixes from the Supabase security + performance advisors run against the real FaithScroll project (docs/21, docs/12).
-- Idempotent: safe to run twice.

-- 1) Pin search_path on helper/trigger functions (advisor: function_search_path_mutable).
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prokind = 'f'
      and p.proname in ('content_risk','assert_moderator','assert_admin','follow_rules','require_reason','guard_no_duplicate','comment_rules','touch_updated')
  loop
    execute format('alter function %s set search_path = public, pg_temp', f.sig);
  end loop;
end $$;

-- 2) is_blocked_between must not be an oracle: only answers for a pair that includes the caller (guests and strangers get "false").
--    All internal uses pass the caller (auth.uid()) as one side, so behaviour for real flows is unchanged.
create or replace function public.is_blocked_between(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select a is not null and b is not null and auth.uid() is not null and auth.uid() in (a, b) and exists (
     select 1 from blocks where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a)) $$;

-- 3) Evaluate auth.uid() once per statement instead of once per row in every RLS policy (advisor: auth_rls_initplan).
do $$
declare p record; q text; w text; stmt text;
begin
  for p in select schemaname, tablename, policyname, qual, with_check from pg_policies where schemaname = 'public' loop
    q := p.qual; w := p.with_check;
    if q is not null and q like '%auth.uid()%' and q not like '%SELECT auth.uid()%' then q := replace(q, 'auth.uid()', '( SELECT auth.uid() AS uid)'); else q := null; end if;
    if w is not null and w like '%auth.uid()%' and w not like '%SELECT auth.uid()%' then w := replace(w, 'auth.uid()', '( SELECT auth.uid() AS uid)'); else w := null; end if;
    if q is not null or w is not null then
      stmt := format('alter policy %I on %I.%I', p.policyname, p.schemaname, p.tablename)
        || case when q is not null then ' using (' || q || ')' else '' end
        || case when w is not null then ' with check (' || w || ')' else '' end;
      execute stmt;
    end if;
  end loop;
end $$;

-- 4) Cover foreign keys used by deletes/cascades (advisor: unindexed_foreign_keys).
create index if not exists comments_author_id_idx on public.comments (author_id);
create index if not exists notifications_actor_id_idx on public.notifications (actor_id);
create index if not exists prayer_prayers_user_id_idx on public.prayer_prayers (user_id);
create index if not exists prayer_responses_author_id_idx on public.prayer_responses (author_id);

-- Accepted by design (documented, verified by scripts/live/verify.ts rather than "fixed"):
--  * public.prayer_wall is a SECURITY DEFINER view on purpose: it exposes only anonymous-safe columns (author hidden for anonymous requests)
--    while the base table stays closed to other users.
--  * catalog_held, follower_count, post_comments, post_comments_page, post_engagement, request_responses are public read RPCs for guests.
--  * authenticated-callable mod_* / my_role / delete_my_account / block_request_author re-check the caller inside the function.
--  * rate_events and restriction_tombstones are append-only service tables with no client policies.
