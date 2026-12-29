import Jewel from './Jewel'
export default function ProductImage({ product, className = '' }) {
  if (product.image) return <img src={product.image} alt={product.name} loading="lazy" className={`aspect-[4/5] w-full object-cover ${className}`} />
  return (
    <div role="img" aria-label={`Illustration of ${product.name}`} className={`stage grid aspect-[4/5] w-full place-items-center overflow-hidden ${className}`}>
      <Jewel slug={product.slug} className="w-4/5 drop-shadow-lg transition duration-700 group-hover:scale-110 group-hover:-rotate-6" />
    </div>
  )
}
