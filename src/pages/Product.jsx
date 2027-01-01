import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { Gift, Heart, Ruler, Share2, Sparkles } from 'lucide-react'
import Gallery from '../components/Gallery'
import BuyBox from '../components/BuyBox'
import ProductCard from '../components/ProductCard'
import { FadeUp, RevealText } from '../components/motion'
import { details } from '../data/details'
import { getProduct, getProducts, useCatalog } from '../services/catalog'
import { useShop } from '../features/cart/store'

const KEY = 'recently-viewed'
const readRecent = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }

const Row = ({ title, items }) => (
  <section className="mt-20"><RevealText text={title} accent={1} className="mb-8 text-4xl" />
    <div className="grid-products">{items.map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}</div></section>
)

function Details({ product }) {
  const info = details[product.category] ?? details.Accessories
  const [selectedVariant, setSelectedVariant] = useState(() => product.variants.find((v) => v.stock) ?? product.variants[0])
  const saved = useShop((s) => s.wishlist.includes(product.slug))
  const toggle = useShop((s) => s.toggleWish)
  const [shared, setShared] = useState('Share')
  const [recent] = useState(() => readRecent().filter((s) => s !== product.slug).map(getProduct).filter(Boolean).slice(0, 4))
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify([product.slug, ...readRecent().filter((s) => s !== product.slug)].slice(0, 6))) } catch { /* storage blocked */ }
  }, [product.slug])
  const share = async () => {
    try { await navigator.clipboard.writeText(location.href); setShared('Link copied') } catch { setShared('Copy the address bar') }
  }
  const related = getProducts().filter((p) => p.slug !== product.slug)
    .sort((a, b) => (b.category === product.category) - (a.category === product.category)).slice(0, 4)
  const sections = [
    ['Description', `${product.description} Part of our ${product.category.toLowerCase()} edit, made to mix with the pieces you already love.`],
    ['Materials (sample)', info.material],
    ['Size and fit (sample)', `${info.size}. ${info.fit}`],
    ['Care', 'Keep dry, apply perfume and lotion first, wipe with a soft cloth and store on its own.'],
    ['Delivery', 'Delivery fees and times will be confirmed before launch.'],
    ['Returns', 'Return window and hygiene rules will be confirmed before launch.'],
  ]
  return (
    <div className="wrap mt-6">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-mauve-ink"><Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / <Link to={`/shop?category=${product.category}`}>{product.category}</Link></nav>
      <div className="grid gap-10 md:grid-cols-2">
        <Gallery product={product} variant={selectedVariant} />
        <div>
          <p className="flex gap-2 text-sm">{[product.category, product.isNew && 'New in'].filter(Boolean).map((t) => <span key={t} className="rounded-full bg-blush px-3 py-1">{t}</span>)}</p>
          <RevealText as="h1" text={product.name} accent={1} className="mt-3 text-5xl md:text-6xl" />
          <p className="mt-4">{product.description}</p>
          <BuyBox product={product} variant={selectedVariant} onVariantChange={setSelectedVariant} />
          <div className="mt-4 flex gap-6 text-sm">
            <button onClick={() => toggle(product.slug)} aria-pressed={saved} className="flex min-h-11 items-center gap-2"><Heart size={18} className={saved ? 'fill-mauve text-mauve' : ''} />{saved ? 'Saved' : 'Save'}</button>
            <button onClick={share} className="flex min-h-11 items-center gap-2"><Share2 size={18} />{shared}</button></div>
          <ul className="my-6 grid grid-cols-3 gap-2 text-center text-sm">{[[Sparkles, 'Easy to stack'], [Gift, 'Gift box option'], [Ruler, 'Size guidance']].map(([Icon, text]) => (
            <li key={text} className="rounded-soft bg-blush p-3"><Icon className="mx-auto mb-1 text-mauve" size={22} />{text}</li>))}</ul>
          {sections.map(([title, text], i) => <details key={title} open={i === 0} className="border-t border-rose py-4"><summary className="cursor-pointer font-medium">{title}</summary><p className="mt-2">{text}</p></details>)}
        </div>
      </div>
      <FadeUp><Row title="You may also like" items={related} /></FadeUp>
      {!!recent.length && <Row title="Recently viewed" items={recent} />}
    </div>
  )
}

export default function Product() {
  const { slug } = useParams()
  const { status, error } = useCatalog()
  const product = getProduct(slug)
  if (status === 'loading') return <div className="wrap mt-10"><div className="grid gap-10 md:grid-cols-2"><div className="aspect-[4/5] animate-pulse rounded-2xl bg-blush" /><div className="space-y-5"><div className="h-8 w-3/4 animate-pulse rounded bg-blush" /><div className="h-4 w-full animate-pulse rounded bg-blush" /><div className="h-12 w-1/2 animate-pulse rounded bg-blush" /></div></div></div>
  if (status === 'error') return <p role="status" className="wrap mt-10">{error}</p>
  return product ? <Details key={slug} product={product} />
    : <p className="wrap mt-10">We couldn’t find that piece. <Link to="/shop" className="underline">Back to the shop</Link></p>
}
