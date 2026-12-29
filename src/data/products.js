// Sample data only. Prices are in kobo.
const make = (slug, name, category, price, options, description, extra = {}) => ({
  slug, name, category, description, image: '',
  variants: options.map(([label, stock]) => ({ id: `${slug}:${label}`, label, price, stock })), ...extra,
})
export const products = [
  make('luna-hoops', 'Luna hoops', 'Earrings', 1850000, [['Gold tone', 8], ['Silver tone', 3]], 'Rounded everyday hoops.', { isNew: true, best: true }),
  make('pearl-drops', 'Pearl drop earrings', 'Earrings', 2200000, [['One size', 5]], 'Faux pearl drops on a slim hook.', { isNew: true }),
  make('ribbon-pendant', 'Ribbon pendant', 'Necklaces', 2600000, [['40 cm', 6], ['45 cm', 0]], 'A small bow on a fine chain.', { best: true }),
  make('layer-chain', 'Layering chain set', 'Necklaces', 3400000, [['Gold tone', 4]], 'Two chains made to be worn together.', { isNew: true }),
  make('stack-rings', 'Stacking ring set', 'Rings', 1500000, [['Size 6', 7], ['Size 7', 2], ['Size 8', 0]], 'Three slim bands.', { best: true }),
  make('signet', 'Oval signet ring', 'Rings', 1900000, [['Size 7', 5]], 'A smooth oval face with a soft shine.'),
  make('tennis-bracelet', 'Crystal line bracelet', 'Bracelets', 2900000, [['17 cm', 3]], 'A continuous line of clear stones.', { best: true }),
  make('silk-scrunchie', 'Satin scrunchie trio', 'Accessories', 800000, [['Blush mix', 12]], 'Three satin hair ties.', { isNew: true }),
  make(
  'gift-box',
  'Luxury gift box',
  'Accessories',
  500000,
  [['Standard', 50]],
  'A beautiful gift box for your jewellery.'
),
]
