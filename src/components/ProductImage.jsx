import { useEffect, useState } from 'react'
import Jewel from './Jewel'

export default function ProductImage({ product, className = '' }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [product.image])
  if (product.image && !failed) return <img src={product.image} alt={product.name} loading="lazy" onError={() => setFailed(true)} className={`aspect-[4/5] w-full object-cover ${className}`} />
  return (
    <div role="img" aria-label={`Illustration of ${product.name}`} className={`stage grid aspect-[4/5] w-full place-items-center overflow-hidden ${className}`}>
      <Jewel slug={product.slug} className="w-4/5 drop-shadow-lg transition duration-700 group-hover:scale-110 group-hover:-rotate-6" />
    </div>
  )
}
