
-- 002_security.sql

-- Private schema for internal security functions
create schema if not exists private;

revoke all on schema private from public;
grant usage on schema private to authenticated;

-- Check whether the current user is an administrator
create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

-- Create a profile automatically when someone registers
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name'
  );

  return new;
end;
$$;

revoke all on function public.handle_new_user()
from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Enable RLS and revoke existing client permissions
do $$
declare
  t text;
begin
  for t in
    select tablename
    from pg_tables
    where schemaname = 'public'
  loop
    execute format(
      'alter table public.%I enable row level security',
      t
    );

    execute format(
      'revoke all on public.%I from anon, authenticated',
      t
    );

    execute format(
      'grant all on public.%I to service_role',
      t
    );
  end loop;
end;
$$;

-- Service-side identity sequence access
grant usage, select on all sequences in schema public
to service_role;

-- Admin-managed tables
do $$
declare
  t text;
begin
  foreach t in array array[
    'categories',
    'collections',
    'collection_products',
    'products',
    'product_variants',
    'product_images',
    'shipping_methods',
    'store_settings',
    'discount_codes'
  ]
  loop
    execute format(
      'grant select, insert, update, delete on public.%I to authenticated',
      t
    );

    execute format(
      'create policy admin_all on public.%I
       for all to authenticated
       using (private.is_admin())
       with check (private.is_admin())',
      t
    );
  end loop;
end;
$$;

-- Public storefront access
grant select on
  public.categories,
  public.collections,
  public.collection_products,
  public.products,
  public.product_images,
  public.shipping_methods,
  public.store_settings
to anon;

create policy categories_public_read
on public.categories
for select to anon, authenticated
using (true);

create policy collections_public_read
on public.collections
for select to anon, authenticated
using (published);

create policy collection_products_public_read
on public.collection_products
for select to anon, authenticated
using (
  exists (
    select 1 from public.collections c
    where c.id = collection_id and c.published
  )
  and exists (
    select 1 from public.products p
    where p.id = product_id and p.published
  )
);

create policy products_public_read
on public.products
for select to anon, authenticated
using (published);

create policy product_images_public_read
on public.product_images
for select to anon, authenticated
using (
  exists (
    select 1 from public.products p
    where p.id = product_id and p.published
  )
);

create policy shipping_methods_public_read
on public.shipping_methods
for select to anon, authenticated
using (active);

create policy store_settings_public_read
on public.store_settings
for select to anon, authenticated
using (true);

-- Public variant view:
-- Visitors see availability, not exact inventory quantities.
create view public.public_product_variants
with (security_barrier = true)
as
select
  v.id,
  v.product_id,
  v.label,
  v.price_kobo,
  v.sale_price_kobo,
  (v.stock > 0) as in_stock
from public.product_variants v
join public.products p on p.id = v.product_id
where p.published = true;

grant select on public.public_product_variants
to anon, authenticated;

-- Customer profiles
grant select on public.profiles to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

create policy profiles_own_read
on public.profiles
for select to authenticated
using (
  id = (select auth.uid())
  or (select private.is_admin())
);

create policy profiles_own_update
on public.profiles
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- Orders and order history
grant select on
  public.orders,
  public.order_items,
  public.payments,
  public.reviews,
  public.inventory_movements,
  public.newsletter_subscribers
to authenticated;

create policy orders_own_read
on public.orders
for select to authenticated
using (
  user_id = (select auth.uid())
  or (select private.is_admin())
);

create policy order_items_own_read
on public.order_items
for select to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_id
  )
);

create policy payments_own_read
on public.payments
for select to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_id
  )
);

create policy inventory_admin_read
on public.inventory_movements
for select to authenticated
using ((select private.is_admin()));

create policy newsletter_admin_read
on public.newsletter_subscribers
for select to authenticated
using ((select private.is_admin()));

-- Addresses and wishlists
grant select, insert, update, delete on
  public.addresses,
  public.wishlists,
  public.wishlist_items
to authenticated;

create policy addresses_own_access
on public.addresses
for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy addresses_admin_read
on public.addresses
for select to authenticated
using ((select private.is_admin()));

create policy wishlists_own_access
on public.wishlists
for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy wishlist_items_own_access
on public.wishlist_items
for all to authenticated
using (
  exists (
    select 1 from public.wishlists w
    where w.id = wishlist_id
    and w.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.wishlists w
    where w.id = wishlist_id
    and w.user_id = (select auth.uid())
  )
);

-- Reviews
grant select on public.reviews to anon;

grant insert (
  product_id,
  order_item_id,
  rating,
  body
) on public.reviews to authenticated;

grant update (status) on public.reviews to authenticated;

create policy reviews_public_approved
on public.reviews
for select to anon, authenticated
using (status = 'approved');

create policy reviews_own_read
on public.reviews
for select to authenticated
using (
  user_id = (select auth.uid())
  or (select private.is_admin())
);

create policy reviews_buyer_insert
on public.reviews
for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.order_items i
    join public.orders o on o.id = i.order_id
    join public.product_variants v on v.id = i.variant_id
    where i.id = order_item_id
      and v.product_id = reviews.product_id
      and o.user_id = (select auth.uid())
      and o.status = 'delivered'
  )
);

create policy reviews_admin_moderate
on public.reviews
for update to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

-- Storage bucket
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'products',
  'products',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public product image access
create policy product_images_public_storage_read
on storage.objects
for select to anon, authenticated
using (bucket_id = 'products');

-- Only administrators can upload, update or delete product images
create policy product_images_admin_insert
on storage.objects
for insert to authenticated
with check (
  bucket_id = 'products'
  and (select private.is_admin())
);

create policy product_images_admin_update
on storage.objects
for update to authenticated
using (
  bucket_id = 'products'
  and (select private.is_admin())
)
with check (
  bucket_id = 'products'
  and (select private.is_admin())
);

create policy product_images_admin_delete
on storage.objects
for delete to authenticated
using (
  bucket_id = 'products'
  and (select private.is_admin())
);


-- create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as
-- $$ select exists (select 1 from public.admin_users where user_id = auth.uid()) $$;

-- create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as
-- $$ begin insert into public.profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name'); return new; end $$;
-- create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- -- Lock every table, then open only what is needed
-- do $$ declare t text; begin
--   for t in select tablename from pg_tables where schemaname = 'public' loop
--     execute format('alter table public.%I enable row level security', t);
--     execute format('revoke all on public.%I from anon, authenticated', t);
--     execute format('grant all on public.%I to service_role', t);
--   end loop;
--   foreach t in array array['categories','collections','collection_products','products','product_variants','product_images','shipping_methods','store_settings','discount_codes'] loop
--     execute format('grant select, insert, update, delete on public.%I to authenticated', t);
--     execute format('create policy admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
--   end loop;
-- end $$;

-- grant select on categories, collections, collection_products, products, product_variants, product_images, shipping_methods, store_settings to anon;
-- create policy read on categories for select using (true);
-- create policy read on collections for select using (published);
-- create policy read on collection_products for select using (exists (select 1 from collections c where c.id = collection_id and c.published) and exists (select 1 from products p where p.id = product_id and p.published));
-- create policy read on products for select using (published);
-- create policy read on product_variants for select using (exists (select 1 from products p where p.id = product_id and p.published));
-- create policy read on product_images for select using (exists (select 1 from products p where p.id = product_id and p.published));
-- create policy read on shipping_methods for select using (active);
-- create policy read on store_settings for select using (true);

-- grant select on profiles, orders, order_items, payments, reviews, inventory_movements, newsletter_subscribers to authenticated;
-- grant update (full_name, phone) on profiles to authenticated;
-- create policy own_read on profiles for select to authenticated using (id = auth.uid() or is_admin());
-- create policy own_update on profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- create policy own_read on orders for select to authenticated using (user_id = auth.uid() or is_admin());
-- create policy own_read on order_items for select to authenticated using (exists (select 1 from orders o where o.id = order_id));
-- create policy own_read on payments for select to authenticated using (exists (select 1 from orders o where o.id = order_id));
-- create policy admin_read on inventory_movements for select to authenticated using (is_admin());
-- create policy admin_read on newsletter_subscribers for select to authenticated using (is_admin());

-- grant select, insert, update, delete on addresses, wishlists, wishlist_items to authenticated;
-- create policy own on addresses for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
-- create policy admin_read on addresses for select to authenticated using (is_admin());
-- create policy own on wishlists for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
-- create policy own on wishlist_items for all to authenticated using (exists (select 1 from wishlists w where w.id = wishlist_id and w.user_id = auth.uid()))
--   with check (exists (select 1 from wishlists w where w.id = wishlist_id and w.user_id = auth.uid()));

-- grant select on reviews to anon;
-- grant insert (product_id, order_item_id, rating, body) on reviews to authenticated;
-- grant update (status) on reviews to authenticated;
-- create policy read on reviews for select using (status = 'approved');
-- create policy own_read on reviews for select to authenticated using (user_id = auth.uid() or is_admin());
-- create policy buyer_insert on reviews for insert to authenticated with check (user_id = auth.uid() and exists (
--   select 1 from order_items i join orders o on o.id = i.order_id join product_variants v on v.id = i.variant_id
--   where i.id = order_item_id and v.product_id = reviews.product_id and o.user_id = auth.uid() and o.status = 'delivered'));
-- create policy moderate on reviews for update to authenticated using (is_admin()) with check (is_admin());

-- -- Product photos: anyone can view, only admins can change
-- insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- values ('products', 'products', true, 5242880, array['image/jpeg','image/png','image/webp']);
-- create policy product_photos_admin on storage.objects for all to authenticated
--   using (bucket_id = 'products' and public.is_admin()) with check (bucket_id = 'products' and public.is_admin());
