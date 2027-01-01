import { useSyncExternalStore } from 'react'
import { supabase } from './supabase'

let snapshot = { products: [], status: 'loading', error: null }
let request = null
const listeners = new Set()

const publish = (next) => {
  snapshot = { ...snapshot, ...next }
  listeners.forEach((listener) => listener())
}
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const getSnapshot = () => snapshot

export function useCatalog() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export async function loadCatalog({ force = false } = {}) {
  if (request && !force) return request
  if (!force && snapshot.status === 'ready') return snapshot.products

  if (!supabase) {
    const error = 'Supabase is not configured. Check the VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY environment variables.'
    publish({ products: [], status: 'error', error })
    return []
  }

  publish({ products: [], status: 'loading', error: null })
  request = (async () => {
    const { data, error } = await supabase.from('products')
      .select('slug, name, description, created_at, categories(name), product_variants(id, label, sku, price_kobo, sale_price_kobo, stock), product_images(path, position, variant_id)')
      .eq('published', true)
      .order('created_at', { ascending: false })

    if (error) throw error

    const products = (data ?? []).filter((product) => product.product_variants?.length).map((product, index) => {
      const variants = product.product_variants ?? []
      const photos = product.product_images ?? []
      const imageUrl = ({ path }) => supabase.storage.from('products').getPublicUrl(path).data.publicUrl
      const images = photos.filter((photo) => !photo.variant_id)
        .sort((a, b) => b.position - a.position).map(imageUrl)

      return {
        slug: product.slug,
        name: product.name,
        description: product.description,
        category: product.categories?.name ?? 'Accessories',
        image: images[0] ?? '',
        images: images.length ? images : undefined,
        isNew: index < 4,
        best: false,
        variants: [...variants].sort((a, b) => a.sku.localeCompare(b.sku, undefined, { numeric: true }))
          .map((variant) => ({
            id: variant.id,
            label: variant.label,
            stock: variant.stock,
            price: variant.sale_price_kobo ?? variant.price_kobo,
            images: photos.filter((photo) => photo.variant_id === variant.id)
              .sort((a, b) => b.position - a.position).map(imageUrl),
          })),
      }
    })

    publish({ products, status: 'ready', error: null })
    return products
  })().catch((error) => {
    const message = error?.message ?? 'Unable to load products from Supabase.'
    publish({ products: [], status: 'error', error: message })
    return []
  }).finally(() => { request = null })

  return request
}

export const getProducts = () => snapshot.products
export const getProduct = (slug) => snapshot.products.find((product) => product.slug === slug)
export const getCategories = () => [...new Set(snapshot.products.map((product) => product.category))]
export const getVariant = (id) => {
  for (const product of snapshot.products) {
    const variant = product.variants.find((item) => item.id === id)
    if (variant) return { product, variant }
  }
}
