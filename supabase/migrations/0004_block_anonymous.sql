-- Blocking the author of an anonymous request without revealing who they are.
create function public.block_request_author(p_request uuid) returns void
language plpgsql security definer set search_path = public as $$
declare author uuid; uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_authenticated' using errcode = 'P0001'; end if;
  select author_id into author from prayer_requests where id = p_request and moderation_status = 'visible' and deleted_at is null;
  if author is null then raise exception 'not_found' using errcode = 'P0001'; end if;
  if author = uid then raise exception 'forbidden' using errcode = 'P0001'; end if;
  perform public.check_rate('block', 60, interval '1 day');
  insert into blocks(blocker_id, blocked_id) values (uid, author) on conflict do nothing;
end $$;
revoke execute on function public.block_request_author(uuid) from public, anon;
grant execute on function public.block_request_author(uuid) to authenticated;
