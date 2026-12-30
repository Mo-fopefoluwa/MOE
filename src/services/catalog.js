// The only file that knows where products come from: Supabase, or sample data without it.
import { products as sample } from '../data/products'
import { supabase } from './supabase'

let list = sample

export async function loadCatalog() {
  if (!supabase) return
  const { data, error } = await supabase.from('products')
    .select('slug, name, description, categories(name), product_variants(id, label, sku, price_kobo, sale_price_kobo, stock), product_images(path, position, variant_id)')
    .eq('published', true).order('created_at', { ascending: false })
  if (error) return console.warn('Showing sample products:', error.message)
  list = data.filter((p) => p.product_variants.length).map((p) => {
    const extra = sample.find((s) => s.slug === p.slug)
    const imageUrl = (i) => supabase.storage.from('products').getPublicUrl(i.path).data.publicUrl
    const images = p.product_images.filter((i) => !i.variant_id).sort((a, b) => b.position - a.position).map(imageUrl)
    return {
      slug: p.slug, name: p.name, description: p.description, category: p.categories?.name ?? 'Accessories',
      image: images[0] ?? '', images: images.length ? images : undefined,
      isNew: extra ? extra.isNew : true, best: extra?.best,
      variants: p.product_variants.sort((a, b) => a.sku.localeCompare(b.sku, undefined, { numeric: true }))
        .map((v) => ({ id: v.id, label: v.label, stock: v.stock, price: v.sale_price_kobo ?? v.price_kobo,
          images: p.product_images.filter((i) => i.variant_id === v.id).sort((a, b) => b.position - a.position).map(imageUrl) })),
    }
  })
}
export const getProducts = () => list
export const getProduct = (slug) => list.find((p) => p.slug === slug)
export const getCategories = () => [...new Set(list.map((p) => p.category))]
export const getVariant = (id) => {
  for (const product of list) {
    const variant = product.variants.find((v) => v.id === id)
    if (variant) return { product, variant }
  }
}
