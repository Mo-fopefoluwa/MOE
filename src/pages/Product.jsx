import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { Gift, Heart, Ruler, Share2, Sparkles } from 'lucide-react'
import Gallery from '../components/Gallery'
import BuyBox from '../components/BuyBox'
import ProductCard from '../components/ProductCard'
import { FadeUp } from '../components/motion'
import Gloss from '../components/Gloss'
import { details } from '../data/details'
import { getProduct, getProducts } from '../services/catalog'
import { useShop } from '../features/cart/store'

const KEY = 'recently-viewed'
const readRecent = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }

const Row = ({ title, items }) => (
  <section className="mt-20">
    <h2 className="mb-8"><Gloss className="text-3xl md:text-4xl">{title}</Gloss></h2>
    <div className="grid-products">{items.map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}</div>
  </section>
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
    <div className="product-page wrap mt-6">
      <nav aria-label="Breadcrumb" className="product-breadcrumb mb-7 text-xs uppercase tracking-[0.16em]">
        <Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span><Link to={`/shop?category=${product.category}`}>{product.category}</Link>
      </nav>
      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <Gallery product={product} variant={selectedVariant} />
        <div className="product-information min-w-0">
          <div className="flex flex-wrap gap-2">
            {[product.category, product.isNew && 'New in'].filter(Boolean).map((t) => <span key={t} className="product-tag">{t}</span>)}
          </div>
          <h1 className="product-title mt-5"><Gloss className="text-4xl md:text-5xl lg:text-6xl">{product.name}</Gloss></h1>
          <p className="product-description mt-4 max-w-xl text-sm leading-7 md:text-base">{product.description}</p>
          <BuyBox product={product} variant={selectedVariant} onVariantChange={setSelectedVariant} />
          <div className="product-actions mt-4 flex flex-wrap gap-x-7 gap-y-2 text-sm">
            <button onClick={() => toggle(product.slug)} aria-pressed={saved} className="flex min-h-11 items-center gap-2">
              <Heart size={17} className={saved ? 'fill-mauve text-mauve' : ''} />{saved ? 'Saved to wishlist' : 'Save piece'}
            </button>
            <button onClick={share} className="flex min-h-11 items-center gap-2"><Share2 size={17} />{shared}</button>
          </div>
          <ul className="product-perks my-7 grid grid-cols-3 gap-2 text-center text-xs sm:gap-3 sm:text-sm">
            {[[Sparkles, 'Easy to stack'], [Gift, 'Gift box option'], [Ruler, 'Size guidance']].map(([Icon, text]) => (
              <li key={text} className="product-perk"><Icon className="mx-auto mb-2 text-mauve" size={21} /><span>{text}</span></li>
            ))}
          </ul>
          <div className="product-accordions">
            {sections.map(([title, text], i) => (
              <details key={title} open={i === 0} className="product-accordion">
                <summary>{title}<span aria-hidden="true" className="product-accordion-icon">+</span></summary>
                <p>{text}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
      <FadeUp><Row title="You may also like" items={related} /></FadeUp>
      {!!recent.length && <Row title="Recently viewed" items={recent} />}
    </div>
  )
}

export default function Product() {
  const { slug } = useParams()
  const product = getProduct(slug)
  return product ? <Details key={slug} product={product} />
    : <p className="wrap mt-10">We couldn’t find that piece. <Link to="/shop" className="underline">Back to the shop</Link></p>
}
