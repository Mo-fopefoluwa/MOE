import { useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import ProductImage from './ProductImage'
import { RevealText } from './motion'
import { useCatalog } from '../services/catalog'
import { money } from '../utils/money'

export default function ShopTheLook() {
  const { products, status } = useCatalog()
  const items = products.slice(0, 3)
  const [selectedSlug, setSelectedSlug] = useState('')
  const product = items.find((item) => item.slug === selectedSlug) ?? items[0]
  if (status !== 'ready' || !product) return null

  return (
    <section className="wrap mt-24 grid items-center gap-10 md:grid-cols-2">
      <div className="stage relative aspect-[4/5] overflow-hidden rounded-t-full">
        <AnimatePresence mode="wait"><motion.div key={product.slug} className="size-full" initial={{ opacity: 0, scale: 0.7, rotate: -10 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 1.2 }}>
          <ProductImage product={product} className="float size-full" /></motion.div></AnimatePresence>
      </div>
      <div><RevealText text="Shop the look" accent={1} className="text-5xl" />
        <div className="mt-6 flex gap-3">{items.map((item, index) => <button key={item.slug} onClick={() => setSelectedSlug(item.slug)} aria-pressed={item.slug === product.slug}
          className={'min-h-11 rounded-full border border-gold px-6 transition ' + (item.slug === product.slug ? 'bg-espresso text-ivory' : 'hover:bg-blush')}>{['Ear', 'Neck', 'Wrist'][index]}</button>)}</div>
        <div aria-live="polite"><h3 className="mt-8 text-3xl">{product.name}</h3><p>{money(product.variants[0].price)}</p>
          <Link to={'/product/' + product.slug} className="btn mt-5">View piece</Link></div></div>
    </section>
  )
}
