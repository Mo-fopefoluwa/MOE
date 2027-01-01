import { useEffect } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { motion, MotionConfig } from 'motion/react'
import { Curtain, ScrollProgress } from '../components/motion'
import Ambient from '../components/Ambient'
import BackToTop from '../components/BackToTop'
import SiteHeader from '../components/SiteHeader'
import NewsletterPopup from '../components/NewsletterPopup'
import Logo from '../components/Logo'
import CartDrawer from '../components/CartDrawer'
import Footer from '../components/Footer'
import { siteConfig } from '../config/siteConfig'
import HeartDecor from '../components/HeartDecor'

export default function StoreLayout() {
  const { pathname } = useLocation()
  useEffect(() => { document.title = siteConfig.storeName }, [pathname])
  return (
    <MotionConfig reducedMotion="user">
      <p className="bg-espresso py-2 text-center text-sm text-ivory">{siteConfig.announcement}</p>
      <ScrollProgress /><Curtain id={pathname}><Logo /></Curtain>
      <SiteHeader />
      <motion.main key={pathname} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.4 }} className="min-h-[60vh]"><Outlet /></motion.main>
      <Footer />
      <CartDrawer />
      <Ambient className="fixed -z-10 opacity-45" />
      <BackToTop />
      <HeartDecor /><NewsletterPopup /><ScrollRestoration />
    </MotionConfig>
  )
}
