import { useCatalog } from '../services/catalog'
import { ProductCardSkeleton } from '../components/ProductCard'
import { Link } from 'react-router'
import CartLines from '../components/CartLines'
import ProductCard from '../components/ProductCard'
import { useShop } from '../features/cart/store'
import { getProducts } from '../services/catalog'

export const Bag = () => <div className="wrap mt-10 max-w-2xl"><h1 className="text-5xl">Your bag</h1><CartLines /></div>

export function Wishlist() {
  const wishlist = useShop((s) => s.wishlist)
  const { status } = useCatalog()
  const list = getProducts().filter((p) => wishlist.includes(p.slug))
  return (
    <div className="wrap mt-10"><h1 className="mb-6 text-5xl">Saved pieces</h1>
      {status === 'loading' ? <div className="grid-products">{[0, 1, 2, 3].map((i) => <ProductCardSkeleton key={i} />)}</div> : list.length ? <div className="grid-products">{list.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
        : <p>Nothing saved yet. Tap a heart in the <Link to="/shop" className="underline">shop</Link>.</p>}
    </div>
  )
}
