import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import ProductCard from './ProductCard'
import { ProductGridSkeleton } from './ProductCardSkeleton'

export default function Showcase({ tabs, loading = false, error = null, onRetry }) {
  const [tab, setTab] = useState(0)
  const [page, setPage] = useState(0)
  const items = tabs[tab][1]
  const pages = Math.max(1, Math.ceil(items.length / 4))
  const arrow = 'grid size-12 place-items-center rounded-full bg-white/70 text-xl transition hover:scale-110 hover:bg-white'

  return (
    <section className="bg-gradient-to-b from-gold to-rose py-16">
      <div className="wrap">
        <div className="mb-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 font-display uppercase">
          {tabs.map(([name], i) => (
            <button key={name} onClick={() => { setTab(i); setPage(0) }} aria-pressed={i === tab}
              className={`min-h-11 transition-all ${i === tab ? 'text-2xl font-extrabold md:text-4xl' : 'text-sm opacity-60'}`}>{name}</button>
          ))}
        </div>
        {loading ? <ProductGridSkeleton count={4} />
          : error ? <div className="rounded-2xl bg-ivory/70 p-8 text-center"><p role="alert">We couldn’t load the pieces just now. {error}</p><button onClick={onRetry} className="btn mt-4">Try again</button></div>
            : <>
              <AnimatePresence mode="wait">
                <motion.div key={`${tab}-${page}`} initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -80 }} className="grid-products">
                  {items.slice(page * 4, page * 4 + 4).map((product, i) => <ProductCard key={product.slug} product={product} index={i} />)}
                </motion.div>
              </AnimatePresence>
              {!items.length && <p className="text-center">{tab === 1 ? 'Our best sellers will appear here as sales come in.' : 'New pieces are on the way.'}</p>}
              {pages > 1 && <div className="mt-8 flex justify-center gap-4"><button aria-label="Previous" className={arrow} onClick={() => setPage((page + pages - 1) % pages)}>←</button><button aria-label="Next" className={arrow} onClick={() => setPage((page + 1) % pages)}>→</button></div>}
            </>}
      </div>
    </section>
  )
}
