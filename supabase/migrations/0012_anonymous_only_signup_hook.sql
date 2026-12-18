-- "Before User Created" Auth Hook: rejects every new-user creation request that is not anonymous.
--
-- Context: turning on anonymous sign-ins requires the project-wide "Allow new user signups" toggle
-- to also be on (Supabase's anonymous sign-in goes through the same /signup gate as email/password
-- signup -- there is no separate toggle for "anonymous signups only"). Once that toggle is on, the
-- public anon key could otherwise be used to call the email/password signup endpoint directly, even
-- though the app's own UI never exposes that path. This hook closes that gap at the server: Supabase
-- Auth calls it just before any new user is inserted, and a non-empty `error` return blocks the
-- creation entirely, with the given message sent back to whoever tried.
--
-- This only affects NEW USER CREATION, never signing in to an account that already exists -- the
-- admin console's email+password sign-in is unaffected. If the Supabase Dashboard's own
-- "Authentication -> Users -> Add user" ever turns out to route through this same hook, create (or
-- recreate) the administrator account with a direct SQL insert into auth.users instead, or disable
-- this hook in Authentication -> Hooks just long enough to add the account, then re-enable it.
create or replace function public.before_user_created_anonymous_only(event jsonb)
returns jsonb
language plpgsql
as $$
begin
  if coalesce((event->'user'->>'is_anonymous')::boolean, false) then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object(
    'error', jsonb_build_object(
      'http_code', 403,
      'message', 'Public account registration is not available. FaithScroll community participation is anonymous.'
    )
  );
end;
$$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.before_user_created_anonymous_only(jsonb) to supabase_auth_admin;
revoke execute on function public.before_user_created_anonymous_only(jsonb) from authenticated, anon, public;
