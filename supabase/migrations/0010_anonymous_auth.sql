-- Anonymous authentication (replaces email/OTP as the only community sign-in path; docs/21).
--
-- Anonymous users created by supabase.auth.signInAnonymously() use the Postgres role `authenticated`,
-- exactly like a permanent (email) user would — Supabase's own design, not a FaithScroll choice. Every
-- existing RLS policy and trigger in 0001-0009 already keys off auth.uid() alone, so none of them need to
-- change for an anonymous session to read or write exactly what a permanent one could. This migration only:
--   1. Auto-creates a profile the instant someone signs in anonymously, so the app never shows a
--      registration form (a person can still pick their own handle/display name later).
--   2. Hardens the moderator/admin checks to explicitly require a non-anonymous session, so a disposable
--      anonymous identity can never exercise moderator or admin power even if a role row existed for it
--      (user_roles already has no insert policy for any client role, so this is defense in depth).

create or replace function public.is_moderator(uid uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (
     select 1 from public.user_roles r join auth.users u on u.id = r.user_id
     where r.user_id = uid and r.role in ('moderator','admin') and coalesce(u.is_anonymous, false) = false
   ) $$;

create or replace function public.is_admin(uid uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (
     select 1 from public.user_roles r join auth.users u on u.id = r.user_id
     where r.user_id = uid and r.role = 'admin' and coalesce(u.is_anonymous, false) = false
   ) $$;

-- A short, unchosen handle like "guest_4f9a2c1bd0a7c391" — never derived from the user's own id, so it
-- carries no link back to it even by inspection. Retries on the (astronomically unlikely) collision.
create or replace function public.provision_anonymous_profile() returns trigger
language plpgsql security definer set search_path = public as $$
declare h text; tries int := 0;
begin
  if coalesce(NEW.is_anonymous, false) then
    loop
      h := 'guest_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 16);
      begin
        insert into public.profiles (id, handle, display_name, bio) values (NEW.id, h, 'Guest', '');
        exit;
      exception when unique_violation then
        tries := tries + 1;
        if tries > 5 then raise; end if;
      end;
    end loop;
  end if;
  return NEW;
end $$;

create trigger t_auth_provision_anonymous after insert on auth.users
  for each row execute function public.provision_anonymous_profile();

revoke execute on function public.provision_anonymous_profile() from public, anon, authenticated;
