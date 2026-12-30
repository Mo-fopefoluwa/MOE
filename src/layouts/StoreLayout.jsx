import { useEffect } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { ShoppingBag } from 'lucide-react'
import { motion, MotionConfig } from 'motion/react'
import { Curtain, ScrollProgress } from '../components/motion'
import Ambient from '../components/Ambient'
import BackToTop from '../components/BackToTop'
import UserMenu from '../components/UserMenu'
import { getVariant } from '../services/catalog'
import Logo from '../components/Logo'
import CartDrawer from '../components/CartDrawer'
import { useShop } from '../features/cart/store'
import { pages } from '../data/pages'
import { siteConfig } from '../config/siteConfig'

export default function StoreLayout() {
  const { pathname } = useLocation()
  const count = useShop((s) => Object.entries(s.items).reduce((a, [id, n]) => a + (getVariant(id) ? n : 0), 0))
  const open = useShop((s) => s.setCartOpen)
  useEffect(() => { document.title = siteConfig.storeName }, [pathname])
  return (
    <MotionConfig reducedMotion="user">
      <p className="bg-espresso py-2 text-center text-sm text-ivory">{siteConfig.announcement}</p>
      <ScrollProgress /><Curtain id={pathname}><Logo /></Curtain>
      <header className="sticky top-0 z-30 border-b border-gold/50 bg-ivory/80 backdrop-blur-md">
        <div className="wrap flex h-16 items-center justify-between">
          <Link to="/"><Logo /></Link>
          <nav className="flex items-center gap-3 text-sm sm:gap-6 sm:text-base"><Link to="/shop">Shop</Link><Link to="/wishlist">Saved</Link><UserMenu />
            <button onClick={() => open(true)} aria-label={`Open bag, ${count} items`} className="flex min-h-11 items-center gap-1"><ShoppingBag size={20} />{count}</button></nav>
        </div>
      </header>
      <motion.main key={pathname} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.4 }} className="min-h-[60vh]"><Outlet /></motion.main>
      <footer className="mt-24 overflow-hidden bg-blush py-10"><div className="wrap"><Logo /><p className="mt-2">{siteConfig.description}</p>
        <nav aria-label="Information" className="mt-4 flex flex-wrap gap-4 text-sm">{Object.entries(pages).map(([slug, p]) => <Link key={slug} to={`/${slug}`}>{p.title}</Link>)}</nav></div><p aria-hidden="true" className="mt-8 whitespace-nowrap text-center font-accent text-[11vw] leading-none text-mauve/30">{siteConfig.storeName}</p></footer>
      <CartDrawer /><Ambient /><BackToTop /><ScrollRestoration />
    </MotionConfig>
  )
}
