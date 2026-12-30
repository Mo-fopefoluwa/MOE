import { useEffect, useState } from 'react'
import Jewel from './Jewel'

export default function ProductImage({ product, className = '' }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setLoaded(false)
    setFailed(false)
  }, [product.image])

  if (!product.image || failed) {
    return (
      <div role="img" aria-label={`Illustration of ${product.name}`} className={`stage grid aspect-[4/5] w-full place-items-center overflow-hidden ${className}`}>
        <Jewel slug={product.slug} className="w-4/5 drop-shadow-lg transition duration-700 group-hover:scale-110 group-hover:-rotate-6" />
      </div>
    )
  }

  return (
    <div className={`relative aspect-[4/5] w-full overflow-hidden bg-blush ${className}`}>
      {!loaded && <div aria-hidden="true" className="absolute inset-0 animate-pulse bg-gradient-to-br from-blush via-rose/50 to-blush" />}
      <img src={product.image} alt={product.name} loading="lazy" onLoad={() => setLoaded(true)} onError={() => setFailed(true)}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`} />
    </div>
  )
}
