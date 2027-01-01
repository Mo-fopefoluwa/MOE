import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import ProductImage from './ProductImage'

const views = [['Full view', ''], ['Close up', 'scale-150'], ['Tilted', '-rotate-12 scale-110']]

// Add `images: ['/a.jpg', '/b.jpg']` to a product to use real photos.
export default function Gallery({ product, variant }) {
  const photos = variant?.images?.length ? variant.images : product.images
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState(false)
  const activeIndex = Math.min(index, (photos?.length ?? views.length) - 1)
  const frame = (i) => <div className="overflow-hidden"><ProductImage product={photos ? { ...product, image: photos[i] } : product} className={photos ? '' : views[i][1]} /></div>
  return (
    <div className="product-gallery self-start md:sticky md:top-24">
      <button onClick={() => setZoom(!zoom)} aria-pressed={zoom} aria-label="Zoom image" className="product-gallery-main">
        <AnimatePresence mode="wait"><motion.div key={activeIndex} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className={`transition duration-500 ${zoom ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in'}`}>{frame(activeIndex)}</div>
        </motion.div></AnimatePresence>
        <span className="product-gallery-hint">Tap to {zoom ? 'zoom out' : 'zoom in'}</span>
      </button>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {(photos ?? views).map((_, i) => (
          <button key={i} onClick={() => { setIndex(i); setZoom(false) }} aria-label={`View image ${i + 1}`} aria-pressed={i === activeIndex}
            className={`product-gallery-thumb ${i === activeIndex ? 'is-active' : ''}`}>{frame(i)}</button>
        ))}
      </div>
    </div>
  )
}
