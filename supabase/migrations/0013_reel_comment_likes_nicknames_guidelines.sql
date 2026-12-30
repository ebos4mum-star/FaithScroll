-- Bible Reels engagement, Round 2 (owner decisions, 2026-12-27): optional public nicknames, server-enforced
-- guidelines acceptance before a first public comment, and comment likes — all on the existing anonymous-auth
-- architecture (0010-0012). Nothing here touches Auth settings; see docs/21 for that separate, owner-only step.
--
-- Also fixes two privacy gaps found while building this, both already live on the real project before this
-- migration:
--   1. public.post_comments_page() returned the real p.handle/p.display_name of every commenter to ANY caller
--      (anon included) -- post_comments() was corrected for this in 0011, but post_comments_page() (the one
--      the app's comment sheet actually calls for paging) was missed. Fixed here, and extended with nicknames.
--   2. public.profiles had `select` granted to anon/authenticated with no row restriction beyond
--      `deleted_at is null`, so any direct REST call could read every member's real handle/display_name/bio,
--      bypassing the "everyone is publicly Anonymous" design entirely. Every place the app needs to show
--      someone else's identity already goes through a SECURITY DEFINER function owned by a role that bypasses
--      RLS (verified: post_comments, post_comments_page, request_responses are owned by `postgres`, which has
--      `rolbypassrls`), so tightening this to self-only breaks nothing in the app and closes the leak.

-- ---------- 1. optional public nickname + server-recorded guidelines acceptance ----------
alter table public.profiles add column nickname text check (nickname is null or char_length(nickname) between 1 and 24);
alter table public.profiles add column guidelines_accepted_at timestamptz;

-- Nicknames are public text, same scrutiny as display_name/bio: reserved/official-looking names and spam score.
create or replace function public.guard_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if NEW.handle ~ '^((faithscroll|admin|administrator|moderator)[0-9_]*|mod|support|staff|official|system|root|help|security)$' then
    raise exception 'reserved_handle' using errcode = 'P0001'; end if;
  if NEW.nickname is not null and lower(NEW.nickname) ~ '^((faithscroll|admin|administrator|moderator)[0-9_]*|mod|support|staff|official|system|root|help|security)$' then
    raise exception 'reserved_handle' using errcode = 'P0001'; end if;
  if public.content_risk(NEW.display_name || ' ' || NEW.bio || ' ' || coalesce(NEW.nickname, '')) >= 2 then raise exception 'rejected_spam' using errcode = 'P0001'; end if;
  return NEW;
end $$;
drop trigger t_profile_guard on public.profiles;
create trigger t_profile_guard before insert or update of handle, display_name, bio, nickname on public.profiles for each row execute function public.guard_profile();

grant update (nickname) on public.profiles to authenticated;

-- Records that THIS account has agreed to the community guidelines (server-side truth; the app's own local
-- "have I seen this" flag is only a UI convenience and is never trusted for enforcement -- see below).
create function public.accept_guidelines() returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_authenticated' using errcode = 'P0001'; end if;
  update profiles set guidelines_accepted_at = now() where id = uid;
  if not found then raise exception 'profile_required' using errcode = 'P0001'; end if;
end $$;
revoke execute on function public.accept_guidelines() from public, anon;
grant execute on function public.accept_guidelines() to authenticated;

-- Required before a first public COMMENT or REPLY specifically (owner decision #6) -- not before a like
-- (decision #5 keeps liking registration/guideline-free), and not changing the separate Prayer Wall triggers.
create function public.guard_comment_guidelines() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select guidelines_accepted_at from profiles where id = NEW.author_id) is null then
    raise exception 'guidelines_required' using errcode = 'P0001'; end if;
  return NEW;
end $$;
create trigger t_comments_guidelines before insert on public.comments for each row execute function public.guard_comment_guidelines();

-- ---------- 2. close the profiles over-read, self-select only ----------
drop policy profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated using (id = auth.uid());
revoke select on public.profiles from anon;

-- ---------- 3. comment likes ----------
create table public.comment_likes (
  user_id uuid not null references auth.users(id) on delete cascade,
  comment_id uuid not null references public.comments(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, comment_id)
);
create index on public.comment_likes (comment_id);
alter table public.comment_likes enable row level security;
create policy comment_likes_own on public.comment_likes for select to authenticated using (user_id = auth.uid());
create policy comment_likes_ins on public.comment_likes for insert to authenticated with check (user_id = auth.uid());
create policy comment_likes_del on public.comment_likes for delete to authenticated using (user_id = auth.uid());
grant select, insert, delete on public.comment_likes to authenticated;
create trigger t_comment_like_rate before insert on public.comment_likes for each row execute function public.rate_only('comment_like', '200', '1 hour');

-- ---------- 4. post_comments / post_comments_page: nickname-or-Anonymous + genuine like/reply counts ----------
-- author_id/author_handle stay null to everyone but the author (is_mine); author_display now reflects the
-- author's own choice (a nickname they set, or 'Anonymous' if they never set one) instead of being hardcoded.
-- Both return a wider column set than before, so the old signatures must be dropped first (Postgres refuses
-- to change a function's return type with CREATE OR REPLACE).
drop function public.post_comments(text);
drop function public.post_comments_page(text, int, timestamptz);
create function public.post_comments(p_post text) returns table (
  id uuid, parent_id uuid, author_id uuid, author_handle text, author_display text, body text, created_at timestamptz,
  is_mine boolean, like_count bigint, liked_by_me boolean, reply_count bigint
)
language sql stable security definer set search_path = public as $$
  select c.id, c.parent_id, null::uuid, null::text, coalesce(p.nickname, 'Anonymous'), c.body, c.created_at,
         c.author_id = auth.uid(),
         (select count(*) from comment_likes l where l.comment_id = c.id),
         exists (select 1 from comment_likes l where l.comment_id = c.id and l.user_id = auth.uid()),
         (select count(*) from comments r where r.parent_id = c.id and r.moderation_status = 'visible' and r.deleted_at is null)
  from comments c join profiles p on p.id = c.author_id
  where c.post_id = p_post and c.moderation_status = 'visible' and c.deleted_at is null
    and not public.is_blocked_between(auth.uid(), c.author_id)
  order by c.created_at $$;
grant execute on function public.post_comments(text) to anon, authenticated;

create function public.post_comments_page(p_post text, p_limit int default 20, p_after timestamptz default null)
returns table (
  id uuid, parent_id uuid, author_id uuid, author_handle text, author_display text, body text, created_at timestamptz,
  is_mine boolean, is_root boolean, like_count bigint, liked_by_me boolean, reply_count bigint
)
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
  select r.id, r.parent_id, null::uuid, null::text, coalesce(p.nickname, 'Anonymous'), r.body, r.created_at, r.author_id = auth.uid(), true,
         (select count(*) from comment_likes l where l.comment_id = r.id),
         exists (select 1 from comment_likes l where l.comment_id = r.id and l.user_id = auth.uid()),
         (select count(*) from vis x where x.parent_id = r.id)
    from roots r join profiles p on p.id = r.author_id
  union all
  select v.id, v.parent_id, null::uuid, null::text, coalesce(p.nickname, 'Anonymous'), v.body, v.created_at, v.author_id = auth.uid(), false,
         (select count(*) from comment_likes l where l.comment_id = v.id),
         exists (select 1 from comment_likes l where l.comment_id = v.id and l.user_id = auth.uid()),
         0::bigint
    from vis v join profiles p on p.id = v.author_id
    where v.parent_id in (select id from roots) and v.id not in (select id from roots)
  order by 7 $$;
grant execute on function public.post_comments_page(text, int, timestamptz) to anon, authenticated;

-- ---------- 5. account deletion also removes comment likes ----------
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
  delete from comment_likes where user_id = uid;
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
