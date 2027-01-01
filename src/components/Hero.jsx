import { useRef } from 'react'
import { Link } from 'react-router'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import Chrome from './Chrome'
import { FadeUp, RevealText } from './motion'
import { siteConfig } from '../config/siteConfig'
import useMutedAutoplay from '../hooks/useMutedAutoplay'

export default function Hero() {
  const section = useRef(null)
  const video = useRef(null)
  const still = useReducedMotion()
  useMutedAutoplay(video, !still)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] })
  const slide = useTransform(scrollYProgress, [0, 1], ['2%', '-45%'])
  const lift = useTransform(scrollYProgress, [0, 1], [0, -80])

  return (
    <section ref={section} className="relative overflow-hidden bg-gradient-to-b from-white to-blush pb-16">
      <div className="relative grid h-[34rem] place-items-center md:h-[40rem]">
        <motion.p aria-hidden="true" style={still ? undefined : { x: slide }} className="big-type absolute left-0">your sparkle, your way</motion.p>
        <motion.div style={still ? undefined : { y: lift }} className="relative">
          <motion.div initial={{ scale: 0.4, opacity: 0, rotate: -12 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 70, damping: 12, delay: 0.5 }}>
            <video ref={video} src={siteConfig.hero?.video || '/herovidone.mp4'} poster={siteConfig.hero?.poster || undefined}
              autoPlay={!still} muted loop playsInline preload="auto" aria-hidden="true"
              className="blob h-[26rem] w-[17rem] border-8 border-white object-cover shadow-2xl md:h-[32rem] md:w-[24rem]" />
          </motion.div>
          <Chrome className="absolute -left-20 -top-6 w-36 md:-left-32 md:w-52" />
          <Chrome className="absolute -bottom-6 -right-16 w-28 rotate-180 [animation-delay:-3s] md:-right-24 md:w-40" />
        </motion.div>
      </div>
      <div className="wrap grid gap-8 md:grid-cols-2">
        <RevealText as="h1" text={siteConfig.tagline} accent={2} className="text-3xl md:text-5xl" />
        <FadeUp delay={0.3} className="md:justify-self-end">
          <p className="max-w-sm text-lg font-medium">{siteConfig.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link to="/shop" className="btn bg-mauve">Shop all pieces →</Link>
            <Link to="/shop?category=Earrings" className="link-line">See earrings</Link>
          </div>
        </FadeUp>
      </div>
    </section>
  )
}
