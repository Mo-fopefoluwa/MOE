import { Link } from 'react-router'
import CartLines from '../components/CartLines'
import ProductCard from '../components/ProductCard'
import { ProductGridSkeleton } from '../components/ProductCardSkeleton'
import { useShop } from '../features/cart/store'
import { getProducts, loadCatalog, useCatalog } from '../services/catalog'

export const Bag = () => <div className="wrap mt-10 max-w-2xl"><h1 className="text-5xl">Your bag</h1><CartLines /></div>

export function Wishlist() {
  const wishlist = useShop((s) => s.wishlist)
  const { status, error } = useCatalog()
  const list = getProducts().filter((product) => wishlist.includes(product.slug))
  return (
    <div className="wrap mt-10"><h1 className="mb-6 text-5xl">Saved pieces</h1>
      {status === 'loading' ? <ProductGridSkeleton count={4} />
        : status === 'error' ? <div className="rounded-2xl bg-blush p-8 text-center"><p role="alert">Saved products could not load: {error}</p><button onClick={() => loadCatalog({ force: true })} className="btn mt-4">Try again</button></div>
          : list.length ? <div className="grid-products">{list.map((product) => <ProductCard key={product.slug} product={product} />)}</div>
            : <p>Nothing saved yet. Tap a heart in the <Link to="/shop" className="underline">shop</Link>.</p>}
    </div>
  )
}
