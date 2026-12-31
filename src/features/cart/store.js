import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getVariant } from '../../services/catalog'

const clamp = (id, qty) => Math.max(0, Math.min(qty, getVariant(id)?.variant.stock ?? 0))

export const useShop = create(persist((set, get) => ({
  items: {}, wishlist: [], cartOpen: false,
  setQty: (id, qty) => set(({ items }) => {
    const next = { ...items, [id]: clamp(id, qty) }
    if (!next[id]) delete next[id]
    return { items: next }
  }),
  add: (id, qty = 1) => { get().setQty(id, (get().items[id] ?? 0) + qty); set({ cartOpen: true }) },
  clearCart: () => set({ items: {} }),
  toggleWish: (slug) => set(({ wishlist }) => ({
    wishlist: wishlist.includes(slug) ? wishlist.filter((s) => s !== slug) : [...wishlist, slug],
  })),
  setCartOpen: (cartOpen) => set({ cartOpen }),
}), { name: 'shop-v1', partialize: ({ items, wishlist }) => ({ items, wishlist }) }))
