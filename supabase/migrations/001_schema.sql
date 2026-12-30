
-- 001_schema.sql

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

create table admin_users (
  user_id uuid primary key references auth.users on delete cascade
);

create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique
);

create table collections (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  published boolean not null default false
);

create table products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references categories on delete set null,
  name text not null,
  slug text not null unique,
  description text not null default '',
  care text not null default '',
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table collection_products (
  collection_id uuid references collections on delete cascade,
  product_id uuid references products on delete cascade,
  primary key (collection_id, product_id)
);

create table product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products on delete cascade,
  label text not null,
  sku text not null unique,
  price_kobo integer not null check (price_kobo >= 0),
  sale_price_kobo integer check (sale_price_kobo between 0 and price_kobo),
  stock integer not null default 0 check (stock >= 0),
  low_stock_at integer not null default 3 check (low_stock_at >= 0)
);

create table product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products on delete cascade,
  variant_id uuid references product_variants on delete set null,
  path text not null,
  alt text not null default '',
  position integer not null default 0
);

create table addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users on delete cascade,
  recipient text not null,
  phone text not null check (phone ~ '^\+234[789][0-9]{9}$'),
  street text not null,
  city text not null,
  state text not null
);

create table shipping_methods (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  states text[] not null default '{}',
  fee_kobo integer not null check (fee_kobo >= 0),
  active boolean not null default true
);

create table discount_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  kind text not null check (kind in ('percent', 'fixed')),
  value integer not null check (value > 0),
  max_uses integer,
  used integer not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean not null default true,
  check (kind <> 'percent' or value <= 100),
  check (max_uses is null or max_uses >= 0),
  check (used >= 0)
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity unique,
  user_id uuid references auth.users on delete set null,
  email text not null,
  phone text not null,
  shipping_address jsonb not null,
  status text not null default 'pending_payment'
    check (status in (
      'pending_payment', 'paid', 'processing',
      'shipped', 'delivered', 'cancelled', 'refunded'
    )),
  subtotal_kobo integer not null check (subtotal_kobo >= 0),
  discount_kobo integer not null default 0 check (discount_kobo >= 0),
  shipping_kobo integer not null default 0 check (shipping_kobo >= 0),
  total_kobo integer not null check (total_kobo >= 0),
  discount_code_id uuid references discount_codes,
  tracking_number text,
  created_at timestamptz not null default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders on delete cascade,
  variant_id uuid references product_variants on delete set null,
  name text not null,
  label text not null,
  unit_price_kobo integer not null check (unit_price_kobo >= 0),
  quantity integer not null check (quantity > 0)
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders,
  provider text not null default 'paystack',
  reference text not null unique,
  amount_kobo integer not null check (amount_kobo >= 0),
  currency text not null default 'NGN',
  status text not null default 'pending'
    check (status in ('pending', 'success', 'failed', 'refunded')),
  created_at timestamptz not null default now()
);

create table wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique default auth.uid()
    references auth.users on delete cascade
);

create table wishlist_items (
  wishlist_id uuid references wishlists on delete cascade,
  product_id uuid references products on delete cascade,
  primary key (wishlist_id, product_id)
);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products on delete cascade,
  user_id uuid not null default auth.uid()
    references auth.users on delete cascade,
  order_item_id uuid not null unique references order_items on delete cascade,
  rating integer not null check (rating between 1 and 5),
  body text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected'))
);

create table inventory_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references product_variants on delete cascade,
  change integer not null,
  reason text not null,
  order_id uuid references orders,
  created_at timestamptz not null default now()
);

create table store_settings (
  id integer primary key default 1 check (id = 1),
  brand jsonb not null default '{}',
  homepage jsonb not null default '{}'
);

create table newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  consented_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);

insert into store_settings (id)
values (1)
on conflict (id) do nothing;

create index on products (category_id);
create index on product_variants (product_id);
create index on product_images (product_id);
create index on orders (user_id);
create index on orders (created_at);
create index on order_items (order_id);
create index on payments (order_id);
create index on addresses (user_id);
create index on inventory_movements (variant_id);



-- create table profiles (id uuid primary key references auth.users on delete cascade, full_name text, phone text, created_at timestamptz not null default now());
-- create table admin_users (user_id uuid primary key references auth.users on delete cascade);
-- create table categories (id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique);
-- create table collections (id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique, published boolean not null default false);
-- create table products (id uuid primary key default gen_random_uuid(), category_id uuid references categories on delete set null,
--   name text not null, slug text not null unique, description text not null default '', care text not null default '',
--   published boolean not null default false, created_at timestamptz not null default now());
-- create table collection_products (collection_id uuid references collections on delete cascade, product_id uuid references products on delete cascade, primary key (collection_id, product_id));
-- create table product_variants (id uuid primary key default gen_random_uuid(), product_id uuid not null references products on delete cascade,
--   label text not null, sku text not null unique, price_kobo integer not null check (price_kobo >= 0),
--   sale_price_kobo integer check (sale_price_kobo between 0 and price_kobo),
--   stock integer not null default 0 check (stock >= 0), low_stock_at integer not null default 3);
-- create table product_images (id uuid primary key default gen_random_uuid(), product_id uuid not null references products on delete cascade,
--   variant_id uuid references product_variants on delete set null, path text not null, alt text not null default '', position integer not null default 0);
-- create table addresses (id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade,
--   recipient text not null, phone text not null check (phone ~ '^\+234[789][0-9]{9}$'), street text not null, city text not null, state text not null);
-- create table shipping_methods (id uuid primary key default gen_random_uuid(), name text not null, states text[] not null default '{}', fee_kobo integer not null check (fee_kobo >= 0), active boolean not null default true);
-- create table discount_codes (id uuid primary key default gen_random_uuid(), code text not null unique, kind text not null check (kind in ('percent','fixed')),
--   value integer not null check (value > 0), max_uses integer, used integer not null default 0, starts_at timestamptz, ends_at timestamptz, active boolean not null default true,
--   check (kind <> 'percent' or value <= 100));
-- create table orders (id uuid primary key default gen_random_uuid(), number bigint generated always as identity unique, user_id uuid references auth.users on delete set null,
--   email text not null, phone text not null, shipping_address jsonb not null,
--   status text not null default 'pending_payment' check (status in ('pending_payment','paid','processing','shipped','delivered','cancelled','refunded')),
--   subtotal_kobo integer not null check (subtotal_kobo >= 0), discount_kobo integer not null default 0 check (discount_kobo >= 0),
--   shipping_kobo integer not null default 0 check (shipping_kobo >= 0), total_kobo integer not null check (total_kobo >= 0),
--   discount_code_id uuid references discount_codes, tracking_number text, created_at timestamptz not null default now());
-- create table order_items (id uuid primary key default gen_random_uuid(), order_id uuid not null references orders on delete cascade,
--   variant_id uuid references product_variants on delete set null, name text not null, label text not null,
--   unit_price_kobo integer not null check (unit_price_kobo >= 0), quantity integer not null check (quantity > 0));
-- create table payments (id uuid primary key default gen_random_uuid(), order_id uuid not null references orders, provider text not null default 'paystack',
--   reference text not null unique, amount_kobo integer not null check (amount_kobo >= 0), currency text not null default 'NGN',
--   status text not null default 'pending' check (status in ('pending','success','failed','refunded')), created_at timestamptz not null default now());
-- create table wishlists (id uuid primary key default gen_random_uuid(), user_id uuid not null unique default auth.uid() references auth.users on delete cascade);
-- create table wishlist_items (wishlist_id uuid references wishlists on delete cascade, product_id uuid references products on delete cascade, primary key (wishlist_id, product_id));
-- create table reviews (id uuid primary key default gen_random_uuid(), product_id uuid not null references products on delete cascade,
--   user_id uuid not null default auth.uid() references auth.users on delete cascade, order_item_id uuid not null unique references order_items on delete cascade,
--   rating integer not null check (rating between 1 and 5), body text not null default '', status text not null default 'pending' check (status in ('pending','approved','rejected')));
-- create table inventory_movements (id uuid primary key default gen_random_uuid(), variant_id uuid not null references product_variants on delete cascade,
--   change integer not null, reason text not null, order_id uuid references orders, created_at timestamptz not null default now());
-- create table store_settings (id integer primary key default 1 check (id = 1), brand jsonb not null default '{}', homepage jsonb not null default '{}');
-- create table newsletter_subscribers (id uuid primary key default gen_random_uuid(), email text not null unique, consented_at timestamptz not null default now(), unsubscribed_at timestamptz);
-- insert into store_settings default values;

-- create index on products (category_id);
-- create index on product_variants (product_id);
-- create index on product_images (product_id);
-- create index on orders (user_id);
-- create index on orders (created_at);
-- create index on order_items (order_id);
-- create index on payments (order_id);
-- create index on addresses (user_id);
-- create index on inventory_movements (variant_id);
