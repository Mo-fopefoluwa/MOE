-- Skip saving an address the customer already has
create or replace function public.skip_duplicate_address() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.addresses a where a.user_id = new.user_id and a.recipient = new.recipient and a.phone = new.phone
    and a.street = new.street and a.city = new.city and a.state = new.state) then return null; end if;
  return new;
end $$;
drop trigger if exists skip_duplicate_address on public.addresses;
create trigger skip_duplicate_address before insert on public.addresses for each row execute function public.skip_duplicate_address();
