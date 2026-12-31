import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { RevealText, FadeUp } from './motion'
import { siteConfig } from '../config/siteConfig'

const sparkles = [[12, 22, 0], [78, 18, 1.2], [64, 62, 2.1], [88, 74, 0.6]] // left %, top %, delay

export default function Hero() {
  const section = useRef(null)
  const video = useRef(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] })
  const drift = useTransform(scrollYProgress, [0, 1], [0, 120])
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0.2])

  useEffect(() => {
    if (still) video.current.pause()
    else video.current.play().catch(() => {}) // some phones block autoplay
  }, [still])

  return (
    <section ref={section} className="relative isolate flex min-h-[85svh] items-center overflow-hidden bg-espresso text-ivory">
      <motion.div style={still ? undefined : { y: drift }} className="absolute inset-0 -z-20">
        <motion.video ref={video} src={siteConfig.hero?.video || '/herovidone.mp4'} poster={siteConfig.hero?.poster || undefined}
          autoPlay={!still} muted loop playsInline preload="auto" aria-hidden="true" className="size-full object-cover"
          initial={{ scale: 1.15, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }} />
      </motion.div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-espresso/80 via-espresso/45 to-espresso/10" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-espresso/60 to-transparent" />

      {!still && sparkles.map(([left, top, delay]) => (
        <motion.span key={left} aria-hidden="true" style={{ left: `${left}%`, top: `${top}%` }} className="pointer-events-none absolute text-gold"
          animate={{ opacity: [0, 1, 0], scale: [0.4, 1, 0.4], rotate: [0, 90] }} transition={{ duration: 3.5, delay, repeat: Infinity, repeatDelay: 1.5 }}>✦</motion.span>))}

      <motion.div style={still ? undefined : { opacity: fade }} className="wrap py-20">
        <motion.div aria-hidden="true" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.2, delay: 0.3 }} className="mb-6 h-px w-24 origin-left bg-gold" />
        <RevealText as="h1" text={siteConfig.tagline} accent={2} className="max-w-3xl text-5xl md:text-7xl [&_.text-mauve]:text-rose" />
        <FadeUp delay={0.5}>
          <p className="mt-6 max-w-md text-lg">{siteConfig.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/shop" className="btn bg-ivory text-espresso hover:bg-gold">Shop all pieces</Link>
            <Link to="/shop?category=Earrings" className="inline-flex min-h-11 items-center px-3 underline decoration-gold underline-offset-8">See earrings</Link>
          </div>
        </FadeUp>
      </motion.div>
    </section>
  )
}
