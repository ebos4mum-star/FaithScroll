-- Lets trusted server-side tooling (service key only, never shipped in the app) grant and revoke
-- moderator/admin roles. Clients (anon/authenticated) still can only read their own row.
grant select, insert, update, delete on public.user_roles to service_role;
