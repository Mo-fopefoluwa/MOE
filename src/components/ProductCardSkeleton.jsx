export default function ProductCardSkeleton() {
  return (
    <article aria-hidden="true" className="group relative rounded-2xl bg-rose/60 p-2">
      <div className="skeleton-shimmer aspect-[4/5] overflow-hidden rounded-xl bg-blush" />
      <div className="mx-auto mt-4 h-3 w-3/5 rounded-full skeleton-shimmer bg-rose/70" />
      <div className="mx-auto mt-2 h-3 w-2/5 rounded-full skeleton-shimmer bg-rose/50" />
      <div className="mx-auto mt-3 h-11 w-28 rounded-full skeleton-shimmer bg-white/80" />
      <span className="absolute right-3 top-3 size-11 rounded-full skeleton-shimmer bg-white/80" />
    </article>
  )
}

export function ProductGridSkeleton({ count = 4 }) {
  return (
    <div className="grid-products" role="status" aria-label="Loading products">
      {Array.from({ length: count }, (_, index) => <ProductCardSkeleton key={index} />)}
    </div>
  )
}
