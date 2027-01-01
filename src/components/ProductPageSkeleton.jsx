export default function ProductPageSkeleton() {
  return (
    <div className="wrap mt-6" role="status" aria-label="Loading product">
      <div className="mb-6 h-3 w-48 rounded-full skeleton-shimmer bg-rose/50" />
      <div className="grid gap-10 md:grid-cols-2">
        <div className="aspect-[4/5] rounded-2xl skeleton-shimmer bg-blush" />
        <div className="space-y-5 py-2">
          <div className="h-6 w-28 rounded-full skeleton-shimmer bg-rose/50" />
          <div className="h-12 w-4/5 rounded-full skeleton-shimmer bg-rose/60" />
          <div className="h-3 w-full rounded-full skeleton-shimmer bg-rose/40" />
          <div className="h-3 w-5/6 rounded-full skeleton-shimmer bg-rose/40" />
          <div className="h-3 w-2/3 rounded-full skeleton-shimmer bg-rose/40" />
          <div className="h-12 w-40 rounded-full skeleton-shimmer bg-rose/60" />
          <div className="h-14 w-full rounded-xl skeleton-shimmer bg-blush" />
          <div className="h-14 w-full rounded-xl skeleton-shimmer bg-blush" />
          <div className="h-14 w-full rounded-xl skeleton-shimmer bg-blush" />
        </div>
      </div>
    </div>
  )
}
