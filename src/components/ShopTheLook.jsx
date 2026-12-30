import { useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import Jewel from './Jewel'
import { RevealText } from './motion'
import { getProduct } from '../services/catalog'
import { money } from '../utils/money'

const spots = [['pearl-drops', 'Ear'], ['ribbon-pendant', 'Neck'], ['tennis-bracelet', 'Wrist']]

export default function ShopTheLook() {
  const [slug, setSlug] = useState(spots[0][0])
  const product = getProduct(slug)
  if (!product) return null
  return (
    <section className="wrap mt-24 grid items-center gap-10 md:grid-cols-2">
      <div className="stage relative aspect-[4/5] overflow-hidden rounded-t-full">
        <AnimatePresence mode="wait"><motion.div key={slug} className="size-full" initial={{ opacity: 0, scale: 0.7, rotate: -10 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 1.2 }}>
          <Jewel slug={slug} className="float size-full p-8" /></motion.div></AnimatePresence>
      </div>
      <div><RevealText text="Shop the look" accent={1} className="text-5xl" />
        <div className="mt-6 flex gap-3">{spots.map(([s, area]) => <button key={s} onClick={() => setSlug(s)} aria-pressed={s === slug}
          className={`min-h-11 rounded-full border border-gold px-6 transition ${s === slug ? 'bg-espresso text-ivory' : 'hover:bg-blush'}`}>{area}</button>)}</div>
        <div aria-live="polite"><h3 className="mt-8 text-3xl">{product.name}</h3><p>{money(product.variants[0].price)}</p>
          <Link to={`/product/${slug}`} className="btn mt-5">View piece</Link></div></div>
    </section>
  )
}
