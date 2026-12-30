import Photos from '../../components/admin/Photos'
import { addressesOf, ordersOf, photosOf, remove, removeFiles } from '../../services/admin'
import { money } from '../../utils/money'

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const t = (name, label, extra) => ({ name, label, ...extra })
const req = { required: true }
const yes = (v) => (v ? 'Yes' : 'No')
const date = (v) => (v ? new Date(v).toLocaleDateString('en-NG') : '')
const slugged = (v) => ({ ...v, slug: v.slug || slugify(v.name) })
const named = { columns: [['Name', (r) => r.name], ['Slug', (r) => r.slug]], fields: [t('name', 'Name', req), t('slug', 'Web address name (blank = automatic)')], prepare: slugged, create: true, remove: true, order: 'name' }

export const sections = {
  products: { title: 'Products', table: 'products', select: '*, categories(name), product_variants(stock)', order: 'created_at', ascending: false, lookups: { categories: 'categories' }, create: true, extra: Photos,
    columns: [['Name', (r) => r.name], ['Category', (r) => r.categories?.name ?? 'None'], ['Stock', (r) => r.product_variants?.reduce((a, v) => a + v.stock, 0) ?? 0], ['Live', (r) => yes(r.published)]],
    fields: [t('name', 'Name', req), t('slug', 'Web address name (blank = automatic)'), t('category_id', 'Category', { type: 'select', options: (l) => (l.categories ?? []).map((c) => [c.id, c.name]) }),
      t('description', 'Description', { type: 'area' }), t('care', 'Care instructions', { type: 'area' }), t('published', 'Show in shop (needs a variant)', { type: 'check' })],
    prepare: slugged,
    remove: async (row) => { const photos = await photosOf(row.id); await remove('products', row.id); await removeFiles(photos.map((p) => p.path)) } },
  variants: { title: 'Variants and stock', table: 'product_variants', select: '*, products(name)', order: 'sku', lookups: { products: 'products' }, create: true, remove: true,
    columns: [['Product', (r) => r.products?.name ?? ''], ['Option', (r) => r.label], ['SKU', (r) => r.sku], ['Price', (r) => money(r.price_kobo)], ['Stock', (r) => r.stock], ['Alert', (r) => (r.stock === 0 ? 'Out' : r.stock <= r.low_stock_at ? 'Low' : '')]],
    fields: [t('product_id', 'Product', { type: 'select', required: true, options: (l) => (l.products ?? []).map((p) => [p.id, p.name]) }), t('label', 'Option (size, colour)', req), t('sku', 'SKU (blank = automatic)'),
      t('price_kobo', 'Price in ₦', { type: 'money', required: true }), t('sale_price_kobo', 'Sale price in ₦ (optional)', { type: 'money' }), t('stock', 'Stock', { type: 'number', required: true }), t('low_stock_at', 'Low-stock alert at', { type: 'number', required: true })],
    prepare: (v) => ({ ...v, sku: v.sku || `SKU-${Date.now().toString(36).toUpperCase()}` }) },
  categories: { title: 'Categories', table: 'categories', ...named },
  collections: { title: 'Collections', table: 'collections', ...named, fields: [...named.fields, t('published', 'Published', { type: 'check' })] },
  orders: { title: 'Orders', table: 'orders', select: '*, order_items(*), payments(*)', order: 'created_at', ascending: false,
    columns: [['Order', (r) => `#${r.number}`], ['Email', (r) => r.email], ['Status', (r) => r.status], ['Total', (r) => money(r.total_kobo)], ['Date', (r) => date(r.created_at)]],
    detail: async (r) => [`Phone: ${r.phone}`, `Deliver to: ${Object.values(r.shipping_address).join(', ')}`, ...r.order_items.map((i) => `${i.quantity} × ${i.name} (${i.label}) at ${money(i.unit_price_kobo)}`), ...r.payments.map((p) => `Payment ${p.reference}: ${p.status}, ${money(p.amount_kobo)}`)] },
  customers: { title: 'Customers', table: 'profiles', order: 'created_at', ascending: false,
    columns: [['Name', (r) => r.full_name ?? 'No name'], ['Phone', (r) => r.phone ?? ''], ['Joined', (r) => date(r.created_at)]],
    detail: async (r) => { const [a, o] = await Promise.all([addressesOf(r.id), ordersOf(r.id)]); return [...a.map((x) => `Address: ${x.recipient}, ${x.street}, ${x.city}, ${x.state}. ${x.phone}`), ...o.map((x) => `Order #${x.number}: ${x.status}, ${money(x.total_kobo)}`), `${a.length} saved addresses, ${o.length} orders`] } },
  discounts: { title: 'Discount codes', table: 'discount_codes', order: 'code', create: true, remove: true,
    columns: [['Code', (r) => r.code], ['Value', (r) => (r.kind === 'percent' ? `${r.value}%` : money(r.value))], ['Used', (r) => r.used], ['Active', (r) => yes(r.active)]],
    fields: [t('code', 'Code', req), t('kind', 'Type', { type: 'select', required: true, options: () => [['percent', 'Percent'], ['fixed', 'Fixed amount']] }), t('value', 'Value (percent, or kobo for fixed: ₦1 = 100)', { type: 'number', required: true }),
      t('max_uses', 'Maximum uses', { type: 'number' }), t('starts_at', 'Starts', { type: 'date' }), t('ends_at', 'Ends at the start of', { type: 'date' }), t('active', 'Active', { type: 'check' })],
    prepare: (v) => ({ ...v, code: v.code.trim().toUpperCase() }) },
  shipping: { title: 'Shipping methods', table: 'shipping_methods', order: 'name', create: true, remove: true,
    columns: [['Name', (r) => r.name], ['States', (r) => r.states.join(', ')], ['Fee', (r) => money(r.fee_kobo)], ['Active', (r) => yes(r.active)]],
    fields: [t('name', 'Name', req), t('states', 'States, separated by commas', { type: 'list' }), t('fee_kobo', 'Fee in ₦', { type: 'money', required: true }), t('active', 'Active', { type: 'check' })] },
  reviews: { title: 'Reviews', table: 'reviews', select: '*, products(name)',
    columns: [['Product', (r) => r.products?.name ?? ''], ['Rating', (r) => `${r.rating}/5`], ['Review', (r) => r.body], ['Status', (r) => r.status]],
    fields: [t('status', 'Status', { type: 'select', required: true, options: () => [['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected']] })] },
  subscribers: { title: 'Subscribers', table: 'newsletter_subscribers', order: 'consented_at', ascending: false,
    columns: [['Email', (r) => r.email], ['Joined', (r) => date(r.consented_at)], ['Unsubscribed', (r) => date(r.unsubscribed_at)]] },
}
