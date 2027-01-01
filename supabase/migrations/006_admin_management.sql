create or replace function public.admin_list() returns table (user_id uuid, email text) language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.admin_users a where a.user_id = auth.uid()) then raise exception 'Permission denied'; end if;
  return query select a.user_id, u.email::text from public.admin_users a join auth.users u on u.id = a.user_id order by 2;
end $$;

create or replace function public.admin_set(p_email text, p_add boolean) returns void language plpgsql security definer set search_path = '' as $$
declare target uuid;
begin
  lock table public.admin_users in exclusive mode; -- stops two admins removing each other at once
  if not exists (select 1 from public.admin_users a where a.user_id = auth.uid()) then raise exception 'Permission denied'; end if;
  select id into target from auth.users where lower(email) = lower(trim(p_email)) and email_confirmed_at is not null;
  if target is null then raise exception 'No confirmed account uses that email. Ask them to register first.'; end if;
  if p_add then insert into public.admin_users (user_id) values (target) on conflict do nothing;
  elsif target = auth.uid() then raise exception 'You cannot remove yourself';
  else delete from public.admin_users where user_id = target;
  end if;
end $$;

revoke execute on function public.admin_list(), public.admin_set(text, boolean) from public, anon, authenticated;
grant execute on function public.admin_list(), public.admin_set(text, boolean) to authenticated;
