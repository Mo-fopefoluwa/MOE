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
      <article className="group relative rounded-2xl bg-rose/60 p-2 transition duration-500 hover:-translate-y-2 hover:shadow-2xl">
        <Link to={`/product/${product.slug}`} className="block text-center">
          <div className="shine relative overflow-hidden rounded-xl"><ProductImage product={product} /></div>
          <h3 className="mt-3 text-sm">{product.name}</h3>
          <p className="text-sm">{money(product.variants[0].price)}</p>
        </Link>
        <button onClick={() => setQuick(true)} className="mx-auto mt-1 block min-h-11 rounded-full bg-white px-5 text-xs transition hover:bg-espresso hover:text-ivory">Quick view</button>
        {quick && <QuickView product={product} onClose={() => setQuick(false)} />}
        <motion.button key={String(saved)} initial={{ scale: saved ? 1.6 : 1 }} animate={{ scale: 1 }} whileTap={{ scale: 0.7 }} onClick={() => toggle(product.slug)} aria-pressed={saved} aria-label={`Save ${product.name}`}
          className="absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-white/80"><Heart size={18} className={saved ? 'fill-mauve text-mauve' : ''} /></motion.button>
      </article>
    </FadeUp>
  )
}
