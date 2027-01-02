import Gloss from '../components/Gloss'
import { Link, useSearchParams } from 'react-router'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'
import { useCatalog } from '../services/catalog'
import { money } from '../utils/money'
import { siteConfig } from '../config/siteConfig'

const isNew = (p) => Date.now() - new Date(p.createdAt) < 30 * 864e5
const price = (p) => p.variants[0]?.price ?? 0

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const { products, status, error } = useCatalog()
  const q = params.get('q') ?? '', sort = params.get('sort') ?? '', max = Number(params.get('max')) || 0
  const cats = params.get('category')?.split(',').filter(Boolean) ?? []
  const stock = params.get('stock') === '1', fresh = params.get('new') === '1'
  const update = (key, value) => setParams((p) => { value ? p.set(key, value) : p.delete(key); if (key !== 'page') p.delete('page'); return p }, { replace: true })
  const toggleCat = (c) => update('category', (cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c]).join(','))
  const top = Math.max(0, ...products.map(price))
  const list = products.filter((p) => (!cats.length || cats.includes(p.category)) && p.name.toLowerCase().includes(q.toLowerCase())
    && (!max || price(p) <= max) && (!stock || p.variants.some((v) => v.stock > 0)) && (!fresh || isNew(p)))
    .sort((a, b) => (sort === 'low' ? price(a) - price(b) : sort === 'high' ? price(b) - price(a) : 0))
  const size = 9, pages = Math.ceil(list.length / size)
  const page = Math.min(Math.max(1, Number(params.get('page')) || 1), pages || 1)
  const chips = [...cats.map((c) => [c, () => toggleCat(c)]), q && [`“${q}”`, () => update('q', '')], max && [`Up to ${money(max)}`, () => update('max', '')],
    stock && ['In stock', () => update('stock', '')], fresh && ['New arrivals', () => update('new', '')]].filter(Boolean)
  const check = (label, checked, onChange, count) => <label key={label} className="flex min-h-10 cursor-pointer items-center gap-3"><input type="checkbox" checked={checked} onChange={onChange} className="size-4 accent-mauve" /><span className="flex-1">{label}</span>{count != null && <span className="text-xs opacity-60">{count}</span>}</label>
  const group = (title, children) => <fieldset className="border-t border-rose py-4"><legend className="float-left mb-2 w-full font-display text-sm">{title}</legend><div className="clear-both">{children}</div></fieldset>

  return (<>
    <header className="bg-gradient-to-b from-white to-blush py-10 text-center"><h1><Gloss className="text-6xl md:text-8xl">Shop</Gloss></h1>
      <p className="text-sm"><Link to="/">Home</Link> / Shop</p></header>
    <div className="wrap mt-10 grid items-start gap-8 lg:grid-cols-[15rem_1fr]">
      <details open={window.innerWidth >= 1024} className="rounded-3xl bg-white p-5 lg:sticky lg:top-24">
        <summary className="cursor-pointer pb-3 font-display">Filter options</summary>
        <input type="search" value={q} onChange={(e) => update('q', e.target.value)} placeholder="Search" aria-label="Search products" className="field mb-3 w-full" />
        {group('Categories', [...new Set(products.map((p) => p.category))].map((c) => check(c, cats.includes(c), () => toggleCat(c), products.filter((p) => p.category === c).length)))}
        {group('Price', <><input type="range" min="0" max={top} step="50000" value={max || top} onChange={(e) => update('max', +e.target.value >= top ? '' : e.target.value)} aria-label="Maximum price" className="w-full accent-mauve" /><p className="text-sm">Up to {money(max || top)}</p></>)}
        {group('Collections', check('New arrivals', fresh, () => update('new', fresh ? '' : '1')))}
        {group('Availability', check('In stock', stock, () => update('stock', stock ? '' : '1')))}
      </details>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm">Showing {list.length ? (page - 1) * size + 1 : 0}–{Math.min(page * size, list.length)} of {list.length}</p>
          <label className="flex items-center gap-2 text-sm">Sort by<select value={sort} onChange={(e) => update('sort', e.target.value)} className="field"><option value="">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label></div>
        {!!chips.length && <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">{chips.map(([label, remove]) => <button key={label} onClick={remove} className="min-h-9 rounded-full bg-espresso px-4 text-ivory">{label} ✕</button>)}<button onClick={() => setParams({})} className="underline">Clear all</button></div>}
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">{status === 'loading' ? Array.from({ length: 6 }, (_, i) => <ProductCardSkeleton key={i} />) : list.slice((page - 1) * size, page * size).map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}</div>
        {status !== 'loading' && !list.length && <p role="status" className="rounded-3xl bg-white p-10 text-center">{error || 'No pieces match these filters.'}</p>}
        {pages > 1 && <nav aria-label="Pages" className="mt-10 flex flex-wrap justify-center gap-2">{Array.from({ length: pages }, (_, i) => <button key={i} onClick={() => update('page', String(i + 1))} aria-current={page === i + 1 ? 'page' : undefined} className={`size-11 rounded-full ${page === i + 1 ? 'bg-espresso text-ivory' : 'bg-white'}`}>{i + 1}</button>)}</nav>}
      </div>
    </div>
    <ul className="wrap mt-14 grid gap-4 sm:grid-cols-3">{[['Delivery across Nigeria', 'Fee based on your state'], ['Free delivery', `On orders from ${money(siteConfig.freeShippingThreshold)}`], ['Pay after confirmation', 'We contact you first']].map(([t, d]) => <li key={t} className="flex items-center gap-3 rounded-3xl bg-white p-4"><span className="heart size-9 shrink-0" /><span><strong className="block text-sm">{t}</strong><span className="text-xs">{d}</span></span></li>)}</ul>
  </>)
}
