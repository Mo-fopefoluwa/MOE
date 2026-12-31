import { useEffect } from 'react'
import { useAuth } from '../auth/AuthProvider'
import { supabase } from '../../services/supabase'
import { useShop } from '../cart/store'
import { getProduct, getProducts } from '../../services/catalog'
import { toast } from '../../components/Toast'

export default function WishlistSync() {
  const { user } = useAuth()
  useEffect(() => {
    if (!user) return
    let stop, cancelled = false
    const sync = async () => {
      await supabase.from('wishlists').upsert({ user_id: user.id }, { onConflict: 'user_id', ignoreDuplicates: true })
      const { data: list, error } = await supabase.from('wishlists').select('id, wishlist_items(product_id)').eq('user_id', user.id).single()
      if (error || cancelled) return error && toast(`Wishlist error: ${error.message}`)
      const saved = new Set(list.wishlist_items.map((i) => i.product_id))
      const slugs = getProducts().filter((p) => saved.has(p.id)).map((p) => p.slug)
      const push = async (now, before) => {
        const ids = (a, b) => a.filter((s) => !b.includes(s)).map((s) => getProduct(s)?.id).filter(Boolean)
        const add = ids(now, before), drop = ids(before, now)
        if (add.length) await supabase.from('wishlist_items').upsert(add.map((product_id) => ({ wishlist_id: list.id, product_id })), { ignoreDuplicates: true })
        if (drop.length) await supabase.from('wishlist_items').delete().eq('wishlist_id', list.id).in('product_id', drop)
      }
      const merged = [...new Set([...useShop.getState().wishlist, ...slugs])]
      useShop.setState({ wishlist: merged })
      await push(merged, slugs)
      stop = useShop.subscribe((s, prev) => { if (s.wishlist !== prev.wishlist) push(s.wishlist, prev.wishlist) })
    }
    sync()
    return () => { cancelled = true; stop?.(); useShop.setState({ wishlist: [] }) }
  }, [user?.id])
  return null
}
