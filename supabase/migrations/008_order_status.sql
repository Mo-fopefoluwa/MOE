create or replace function public.admin_update_order(p_id uuid, p_status text, p_tracking text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare s text; n bigint; item record;
begin
  if not exists (select 1 from public.admin_users where user_id = auth.uid()) then raise exception 'Permission denied'; end if;
  select status, number into s, n from public.orders where id = p_id for update;
  if not found then raise exception 'Order not found'; end if;

  if not (p_status = s
    or (s = 'pending_payment' and p_status in ('paid', 'cancelled'))
    or (s = 'paid' and p_status in ('processing', 'shipped', 'delivered', 'cancelled'))
    or (s = 'processing' and p_status in ('shipped', 'delivered', 'cancelled'))
    or (s = 'shipped' and p_status = 'delivered'))
    then raise exception 'Status change not allowed: % to %', s, p_status; end if;

  if p_status = 'cancelled' and s <> 'cancelled' then
    perform set_config('app.stock_reason', 'Cancelled order #' || n, true);
    for item in select variant_id, sum(quantity)::int as qty from public.order_items where order_id = p_id and variant_id is not null group by variant_id loop
      update public.product_variants set stock = stock + item.qty where id = item.variant_id;
    end loop;
    perform set_config('app.stock_reason', '', true);
    update public.payments set status = 'failed' where order_id = p_id and status = 'pending';
  elsif p_status = 'paid' and s <> 'paid' then
    update public.payments set status = 'success' where order_id = p_id and status = 'pending';
  end if;

  update public.orders set status = p_status, tracking_number = coalesce(nullif(trim(p_tracking), ''), tracking_number) where id = p_id;
end $$;
revoke execute on function public.admin_update_order(uuid, text, text) from public, anon;
grant execute on function public.admin_update_order(uuid, text, text) to authenticated;
