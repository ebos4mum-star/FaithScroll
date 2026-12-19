-- Lets trusted server-side tooling (service key only, never shipped in the app) grant and revoke
-- moderator/admin roles. Clients (anon/authenticated) still can only read their own row.
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant select, insert, update, delete on public.user_roles to service_role;
  end if;
end $$;
