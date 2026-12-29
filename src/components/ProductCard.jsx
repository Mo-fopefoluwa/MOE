import { useState } from 'react'
import { Link } from 'react-router'
import { Heart } from 'lucide-react'
import { motion } from 'motion/react'
import ProductImage from './ProductImage'
import QuickView from './QuickView'
import { FadeUp } from './motion'
import { useShop } from '../features/cart/store'
import { money } from '../utils/money'

export default function ProductCard({ product, index = 0 }) {
  const saved = useShop((s) => s.wishlist.includes(product.slug))
  const toggle = useShop((s) => s.toggleWish)
  const [quick, setQuick] = useState(false)
  return (
    <FadeUp delay={(index % 4) * 0.1}>
      <article className="group relative transition duration-500 hover:-translate-y-2">
        <Link to={`/product/${product.slug}`} className="block">
          <div className="shine relative overflow-hidden rounded-t-full rounded-b-soft"><ProductImage product={product} /></div>
          <h3 className="mt-3 text-center text-xl">{product.name}</h3>
          <p className="text-center text-sm text-mauve-ink">{money(product.variants[0].price)}</p>
        </Link>
        <button onClick={() => setQuick(true)} className="mx-auto block min-h-11 text-sm underline decoration-gold underline-offset-4">Quick view</button>
        {quick && <QuickView product={product} onClose={() => setQuick(false)} />}
        <motion.button key={String(saved)} initial={{ scale: saved ? 1.6 : 1 }} animate={{ scale: 1 }} whileTap={{ scale: 0.7 }} transition={{ type: 'spring', stiffness: 400, damping: 12 }}
          onClick={() => toggle(product.slug)} aria-pressed={saved} aria-label={`Save ${product.name}`} className="absolute bottom-24 right-2 grid size-11 place-items-center rounded-full bg-ivory shadow">
          <Heart size={18} className={saved ? 'fill-mauve text-mauve' : ''} />
        </motion.button>
      </article>
    </FadeUp>
  )
}
