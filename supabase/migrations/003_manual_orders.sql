-- 003_manual_orders.sql
-- Temporary manual-payment checkout. Orders reserve inventory until paid or cancelled.

create or replace function public.place_manual_order(
  p_items jsonb,
  p_shipping_address jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_email text;
  v_recipient text := nullif(btrim(p_shipping_address ->> 'recipient'), '');
  v_phone text := nullif(btrim(p_shipping_address ->> 'phone'), '');
  v_street text := nullif(btrim(p_shipping_address ->> 'street'), '');
  v_city text := nullif(btrim(p_shipping_address ->> 'city'), '');
  v_state text := nullif(btrim(p_shipping_address ->> 'state'), '');
  v_line record;
  v_product_name text;
  v_variant_label text;
  v_unit_price integer;
  v_stock integer;
  v_subtotal bigint := 0;
  v_order_id uuid;
  v_order_number bigint;
  v_line_count integer := 0;
begin
  if v_user_id is null then
    raise exception 'Please sign in before placing an order' using errcode = '42501';
  end if;

  if jsonb_typeof(p_items) is distinct from 'array'
     or jsonb_array_length(p_items) < 1
     or jsonb_array_length(p_items) > 20 then
    raise exception 'Your bag must contain between 1 and 20 item options';
  end if;

  if jsonb_typeof(p_shipping_address) is distinct from 'object'
     or v_recipient is null
     or v_phone is null
     or v_street is null
     or v_city is null
     or v_state is null then
    raise exception 'Complete all delivery details before placing your order';
  end if;

  if v_phone !~ '^\+234[789][0-9]{9}$' then
    raise exception 'Enter a valid Nigerian mobile number';
  end if;

  if length(v_recipient) > 120 or length(v_street) > 300
     or length(v_city) > 100 or length(v_state) > 100 then
    raise exception 'One or more delivery details are too long';
  end if;

  select u.email into v_email
  from auth.users u
  where u.id = v_user_id;

  if v_email is null then
    raise exception 'Your account email could not be verified';
  end if;

  insert into public.addresses (user_id, recipient, phone, street, city, state)
  values (v_user_id, v_recipient, v_phone, v_street, v_city, v_state);

  insert into public.orders (
    user_id, email, phone, shipping_address, status, subtotal_kobo, total_kobo
  )
  values (
    v_user_id,
    v_email,
    v_phone,
    jsonb_build_object(
      'recipient', v_recipient,
      'phone', v_phone,
      'street', v_street,
      'city', v_city,
      'state', v_state
    ),
    'pending_payment',
    0,
    0
  )
  returning id, number into v_order_id, v_order_number;

  perform set_config(
    'app.stock_reason',
    format('Reserved for order #%s', v_order_number),
    true
  );

  for v_line in
    select x.variant_id, sum(x.quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as x(variant_id uuid, quantity integer)
    group by x.variant_id
    order by x.variant_id
  loop
    if v_line.variant_id is null
       or v_line.quantity is null
       or v_line.quantity < 1
       or v_line.quantity > 20 then
      raise exception 'One of the cart quantities is invalid';
    end if;

    select
      p.name,
      v.label,
      coalesce(v.sale_price_kobo, v.price_kobo),
      v.stock
    into
      v_product_name,
      v_variant_label,
      v_unit_price,
      v_stock
    from public.product_variants v
    join public.products p on p.id = v.product_id
    where v.id = v_line.variant_id
      and p.published = true
    for update of v;

    if not found then
      raise exception 'A product in your bag is no longer available';
    end if;

    if v_stock < v_line.quantity then
      raise exception 'Not enough stock for % (%). Only % left.',
        v_product_name, v_variant_label, v_stock
        using errcode = '23514';
    end if;

    update public.product_variants
    set stock = stock - v_line.quantity
    where id = v_line.variant_id;

    insert into public.order_items (
      order_id, variant_id, name, label, unit_price_kobo, quantity
    )
    values (
      v_order_id,
      v_line.variant_id,
      v_product_name,
      v_variant_label,
      v_unit_price,
      v_line.quantity
    );

    v_subtotal := v_subtotal + (v_unit_price::bigint * v_line.quantity);
    v_line_count := v_line_count + 1;
  end loop;

  if v_line_count = 0 or v_subtotal > 2147483647 then
    raise exception 'Your order total is invalid';
  end if;

  perform set_config('app.stock_reason', '', true);

  update public.orders
  set subtotal_kobo = v_subtotal::integer,
      total_kobo = v_subtotal::integer
  where id = v_order_id;

  insert into public.payments (
    order_id, provider, reference, amount_kobo, currency, status
  )
  values (
    v_order_id,
    'manual',
    format('manual-%s', v_order_number),
    v_subtotal::integer,
    'NGN',
    'pending'
  );

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'total_kobo', v_subtotal,
    'status', 'pending_payment'
  );
exception
  when others then
    perform set_config('app.stock_reason', '', true);
    raise;
end;
$$;

revoke all on function public.place_manual_order(jsonb, jsonb) from public, anon;
grant execute on function public.place_manual_order(jsonb, jsonb) to authenticated;


create or replace function public.admin_update_order(
  p_id uuid,
  p_status text,
  p_tracking text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_current_status text;
  v_order_number bigint;
  v_item record;
begin
  if auth.uid() is null or not private.is_admin() then
    raise exception 'Permission denied' using errcode = '42501';
  end if;

  if p_id is null or p_status is null then
    raise exception 'Choose a valid order and status';
  end if;

  if length(trim(coalesce(p_tracking, ''))) > 100 then
    raise exception 'Tracking number must be 100 characters or fewer';
  end if;

  select o.status, o.number
  into v_current_status, v_order_number
  from public.orders o
  where o.id = p_id
  for update;

  if not found then
    raise exception 'Order not found' using errcode = 'P0002';
  end if;

  if p_status = v_current_status then
    update public.orders
    set tracking_number = coalesce(nullif(trim(p_tracking), ''), tracking_number)
    where id = p_id;
    return;
  end if;

  if not (
    (v_current_status = 'pending_payment' and p_status in ('paid', 'cancelled'))
    or (v_current_status = 'paid' and p_status in ('processing', 'cancelled'))
    or (v_current_status = 'processing' and p_status in ('shipped', 'cancelled'))
    or (v_current_status = 'shipped' and p_status = 'delivered')
  ) then
    raise exception 'That order status change is not allowed';
  end if;

  if p_status = 'cancelled' then
    perform set_config(
      'app.stock_reason',
      format('Released reservation for cancelled order #%s', v_order_number),
      true
    );

    for v_item in
      select i.variant_id, sum(i.quantity)::integer as quantity
      from public.order_items i
      where i.order_id = p_id
        and i.variant_id is not null
      group by i.variant_id
    loop
      update public.product_variants
      set stock = stock + v_item.quantity
      where id = v_item.variant_id;
    end loop;

    update public.payments
    set status = 'failed'
    where order_id = p_id and status = 'pending';
  elsif p_status = 'paid' then
    update public.payments
    set status = 'success'
    where order_id = p_id and status = 'pending';
  end if;

  perform set_config('app.stock_reason', '', true);

  update public.orders
  set status = p_status,
      tracking_number = coalesce(nullif(trim(p_tracking), ''), tracking_number)
  where id = p_id;
exception
  when others then
    perform set_config('app.stock_reason', '', true);
    raise;
end;
$$;

revoke all on function public.admin_update_order(uuid, text, text) from public, anon;
grant execute on function public.admin_update_order(uuid, text, text) to authenticated;
