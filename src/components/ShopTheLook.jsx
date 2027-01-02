import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import ProductImage from './ProductImage'
import { useCatalog } from '../services/catalog'
import { money } from '../utils/money'

export default function ShopTheLook() {
  const { products, status } = useCatalog()
  // Pieces with photos first
  const items = [...products].sort((a, b) => Number(!!b.image) - Number(!!a.image)).slice(0, 3)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const still = useReducedMotion()
  useEffect(() => {
    if (still || paused || items.length < 2) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % items.length), 4000)
    return () => clearInterval(timer)
  }, [items.length, paused, still])
  const product = items[index] ?? items[0]
  if (status !== 'ready' || !product) return null

  return (
    <section className="wrap mt-24" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-4xl uppercase leading-none md:text-7xl">Shop the look</h2>
        <Link to="/shop" className="link-line">View all ↗</Link>
      </div>
      <div className="grid gap-4 md:grid-cols-[1.3fr_1fr]">
        <div className="relative overflow-hidden rounded-[2rem] bg-blush">
          <AnimatePresence mode="wait"><motion.div key={product.slug} initial={{ opacity: 0, scale: 1.12 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            <ProductImage product={product} className="max-h-[36rem]" /></motion.div></AnimatePresence>
          <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-3xl bg-white/85 p-4 backdrop-blur">
            <div className="min-w-0"><p className="truncate font-display">{product.name}</p><p className="text-sm">{money(product.variants[0].price)}</p></div>
            <Link to={`/product/${product.slug}`} className="btn shrink-0">Shop it</Link>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 md:grid-cols-1">{items.map((item, i) => (
          <button key={item.slug} onClick={() => { setIndex(i); setPaused(true) }} aria-pressed={item.slug === product.slug}
            className={`flex flex-col items-center gap-3 rounded-3xl border-2 p-3 text-center transition md:flex-row md:text-left ${item.slug === product.slug ? 'border-mauve bg-white shadow-lg' : 'border-transparent bg-white/60 hover:-translate-y-1'}`}>
            <span className="block w-full overflow-hidden rounded-2xl md:w-24"><ProductImage product={item} /></span>
            <span className="min-w-0"><span className="block text-sm font-medium">{item.name}</span><span className="block text-xs text-mauve-ink">{money(item.variants[0].price)}</span></span>
          </button>))}</div>
      </div>
    </section>
  )
}
