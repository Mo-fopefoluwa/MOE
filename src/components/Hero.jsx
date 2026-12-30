import { useRef } from 'react'
import { Link } from 'react-router'
import { motion, useScroll, useTransform } from 'motion/react'
import Ambient from './Ambient'
import Jewel from './Jewel'
import { RevealText, FadeUp } from './motion'
import { siteConfig } from '../config/siteConfig'

export default function Hero() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const up = useTransform(scrollYProgress, [0, 1], [0, -140])
  const down = useTransform(scrollYProgress, [0, 1], [0, 100])
  return (
    <section ref={ref} className="relative isolate overflow-hidden bg-blush">
      <div aria-hidden="true" className="aurora -z-10" /><Ambient className="absolute" />
      <div className="wrap grid min-h-[80svh] items-center gap-8 py-16 md:grid-cols-2">
        <div>
          <RevealText as="h1" 
          text={siteConfig.tagline} 
          accent={2} className="text-5xl md:text-7xl" />
          <FadeUp delay={0.5}><p className="mt-6 max-w-md text-lg">{siteConfig.description}</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link to="/shop" className="btn">Shop all pieces</Link>
              <Link to="/shop?category=Earrings" className="inline-flex min-h-11 items-center px-3 underline decoration-gold underline-offset-8">See earrings</Link></div></FadeUp>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-md">
          <div aria-hidden="true" className="orbit absolute inset-0 rounded-full border border-dashed border-mauve" />
          <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.4, delay: 0.4 }}
            className="stage absolute inset-[12%] overflow-hidden rounded-t-full shadow-2xl"><Jewel slug="ribbon-pendant" className="float size-full p-6" /></motion.div>
          <motion.div style={{ y: up }} className="absolute -left-2 bottom-2 w-2/5"><Jewel slug="luna-hoops" className="float drop-shadow-xl" /></motion.div>
          <motion.div style={{ y: down }} className="absolute -right-2 top-0 w-1/3"><Jewel slug="stack-rings" className="float drop-shadow-xl [animation-delay:-3s]" /></motion.div>
        </div>
      </div>
    </section>
  )
}
