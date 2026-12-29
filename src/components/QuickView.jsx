import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import BuyBox from './BuyBox'

export default function QuickView({ product, onClose }) {
  const ref = useRef(null)
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])
  return (
    <dialog ref={ref} onClose={onClose} aria-label={product.name} className="m-auto w-[min(92vw,28rem)] bg-ivory p-6 text-espresso">
      <button onClick={() => ref.current.close()} className="float-right min-h-11 underline">Close</button>
      <h2 className="text-3xl">{product.name}</h2>
      <BuyBox product={product} onAdded={() => ref.current.close()} />
      <Link to={`/product/${product.slug}`} onClick={onClose} className="mt-4 block underline">View full details</Link>
    </dialog>
  )
}
