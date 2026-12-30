import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { X } from 'lucide-react'
import BuyBox from './BuyBox'
import Gallery from './Gallery'

export default function QuickView({ product, onClose }) {
  const ref = useRef(null)
  const [variant, setVariant] = useState(() => product.variants.find((v) => v.stock > 0) ?? product.variants[0])

  useEffect(() => {
    setVariant(product.variants.find((v) => v.stock > 0) ?? product.variants[0])
  }, [product])

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
  }, [])

  return (
    <dialog ref={ref} onClose={onClose} aria-label={product.name}
      className="m-auto max-h-[92dvh] w-[min(94vw,64rem)] overflow-y-auto rounded-soft bg-ivory p-0 text-espresso shadow-2xl backdrop:bg-espresso/50">
      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-rose/70 bg-ivory/95 px-5 py-4 backdrop-blur">
        <p className="text-xs uppercase tracking-[0.24em] text-mauve-ink">A closer look</p>
        <button type="button" onClick={() => ref.current.close()} aria-label="Close quick view" className="grid size-10 place-items-center rounded-full border border-rose transition hover:bg-rose/40"><X size={18} /></button>
      </div>
      <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-2 md:gap-9">
        <div className="min-w-0"><Gallery product={product} variant={variant} /></div>
        <div className="flex min-w-0 flex-col justify-center py-1 md:py-5">
          <p className="text-xs uppercase tracking-[0.2em] text-mauve-ink">{product.category}</p>
          <h2 className="mt-2 font-serif text-3xl leading-tight sm:text-4xl">{product.name}</h2>
          {product.description && <p className="mt-3 text-sm leading-6 text-espresso/75">{product.description}</p>}
          <div className="mt-5 border-t border-rose/70 pt-4"><BuyBox product={product} variant={variant} onVariantChange={setVariant} onAdded={() => ref.current.close()} /></div>
          <Link to={'/product/' + product.slug} onClick={() => ref.current.close()} className="mt-5 inline-flex min-h-11 items-center text-sm underline underline-offset-4">View full details</Link>
        </div>
      </div>
    </dialog>
  )
}
