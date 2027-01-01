const Bone = ({ className }) => <div className={`skeleton ${className}`} />
const times = (n) => Array.from({ length: n }, (_, i) => i)
const Wrap = ({ className = '', children }) => <div role="status" aria-label="Loading" className={className}>{children}</div>

export const TableSkeleton = ({ rows = 6 }) => <Wrap className="overflow-hidden rounded-3xl border-2 border-rose bg-white p-4">
  {times(rows).map((i) => <div key={i} className="grid grid-cols-4 gap-4 border-b border-blush py-4">{times(4).map((c) => <Bone key={c} className="h-4" />)}</div>)}</Wrap>

export const CardsSkeleton = ({ count = 4, height = 'h-36' }) => <Wrap className="grid gap-4 sm:grid-cols-2">{times(count).map((i) => <Bone key={i} className={`${height} !rounded-3xl`} />)}</Wrap>

export const PageSkeleton = () => <div className="wrap mt-10 space-y-5"><Bone className="h-28 !rounded-3xl" /><CardsSkeleton /></div>
