import { useSyncExternalStore } from 'react'
import { supabase } from './supabase'

let snapshot = { products: [], status: 'loading', error: null }
const listeners = new Set()
const emit = (next) => {
  snapshot = { ...snapshot, ...next }
  listeners.forEach((listener) => listener())
}
const subscribe = (listener) => { listeners.add(listener); return () => listeners.delete(listener) }
const getSnapshot = () => snapshot

export function useCatalog() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export async function loadCatalog() {
  emit({ status: 'loading', error: null, products: [] })
  if (!supabase) {
    emit({ status: 'error', error: 'The product catalogue is not connected to Supabase.', products: [] })
    return
  }
  let data, error
  try {
    const result = await supabase.from('products')
      .select('id, slug, name, description, created_at, categories(name), product_variants(id, label, sku, price_kobo, sale_price_kobo, stock), product_images(path, position, variant_id)')
      .eq('published', true).order('created_at', { ascending: false })
    data = result.data
    error = result.error
  } catch (cause) {
    console.error('Unable to reach the Supabase product catalogue:', cause)
    emit({ status: 'error', error: 'We couldn’t connect to the catalogue. Please try again.', products: [] })
    return
  }
  if (error) {
    console.error('Unable to load the Supabase product catalogue:', error)
    emit({ status: 'error', error: 'We couldn’t load the catalogue. Please try again.', products: [] })
    return
  }
  const products = (data ?? []).filter((p) => (p.product_variants ?? []).length > 0).map((p) => {
    const imageUrl = (image) => supabase.storage.from('products').getPublicUrl(image.path).data.publicUrl
    const images = (p.product_images ?? []).filter((image) => !image.variant_id).sort((a, b) => a.position - b.position).map(imageUrl)
    return {
      id: p.id, slug: p.slug, name: p.name, description: p.description ?? '', createdAt: p.created_at,
      category: p.categories?.name ?? 'Accessories', image: images[0] ?? (p.product_images?.[0] ? imageUrl(p.product_images[0]) : ''), images,
      variants: [...p.product_variants].sort((a, b) => String(a.sku ?? '').localeCompare(String(b.sku ?? ''), undefined, { numeric: true })).map((variant) => ({
        id: variant.id, label: variant.label, stock: variant.stock, price: variant.sale_price_kobo ?? variant.price_kobo,
        images: (p.product_images ?? []).filter((image) => image.variant_id === variant.id).sort((a, b) => a.position - b.position).map(imageUrl),
      })),
    }
  })
  emit({ products, status: 'ready', error: null })
}

export const getProducts = () => snapshot.products
export const getProduct = (slug) => snapshot.products.find((product) => product.slug === slug)
export const getCategories = () => [...new Set(snapshot.products.map((product) => product.category))]
export const getVariant = (id) => {
  for (const product of snapshot.products) {
    const variant = product.variants.find((variant) => variant.id === id)
    if (variant) return { product, variant }
  }
}
