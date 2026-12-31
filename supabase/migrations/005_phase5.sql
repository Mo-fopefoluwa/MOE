-- Newsletter: true = newly added, false = already on the list
drop function if exists public.subscribe_newsletter(text);
create function public.subscribe_newsletter(p_email text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(p_email) > 254 then raise exception 'Enter a valid email'; end if;
  insert into public.newsletter_subscribers as n (email) values (lower(trim(p_email)))
    on conflict (email) do update set unsubscribed_at = null where n.unsubscribed_at is not null;
  return found;
end $$;
create or replace function public.is_subscribed() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.newsletter_subscribers n join auth.users u on lower(u.email) = n.email where u.id = auth.uid() and n.unsubscribed_at is null) $$;

-- Every stock change is recorded, wherever it comes from
create or replace function public.log_stock() returns trigger language plpgsql security definer set search_path = '' as $$
declare diff int := new.stock - case when tg_op = 'UPDATE' then old.stock else 0 end;
begin
  if diff <> 0 then insert into public.inventory_movements (variant_id, change, reason)
    values (new.id, diff, coalesce(nullif(current_setting('app.stock_reason', true), ''), 'Edited in dashboard')); end if;
  return new;
end $$;
drop trigger if exists log_stock on public.product_variants;
create trigger log_stock after insert or update of stock on public.product_variants for each row execute function public.log_stock();

create or replace function public.admin_adjust_stock(p_variant uuid, p_change int, p_reason text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'Permission denied'; end if;
  if p_change = 0 or coalesce(trim(p_reason), '') = '' then raise exception 'Enter a change and a reason'; end if;
  perform set_config('app.stock_reason', p_reason, true);
  update public.product_variants set stock = stock + p_change where id = p_variant;
  perform set_config('app.stock_reason', '', true);
end $$;

-- Unpaid orders can only be cancelled: only verified payment may mark an order paid
create or replace function public.admin_update_order(p_id uuid, p_status text, p_tracking text) returns void language plpgsql security definer set search_path = '' as $$
declare s text;
begin
  if not private.is_admin() then raise exception 'Permission denied'; end if;
  select status into s from public.orders where id = p_id for update;
  if not (p_status = s or (s = 'pending_payment' and p_status = 'cancelled') or (s = 'paid' and p_status in ('processing','shipped','cancelled'))
    or (s = 'processing' and p_status in ('shipped','cancelled')) or (s = 'shipped' and p_status = 'delivered'))
    then raise exception 'Status change not allowed: % to %', s, p_status; end if;
  update public.orders set status = p_status, tracking_number = nullif(trim(p_tracking), '') where id = p_id;
  if p_status = 'cancelled' then delete from public.stock_reservations where order_id = p_id; end if;
end $$;

-- Free delivery over the threshold, enforced by the database
create or replace function public.apply_free_delivery() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'pending_payment' and new.subtotal_kobo >= coalesce((select (brand->>'freeShippingThreshold')::int from public.store_settings where id = 1), 5000000)
    then new.shipping_kobo := 0; new.total_kobo := new.subtotal_kobo - new.discount_kobo; end if;
  return new;
end $$;
drop trigger if exists free_delivery on public.orders;
create trigger free_delivery before update on public.orders for each row execute function public.apply_free_delivery();

revoke execute on function public.subscribe_newsletter(text), public.is_subscribed(), public.admin_adjust_stock(uuid, int, text), public.admin_update_order(uuid, text, text) from public, anon, authenticated;
grant execute on function public.subscribe_newsletter(text) to anon, authenticated;
grant execute on function public.is_subscribed(), public.admin_adjust_stock(uuid, int, text), public.admin_update_order(uuid, text, text) to authenticated;
