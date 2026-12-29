// The only file that knows where products come from. Phase 4 swaps this for Supabase.
import { products } from '../data/products'
export const getProducts = () => products
export const getProduct = (slug) => products.find((p) => p.slug === slug)
export const getCategories = () => [...new Set(products.map((p) => p.category))]
export const getVariant = (id) => {
  for (const product of products) {
    const variant = product.variants.find((v) => v.id === id)
    if (variant) return { product, variant }
  }
}
