import Gloss from '../components/Gloss'
import { useSearchParams } from 'react-router'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'
import { useCatalog } from '../services/catalog'

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const { products, status, error } = useCatalog()
  const q = params.get('q') ?? '', category = params.get('category') ?? '', sort = params.get('sort') ?? ''
  const update = (key, value) => setParams((p) => { value ? p.set(key, value) : p.delete(key); if (key !== 'page') p.delete('page'); return p }, { replace: true })
  const price = (p) => p.variants?.[0]?.price ?? 0
  const categories = [...new Set(products.map((p) => p.category))]
  const list = products.filter((p) => (!category || p.category === category) && p.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sort === 'low' ? price(a) - price(b) : sort === 'high' ? price(b) - price(a) : 0))
  const size = 6, pages = Math.ceil(list.length / size)
  const page = Math.min(Math.max(1, Number(params.get('page')) || 1), pages || 1)
  return (
    <div className="wrap mt-10">
      <header className="py-6 text-center"><h1><Gloss className="text-7xl md:text-9xl">Catalog</Gloss></h1><p className="text-sm">{'{ compose your everyday sparkle }'}</p></header>
      <div className="mt-4 flex flex-wrap justify-center gap-2">{['', ...categories].map((c) => <button key={c} onClick={() => update('category', c)} aria-pressed={c === category} className={'min-h-11 rounded-full px-5 text-sm transition hover:-translate-y-0.5 ' + (c === category ? 'bg-espresso text-ivory' : 'bg-white')}>{c || 'All'}</button>)}</div>
      <div className="my-6 flex flex-wrap gap-3">
        <input className="field" placeholder="Search pieces" aria-label="Search" value={q} onChange={(e) => update('q', e.target.value)} />
        <select className="field" aria-label="Category" value={category} onChange={(e) => update('category', e.target.value)}>
          <option value="">All categories</option>{categories.map((c) => <option key={c}>{c}</option>)}</select>
        <select className="field" aria-label="Sort" value={sort} onChange={(e) => update('sort', e.target.value)}>
          <option value="">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
      </div>
      {status === 'loading' ? <div className="grid-products">{Array.from({ length: 6 }, (_, i) => <ProductCardSkeleton key={i} />)}</div>
        : list.length ? <div className="grid-products">{list.slice((page - 1) * size, page * size).map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}</div>
          : <p role="status">{error || 'No pieces match. Try another search or category.'}</p>}
      {pages > 1 && status !== 'loading' && <nav aria-label="Pages" className="mt-10 flex justify-center gap-2">{Array.from({ length: pages }, (_, i) => (
        <button key={i} aria-current={page === i + 1 ? 'page' : undefined} onClick={() => update('page', String(i + 1))} className={'field w-11 ' + (page === i + 1 ? 'bg-rose!' : '')}>{i + 1}</button>))}</nav>}
    </div>
  )
}
