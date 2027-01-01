import { Link } from 'react-router'
import Hero from '../components/Hero'
import Gloss from '../components/Gloss'
import Chrome from '../components/Chrome'
import Showcase from '../components/Showcase'
import ProductImage from '../components/ProductImage'
import StackBanner from '../components/StackBanner'
import ShopTheLook from '../components/ShopTheLook'
import { FadeUp, Marquee, RevealText } from '../components/motion'
import { useCatalog } from '../services/catalog'
import { siteConfig } from '../config/siteConfig'

export default function Home() {
  const { products, status, error } = useCatalog()
  const categories = [...new Set(products.map((product) => product.category))]
  return (<>
    <Hero />
    <Marquee items={['New arrivals', 'Stack them your way', 'Made to be noticed', 'Soft gold moments']} />
    <Showcase tabs={[
      ['New arrivals', products.slice(0, 4)],
      ['Best sellers', products.filter((p) => p.best)],
      ['All pieces', products],
    ]} loading={status === 'loading'} error={error} />
    <section className="wrap mt-24 text-center">
      <h2><Gloss className="text-6xl md:text-8xl">Collections</Gloss></h2>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-5">{categories.map((name, i) => {
        const categoryProduct = products.find((product) => product.category === name)
        return <FadeUp key={name} delay={i * 0.08}><Link to={'/shop?category=' + encodeURIComponent(name)} className="group block rounded-t-full rounded-b-3xl bg-blush p-3 transition duration-500 hover:-translate-y-3">
          <div className="stage shine relative aspect-[3/4] overflow-hidden rounded-t-full rounded-b-2xl"><ProductImage product={categoryProduct} className="transition duration-700 group-hover:scale-110" /></div>
          <span className="mt-3 block font-display text-sm">{name}</span></Link></FadeUp>
      })}</div>
    </section>
    <ShopTheLook />
    <section className="wrap relative mt-24 grid items-center gap-10 md:grid-cols-2">
      <div><RevealText text="A little shine for every version of you" accent={2} className="text-3xl md:text-4xl" />
        <p className="mt-5 max-w-md">{siteConfig.description}</p><Link to="/about" className="btn mt-6 bg-mauve">More about us →</Link>
        <p className="mt-8"><Gloss className="text-8xl md:text-9xl">{siteConfig.storeName}</Gloss></p></div>
      <div className="relative h-[28rem]">
        <video src="/homevidthree.mp4" autoPlay muted loop playsInline aria-hidden="true" className="absolute right-0 top-8 h-80 w-2/3 rounded-3xl object-cover motion-reduce:hidden" />
        {products[0] && <div className="stage float absolute bottom-0 left-4 w-2/5 rotate-[-8deg] rounded-3xl p-3 shadow-xl"><ProductImage product={products[0]} /></div>}
        <Chrome className="absolute -top-4 left-0 w-40" />
      </div>
    </section>
    <StackBanner />
  </>)
}
