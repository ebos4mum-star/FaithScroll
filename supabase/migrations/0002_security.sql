-- Helpers, abuse prevention, triggers, row-level security, public views. Depends on 0001.

create function public.is_moderator(uid uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from user_roles where user_id = uid and role in ('moderator','admin')) $$;

create function public.is_blocked_between(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select a is not null and b is not null and exists (
     select 1 from blocks where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a)) $$;

-- ---------- spam / scam heuristics (mirrors src/community/guard.ts) ----------
create function public.content_risk(body text) returns int
language plpgsql immutable as $$
declare score int := 0; links int;
begin
  links := (select count(*) from regexp_matches(body, '(https?://|www\.)', 'gi'));
  score := score + 2 * least(links, 3);
  if body ~ '\+?[0-9][0-9 ().-]{8,}[0-9]' then score := score + 2; end if;
  if body ~* '(gift ?card|crypto|bitcoin|western union|cash ?app|paypal\.me|venmo|wire transfer|send (me )?money|investment opportunit|forex|giveaway|whatsapp|telegram|dm me|click (the )?link|bank details)' then score := score + 3; end if;
  if body ~ '(.)\1{7,}' then score := score + 2; end if;
  if char_length(body) > 20 and body = upper(body) and body ~ '[A-Z]' then score := score + 1; end if;
  return score;
end $$;

-- ---------- rate limiting ----------
create function public.check_rate(p_action text, p_max int, p_window interval) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); n int;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = 'P0001'; end if;
  select count(*) into n from rate_events where user_id = uid and action = p_action and at > now() - p_window;
  if n >= p_max then raise exception 'rate_limited:%', p_action using errcode = 'P0001'; end if;
  insert into rate_events(user_id, action) values (uid, p_action);
end $$;

create function public.assert_can_post(uid uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if uid is null then raise exception 'not_authenticated' using errcode = 'P0001'; end if;
  if not exists (select 1 from profiles where id = uid and deleted_at is null) then raise exception 'profile_required' using errcode = 'P0001'; end if;
  if exists (select 1 from user_restrictions where user_id = uid and (until is null or until > now())) then
    raise exception 'restricted' using errcode = 'P0001'; end if;
end $$;

-- trigger args: action, max per window, window
create function public.rate_only() returns trigger language plpgsql as $$
begin
  perform public.assert_can_post(auth.uid());
  perform public.check_rate(TG_ARGV[0], TG_ARGV[1]::int, TG_ARGV[2]::interval);
  return NEW;
end $$;

-- text content (comments, prayer requests, responses): identity, restriction, spam score, duplicates, rate.
create function public.guard_content() returns trigger language plpgsql as $$
declare uid uuid := auth.uid(); risk int; young boolean;
begin
  perform public.assert_can_post(uid);
  if NEW.author_id is distinct from uid then raise exception 'forbidden' using errcode = 'P0001'; end if;
  risk := public.content_risk(NEW.body);
  if risk >= 5 then raise exception 'rejected_spam' using errcode = 'P0001'; end if;
  young := exists (select 1 from profiles where id = uid and created_at > now() - interval '1 hour');
  NEW.moderation_status := case when risk >= 2 or (young and risk >= 1) then 'pending_review' else 'visible' end;
  perform public.check_rate(TG_ARGV[0], TG_ARGV[1]::int, TG_ARGV[2]::interval);
  perform public.check_rate(TG_ARGV[0] || '_day', TG_ARGV[3]::int, interval '1 day');
  return NEW;
end $$;

create function public.guard_no_duplicate() returns trigger language plpgsql as $$
declare dup boolean;
begin
  execute format('select exists (select 1 from %I.%I where author_id = $1 and body = $2 and created_at > now() - interval ''1 day'' and deleted_at is null)', TG_TABLE_SCHEMA, TG_TABLE_NAME)
    into dup using NEW.author_id, NEW.body;
  if dup then raise exception 'duplicate' using errcode = 'P0001'; end if;
  return NEW;
end $$;

-- edits: protect identity and moderation state; re-score changed text.
create function public.guard_update() returns trigger language plpgsql as $$
declare override boolean := coalesce(current_setting('app.mod_override', true), '') = '1'; risk int;
begin
  if override then return NEW; end if;
  if NEW.author_id is distinct from OLD.author_id or NEW.created_at is distinct from OLD.created_at
     or NEW.moderation_status is distinct from OLD.moderation_status then
    raise exception 'forbidden' using errcode = 'P0001'; end if;
  if OLD.moderation_status in ('hidden','removed') then raise exception 'forbidden' using errcode = 'P0001'; end if;
  perform public.assert_can_post(auth.uid());
  if NEW.body is distinct from OLD.body then
    risk := public.content_risk(NEW.body);
    if risk >= 5 then raise exception 'rejected_spam' using errcode = 'P0001'; end if;
    if risk >= 2 then NEW.moderation_status := 'pending_review'; end if;
    perform public.check_rate('edit', 30, interval '1 hour');
  end if;
  return NEW;
end $$;

create function public.comment_rules() returns trigger language plpgsql as $$
declare p comments;
begin
  if NEW.parent_id is not null then
    select * into p from comments where id = NEW.parent_id;
    if not found or p.post_id <> NEW.post_id then raise exception 'bad_parent' using errcode = 'P0001'; end if;
    if p.parent_id is not null then raise exception 'replies_one_level' using errcode = 'P0001'; end if;
    if public.is_blocked_between(NEW.author_id, p.author_id) then raise exception 'blocked' using errcode = 'P0001'; end if;
  end if;
  return NEW;
end $$;

create function public.touch_updated() returns trigger language plpgsql as $$
begin
  NEW.updated_at := now();
  if NEW.status = 'answered' and OLD.status = 'open' then NEW.answered_at := now(); end if;
  if NEW.status = 'open' and OLD.status = 'answered' then NEW.answered_at := null; end if;
  return NEW;
end $$;

create function public.pray_rules() returns trigger language plpgsql security definer set search_path = public as $$
declare r prayer_requests;
begin
  select * into r from prayer_requests where id = NEW.request_id;
  if not found or r.moderation_status <> 'visible' or r.deleted_at is not null then raise exception 'not_found' using errcode = 'P0001'; end if;
  if public.is_blocked_between(NEW.user_id, r.author_id) then raise exception 'blocked' using errcode = 'P0001'; end if;
  if NEW.user_id <> auth.uid() then raise exception 'forbidden' using errcode = 'P0001'; end if;
  return NEW;
end $$;

create function public.response_rules() returns trigger language plpgsql security definer set search_path = public as $$
declare r prayer_requests;
begin
  select * into r from prayer_requests where id = NEW.request_id;
  if not found or r.moderation_status <> 'visible' or r.deleted_at is not null then raise exception 'not_found' using errcode = 'P0001'; end if;
  if public.is_blocked_between(NEW.author_id, r.author_id) then raise exception 'blocked' using errcode = 'P0001'; end if;
  return NEW;
end $$;

create function public.follow_rules() returns trigger language plpgsql as $$
begin
  if NEW.follower_id <> auth.uid() then raise exception 'forbidden' using errcode = 'P0001'; end if;
  if NEW.target_type = 'user' then
    if NEW.target_key = NEW.follower_id::text then raise exception 'cannot_follow_self' using errcode = 'P0001'; end if;
    if public.is_blocked_between(NEW.follower_id, NEW.target_key::uuid) then raise exception 'blocked' using errcode = 'P0001'; end if;
  elsif NEW.target_key !~ '^(youtube|tiktok|instagram|facebook):[A-Za-z0-9._@-]{1,100}$' then
    raise exception 'bad_creator_key' using errcode = 'P0001';
  end if;
  return NEW;
end $$;

-- ---------- notifications (written only by triggers; anonymous actors stay anonymous) ----------
create function public.notify(p_user uuid, p_kind text, p_actor uuid, p_ref_type text, p_ref_id text, p_data jsonb default '{}') returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_user is null or p_user = p_actor then return; end if;
  if p_actor is not null and public.is_blocked_between(p_user, p_actor) then return; end if;
  insert into notifications(user_id, kind, actor_id, ref_type, ref_id, data) values (p_user, p_kind, p_actor, p_ref_type, p_ref_id, p_data);
end $$;

revoke execute on function public.notify(uuid, text, uuid, text, text, jsonb) from public, anon, authenticated;

create function public.on_prayed() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.notify((select author_id from prayer_requests where id = NEW.request_id), 'prayed', null, 'prayer_request', NEW.request_id::text);
  return NEW;
end $$;
create function public.on_response() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if NEW.moderation_status = 'visible' then
    perform public.notify((select author_id from prayer_requests where id = NEW.request_id), 'response', NEW.author_id, 'prayer_request', NEW.request_id::text, jsonb_build_object('kind', NEW.kind));
  end if;
  return NEW;
end $$;
create function public.on_answered() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if NEW.status = 'answered' and OLD.status = 'open' then
    insert into notifications(user_id, kind, actor_id, ref_type, ref_id)
      select user_id, 'answered', null, 'prayer_request', NEW.id::text from prayer_prayers where request_id = NEW.id and user_id <> NEW.author_id;
  end if;
  return NEW;
end $$;
create function public.on_reply() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if NEW.parent_id is not null and NEW.moderation_status = 'visible' then
    perform public.notify((select author_id from comments where id = NEW.parent_id), 'reply', NEW.author_id, 'comment', NEW.id::text, jsonb_build_object('post_id', NEW.post_id));
  end if;
  return NEW;
end $$;
create function public.on_follow() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if NEW.target_type = 'user' then perform public.notify(NEW.target_key::uuid, 'follow', NEW.follower_id, 'user', NEW.follower_id::text); end if;
  return NEW;
end $$;

-- ---------- triggers ----------
create trigger t_comments_guard before insert on public.comments for each row execute function public.guard_content('comment', '5', '1 minute', '60');
create trigger t_comments_dup before insert on public.comments for each row execute function public.guard_no_duplicate();
create trigger t_comments_rules before insert on public.comments for each row execute function public.comment_rules();
create trigger t_comments_upd before update on public.comments for each row execute function public.guard_update();
create trigger t_comments_notify after insert on public.comments for each row execute function public.on_reply();

create trigger t_req_guard before insert on public.prayer_requests for each row execute function public.guard_content('prayer_request', '2', '1 hour', '5');
create trigger t_req_dup before insert on public.prayer_requests for each row execute function public.guard_no_duplicate();
create trigger t_req_upd before update on public.prayer_requests for each row execute function public.guard_update();
create trigger t_req_touch before update on public.prayer_requests for each row execute function public.touch_updated();
create trigger t_req_answered after update on public.prayer_requests for each row execute function public.on_answered();

create trigger t_resp_guard before insert on public.prayer_responses for each row execute function public.guard_content('response', '10', '1 hour', '60');
create trigger t_resp_rules before insert on public.prayer_responses for each row execute function public.response_rules();
create trigger t_resp_notify after insert on public.prayer_responses for each row execute function public.on_response();

create trigger t_pray_rules before insert on public.prayer_prayers for each row execute function public.pray_rules();
create trigger t_pray_rate before insert on public.prayer_prayers for each row execute function public.rate_only('pray', '120', '1 hour');
create trigger t_pray_notify after insert on public.prayer_prayers for each row execute function public.on_prayed();

create trigger t_like_rate before insert on public.post_likes for each row execute function public.rate_only('like', '200', '1 hour');
create trigger t_follow_rules before insert on public.follows for each row execute function public.follow_rules();
create trigger t_follow_rate before insert on public.follows for each row execute function public.rate_only('follow', '60', '1 hour');
create trigger t_follow_notify after insert on public.follows for each row execute function public.on_follow();
create trigger t_report_rate before insert on public.reports for each row execute function public.rate_only('report', '20', '1 day');
create trigger t_block_rate before insert on public.blocks for each row execute function public.rate_only('block', '60', '1 day');

-- ---------- row-level security ----------
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.user_restrictions enable row level security;
alter table public.follows enable row level security;
alter table public.post_likes enable row level security;
alter table public.comments enable row level security;
alter table public.prayer_requests enable row level security;
alter table public.prayer_prayers enable row level security;
alter table public.prayer_responses enable row level security;
alter table public.notifications enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
alter table public.mod_actions enable row level security;
alter table public.rate_events enable row level security;

create policy profiles_read on public.profiles for select to anon, authenticated using (deleted_at is null);
create policy profiles_insert on public.profiles for insert to authenticated with check (id = auth.uid());
create policy profiles_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy roles_self on public.user_roles for select to authenticated using (user_id = auth.uid());

create policy follows_own on public.follows for select to authenticated using (follower_id = auth.uid());
create policy follows_ins on public.follows for insert to authenticated with check (follower_id = auth.uid());
create policy follows_del on public.follows for delete to authenticated using (follower_id = auth.uid());

create policy likes_own on public.post_likes for select to authenticated using (user_id = auth.uid());
create policy likes_ins on public.post_likes for insert to authenticated with check (user_id = auth.uid());
create policy likes_del on public.post_likes for delete to authenticated using (user_id = auth.uid());

create policy comments_read on public.comments for select to anon, authenticated using (
  (moderation_status = 'visible' and deleted_at is null and not public.is_blocked_between(auth.uid(), author_id))
  or author_id = auth.uid() or public.is_moderator(auth.uid()));
create policy comments_ins on public.comments for insert to authenticated with check (author_id = auth.uid());
create policy comments_upd on public.comments for update to authenticated using (author_id = auth.uid()) with check (author_id = auth.uid());

-- Requests: base table only for the author (and moderators). Everyone else reads the anonymised `prayer_wall` view.
create policy req_own on public.prayer_requests for select to authenticated using (author_id = auth.uid() or public.is_moderator(auth.uid()));
create policy req_ins on public.prayer_requests for insert to authenticated with check (author_id = auth.uid());
create policy req_upd on public.prayer_requests for update to authenticated using (author_id = auth.uid()) with check (author_id = auth.uid());

create policy pray_own on public.prayer_prayers for select to authenticated using (user_id = auth.uid());
create policy pray_ins on public.prayer_prayers for insert to authenticated with check (user_id = auth.uid());
create policy pray_del on public.prayer_prayers for delete to authenticated using (user_id = auth.uid());

create policy resp_read on public.prayer_responses for select to anon, authenticated using (
  (moderation_status = 'visible' and deleted_at is null and not public.is_blocked_between(auth.uid(), author_id)
     and exists (select 1 from prayer_requests r where r.id = request_id and r.moderation_status = 'visible' and r.deleted_at is null))
  or author_id = auth.uid() or public.is_moderator(auth.uid()));
create policy resp_ins on public.prayer_responses for insert to authenticated with check (author_id = auth.uid());
create policy resp_upd on public.prayer_responses for update to authenticated using (author_id = auth.uid()) with check (author_id = auth.uid());

create policy notif_own on public.notifications for select to authenticated using (user_id = auth.uid());
create policy notif_upd on public.notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notif_del on public.notifications for delete to authenticated using (user_id = auth.uid());

create policy blocks_own on public.blocks for select to authenticated using (blocker_id = auth.uid());
create policy blocks_ins on public.blocks for insert to authenticated with check (blocker_id = auth.uid());
create policy blocks_del on public.blocks for delete to authenticated using (blocker_id = auth.uid());

create policy reports_ins on public.reports for insert to authenticated with check (reporter_id = auth.uid());
create policy reports_own on public.reports for select to authenticated using (reporter_id = auth.uid());
-- user_restrictions, mod_actions, rate_events: no policies => inaccessible to clients (service role / definer functions only)

-- ---------- grants (RLS still applies) ----------
revoke all on all tables in schema public from anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant insert, update (handle, display_name, bio) on public.profiles to authenticated;
grant select on public.comments, public.prayer_responses to anon, authenticated;
grant select, insert, update (body, deleted_at) on public.comments to authenticated;
grant select, insert, update (body, category, anonymous, status, testimony, deleted_at) on public.prayer_requests to authenticated;
grant select, insert, update (body, deleted_at) on public.prayer_responses to authenticated;
grant select, insert, delete on public.prayer_prayers, public.follows, public.post_likes, public.blocks to authenticated;
grant select, update (read_at), delete on public.notifications to authenticated;
grant select, insert on public.reports to authenticated;
grant select on public.user_roles to authenticated;

-- ---------- public views / RPC (definer: they decide what is visible) ----------
create view public.prayer_wall as
select r.id, r.category, r.body, r.status, r.testimony, r.anonymous, r.created_at, r.updated_at, r.answered_at,
       case when r.anonymous then null else r.author_id end as author_id,
       case when r.anonymous then null else p.handle end as author_handle,
       case when r.anonymous then 'Anonymous' else p.display_name end as author_display,
       (r.author_id = auth.uid()) as is_mine,
       (select count(*) from prayer_prayers x where x.request_id = r.id) as prayed_count,
       exists (select 1 from prayer_prayers x where x.request_id = r.id and x.user_id = auth.uid()) as prayed_by_me,
       (select count(*) from prayer_responses s where s.request_id = r.id and s.moderation_status = 'visible' and s.deleted_at is null) as response_count
from prayer_requests r left join profiles p on p.id = r.author_id
where r.moderation_status = 'visible' and r.deleted_at is null and not public.is_blocked_between(auth.uid(), r.author_id);
grant select on public.prayer_wall to anon, authenticated;

create function public.post_engagement(ids text[]) returns table (post_id text, likes bigint, comments bigint, liked_by_me boolean)
language sql stable security definer set search_path = public as $$
  select i, (select count(*) from post_likes l where l.post_id = i),
            (select count(*) from comments c where c.post_id = i and c.moderation_status = 'visible' and c.deleted_at is null),
            exists (select 1 from post_likes l where l.post_id = i and l.user_id = auth.uid())
  from unnest(ids) as i $$;
grant execute on function public.post_engagement(text[]) to anon, authenticated;

create function public.follower_count(p_type text, p_key text) returns bigint
language sql stable security definer set search_path = public as
$$ select count(*) from follows where target_type = p_type and target_key = p_key $$;
grant execute on function public.follower_count(text, text) to anon, authenticated;

-- Comment threads with author display, excluding blocked users.
create function public.post_comments(p_post text) returns table (id uuid, parent_id uuid, author_id uuid, author_handle text, author_display text, body text, created_at timestamptz, is_mine boolean)
language sql stable security definer set search_path = public as $$
  select c.id, c.parent_id, c.author_id, p.handle, p.display_name, c.body, c.created_at, c.author_id = auth.uid()
  from comments c join profiles p on p.id = c.author_id
  where c.post_id = p_post and c.moderation_status = 'visible' and c.deleted_at is null
    and not public.is_blocked_between(auth.uid(), c.author_id)
  order by c.created_at $$;
grant execute on function public.post_comments(text) to anon, authenticated;

create function public.request_responses(p_request uuid) returns table (id uuid, kind text, body text, scripture_ref text, author_handle text, author_display text, created_at timestamptz, is_mine boolean)
language sql stable security definer set search_path = public as $$
  select s.id, s.kind, s.body, s.scripture_ref, p.handle, p.display_name, s.created_at, s.author_id = auth.uid()
  from prayer_responses s join profiles p on p.id = s.author_id
  join prayer_requests r on r.id = s.request_id
  where s.request_id = p_request and s.moderation_status = 'visible' and s.deleted_at is null
    and r.moderation_status = 'visible' and r.deleted_at is null
    and not public.is_blocked_between(auth.uid(), s.author_id)
  order by s.created_at $$;
grant execute on function public.request_responses(uuid) to anon, authenticated;

-- ---------- account deletion ----------
create function public.delete_my_account() returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_authenticated' using errcode = 'P0001'; end if;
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
grant execute on function public.delete_my_account() to authenticated;
