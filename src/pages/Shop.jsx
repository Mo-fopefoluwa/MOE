import Gloss from '../components/Gloss'
import { useSearchParams } from 'react-router'
import ProductCard from '../components/ProductCard'
import { ProductGridSkeleton } from '../components/ProductCardSkeleton'
import { loadCatalog, useCatalog, getCategories } from '../services/catalog'

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const { products, status, error } = useCatalog()
  const q = params.get('q') ?? '', category = params.get('category') ?? '', sort = params.get('sort') ?? ''
  const update = (key, value) => setParams((p) => { value ? p.set(key, value) : p.delete(key); if (key !== 'page') p.delete('page'); return p }, { replace: true })
  const price = (product) => product.variants[0].price
  const list = products.filter((product) => (!category || product.category === category) && product.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sort === 'low' ? price(a) - price(b) : sort === 'high' ? price(b) - price(a) : 0))
  const size = 6, pages = Math.ceil(list.length / size)
  const page = Math.min(Math.max(1, Number(params.get('page')) || 1), pages || 1)
  return (
    <div className="wrap mt-10">
      <header className="py-6 text-center"><h1><Gloss className="text-7xl md:text-9xl">Catalog</Gloss></h1><p className="text-sm">{'{ compose your everyday sparkle }'}</p></header>
      <div className="mt-4 flex flex-wrap justify-center gap-2">{['', ...getCategories()].map((c) => <button key={c} onClick={() => update('category', c)} aria-pressed={c === category} className={`min-h-11 rounded-full px-5 text-sm transition hover:-translate-y-0.5 ${c === category ? 'bg-espresso text-ivory' : 'bg-white'}`}>{c || 'All'}</button>)}</div>
      <div className="my-6 flex flex-wrap gap-3">
        <input className="field" placeholder="Search pieces" aria-label="Search" value={q} onChange={(e) => update('q', e.target.value)} />
        <select className="field" aria-label="Category" value={category} onChange={(e) => update('category', e.target.value)}>
          <option value="">All categories</option>{getCategories().map((c) => <option key={c}>{c}</option>)}</select>
        <select className="field" aria-label="Sort" value={sort} onChange={(e) => update('sort', e.target.value)}>
          <option value="">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
      </div>
      {status === 'loading' ? <ProductGridSkeleton count={6} />
        : status === 'error' ? <div className="rounded-2xl bg-blush p-8 text-center"><p role="alert">We couldn’t load the catalogue: {error}</p><button onClick={() => loadCatalog({ force: true })} className="btn mt-4">Try again</button></div>
          : list.length ? <div className="grid-products">{list.slice((page - 1) * size, page * size).map((product, i) => <ProductCard key={product.slug} product={product} index={i} />)}</div>
            : <p>No pieces match. Try another search or category.</p>}
      {status === 'ready' && pages > 1 && <nav aria-label="Pages" className="mt-10 flex justify-center gap-2">{Array.from({ length: pages }, (_, i) => (
        <button key={i} aria-current={page === i + 1 ? 'page' : undefined} onClick={() => update('page', String(i + 1))} className={`field w-11 ${page === i + 1 ? 'bg-rose!' : ''}`}>{i + 1}</button>))}</nav>}
    </div>
  )
}
