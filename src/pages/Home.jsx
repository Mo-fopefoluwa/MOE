import { Link } from 'react-router'
import Hero from '../components/Hero'
import Jewel from '../components/Jewel'
import ShopTheLook from '../components/ShopTheLook'
import ProductCard from '../components/ProductCard'
import { FadeUp, Marquee, RevealText } from '../components/motion'
import { getProducts } from '../services/catalog'

const Rail = ({ title, items }) => (
  <section className="wrap mt-24">
    <RevealText text={title} accent={1} className="mb-10 text-center text-5xl" />
    <div className="grid-products">{items.slice(0, 4).map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}</div>
  </section>
)
const categories = [['Earrings', 'pearl-drops'], ['Necklaces', 'layer-chain'], ['Rings', 'signet'], ['Bracelets', 'tennis-bracelet'], ['Accessories', 'silk-scrunchie']]

export default function Home() {
  const all = getProducts()
  return (<>
    <Hero />
    <Marquee items={['New arrivals', 'Stack them your way', 'Made to be noticed', 'Soft gold moments']} />
    <Rail title="Fresh new arrivals" items={all.filter((p) => p.isNew)} />
    <section className="wrap mt-24">
      <RevealText text="Find your piece" accent={1} className="mb-10 text-center text-5xl" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">{categories.map(([name, slug], i) => (
        <FadeUp key={name} delay={i * 0.08}><Link to={`/shop?category=${name}`} className="group block text-center">
          <div className="stage shine relative aspect-square overflow-hidden rounded-full"><Jewel slug={slug} className="size-full p-4 transition duration-700 group-hover:rotate-12 group-hover:scale-110" /></div>
          <span className="mt-3 block font-display text-2xl">{name}</span></Link></FadeUp>))}</div>
    </section>
    <ShopTheLook />
    <Rail title="Our sample favourites" items={all.filter((p) => p.best)} />
    <section className="relative isolate mt-24 overflow-hidden bg-espresso py-28 text-center text-ivory">
      <div aria-hidden="true" className="aurora -z-10 opacity-30" />
      <div className="wrap"><RevealText text="One piece quietly, or stack them all" className="mx-auto max-w-2xl text-5xl md:text-7xl" />
        <FadeUp delay={0.4}><Link to="/shop" className="mt-8 inline-flex min-h-11 items-center rounded-full border border-gold px-8 text-gold transition hover:bg-gold hover:text-espresso">Start your stack</Link></FadeUp></div>
    </section>
  </>)
}
