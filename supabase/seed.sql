

-- seed.sql
-- Development sample data only

insert into categories (name, slug) values
  ('Earrings', 'earrings'),
  ('Necklaces', 'necklaces'),
  ('Rings', 'rings'),
  ('Bracelets', 'bracelets'),
  ('Accessories', 'accessories')
on conflict (slug) do update
set name = excluded.name;

insert into products (
  category_id, name, slug, description, published
)
select c.id, p.name, p.slug, p.description, true
from (
  values
    ('Earrings', 'Luna hoops', 'luna-hoops', 'Rounded everyday hoops.'),
    ('Earrings', 'Pearl drop earrings', 'pearl-drops', 'Faux pearl drops on a slim hook.'),
    ('Necklaces', 'Ribbon pendant', 'ribbon-pendant', 'A small bow on a fine chain.'),
    ('Necklaces', 'Layering chain set', 'layer-chain', 'Two chains made to be worn together.'),
    ('Rings', 'Stacking ring set', 'stack-rings', 'Three slim bands.'),
    ('Rings', 'Oval signet ring', 'signet', 'A smooth oval face with a soft shine.'),
    ('Bracelets', 'Crystal line bracelet', 'tennis-bracelet', 'A continuous line of clear stones.'),
    ('Accessories', 'Satin scrunchie trio', 'silk-scrunchie', 'Three satin hair ties.')
) as p(category, name, slug, description)
join categories c on c.name = p.category
on conflict (slug) do update set
  category_id = excluded.category_id,
  name = excluded.name,
  description = excluded.description,
  published = excluded.published;

insert into product_variants (
  product_id, label, sku, price_kobo, stock
)
select p.id, v.label, v.sku, v.price_kobo, v.stock
from (
  values
    ('luna-hoops', 'Gold tone', 'luna-hoops-1', 1850000, 8),
    ('luna-hoops', 'Silver tone', 'luna-hoops-2', 1850000, 3),
    ('pearl-drops', 'One size', 'pearl-drops-1', 2200000, 5),
    ('ribbon-pendant', '40 cm', 'ribbon-pendant-1', 2600000, 6),
    ('ribbon-pendant', '45 cm', 'ribbon-pendant-2', 2600000, 0),
    ('layer-chain', 'Gold tone', 'layer-chain-1', 3400000, 4),
    ('stack-rings', 'Size 6', 'stack-rings-1', 1500000, 7),
    ('stack-rings', 'Size 7', 'stack-rings-2', 1500000, 2),
    ('stack-rings', 'Size 8', 'stack-rings-3', 1500000, 0),
    ('signet', 'Size 7', 'signet-1', 1900000, 5),
    ('tennis-bracelet', '17 cm', 'tennis-bracelet-1', 2900000, 3),
    ('silk-scrunchie', 'Blush mix', 'silk-scrunchie-1', 800000, 12)
) as v(slug, label, sku, price_kobo, stock)
join products p on p.slug = v.slug
on conflict (sku) do update set
  product_id = excluded.product_id,
  label = excluded.label,
  price_kobo = excluded.price_kobo,
  stock = excluded.stock;



-- -- Sample data for development only
-- insert into categories (name, slug) values ('Earrings', 'earrings');
-- insert into categories (name, slug) values ('Necklaces', 'necklaces');
-- insert into categories (name, slug) values ('Rings', 'rings');
-- insert into categories (name, slug) values ('Bracelets', 'bracelets');
-- insert into categories (name, slug) values ('Accessories', 'accessories');
-- insert into products (category_id, name, slug, description, published) select id, 'Luna hoops', 'luna-hoops', 'Rounded everyday hoops.', true from categories where name = 'Earrings';
-- insert into product_variants (product_id, label, sku, price_kobo, stock) select id, 'Gold tone', 'luna-hoops-1', 1850000, 8 from products where slug = 'luna-hoops';
-- insert into product_variants (product_id, label, sku, price_kobo, stock) select id, 'Silver tone', 'luna-hoops-2', 1850000, 3 from products where slug = 'luna-hoops';
-- insert into products (category_id, name, slug, description, published) select id, 'Pearl drop earrings', 'pearl-drops', 'Faux pearl drops on a slim hook.', true from categories where name = 'Earrings';
-- insert into product_variants (product_id, label, sku, price_kobo, stock) select id, 'One size', 'pearl-drops-1', 2200000, 5 from products where slug = 'pearl-drops';
-- insert into products (category_id, name, slug, description, published) select id, 'Ribbon pendant', 'ribbon-pendant', 'A small bow on a fine chain.', true from categories where name = 'Necklaces';
-- insert into product_variants (product_id, label, sku, price_kobo, stock) select id, '40 cm', 'ribbon-pendant-1', 2600000, 6 from products where slug = 'ribbon-pendant';
-- insert into product_variants (product_id, label, sku, price_kobo, stock) select id, '45 cm', 'ribbon-pendant-2', 2600000, 0 from products where slug = 'ribbon-pendant';
-- insert into products (category_id, name, slug, description, published) select id, 'Layering chain set', 'layer-chain', 'Two chains made to be worn together.', true from categories where name = 'Necklaces';
-- insert into product_variants (product_id, label, sku, price_kobo, stock) select id, 'Gold tone', 'layer-chain-1', 3400000, 4 from products where slug = 'layer-chain';
-- insert into products (category_id, name, slug, description, published) select id, 'Stacking ring set', 'stack-rings', 'Three slim bands.', true from categories where name = 'Rings';
-- insert into product_variants (product_id, label, sku, price_kobo, stock) select id, 'Size 6', 'stack-rings-1', 1500000, 7 from products where slug = 'stack-rings';
-- insert into product_variants (product_id, label, sku, price_kobo, stock) select id, 'Size 7', 'stack-rings-2', 1500000, 2 from products where slug = 'stack-rings';
-- insert into product_variants (product_id, label, sku, price_kobo, stock) select id, 'Size 8', 'stack-rings-3', 1500000, 0 from products where slug = 'stack-rings';
-- insert into products (category_id, name, slug, description, published) select id, 'Oval signet ring', 'signet', 'A smooth oval face with a soft shine.', true from categories where name = 'Rings';
-- insert into product_variants (product_id, label, sku, price_kobo, stock) select id, 'Size 7', 'signet-1', 1900000, 5 from products where slug = 'signet';
-- insert into products (category_id, name, slug, description, published) select id, 'Crystal line bracelet', 'tennis-bracelet', 'A continuous line of clear stones.', true from categories where name = 'Bracelets';
-- insert into product_variants (product_id, label, sku, price_kobo, stock) select id, '17 cm', 'tennis-bracelet-1', 2900000, 3 from products where slug = 'tennis-bracelet';
-- insert into products (category_id, name, slug, description, published) select id, 'Satin scrunchie trio', 'silk-scrunchie', 'Three satin hair ties.', true from categories where name = 'Accessories';
-- insert into product_variants (product_id, label, sku, price_kobo, stock) select id, 'Blush mix', 'silk-scrunchie-1', 800000, 12 from products where slug = 'silk-scrunchie';
