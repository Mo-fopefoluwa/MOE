import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router'
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { FadeUp, RevealText } from './motion'
import { siteConfig } from '../config/siteConfig'

const sparkles = [[8, 20, 0], [20, 74, 1.4], [82, 24, 0.7], [92, 68, 2], [50, 9, 2.6]] // left %, top %, delay

export default function StackBanner() {
  const section = useRef(null)
  const video = useRef(null)
  const ringId = useId()
  const still = useReducedMotion()
  const visible = useInView(section, { amount: 0.2 })
  const { scrollYProgress } = useScroll({ target: section, offset: ['start end', 'end start'] })
  const drift = useTransform(scrollYProgress, [0, 1], [-60, 60])

  // Play only while on screen, to save data and battery
  useEffect(() => {
    if (visible && !still) video.current.play().catch(() => {})
    else video.current.pause()
  }, [visible, still])

  return (
    <section ref={section} className="relative isolate mt-26 overflow-hidden bg-espresso py-14 text-center text-ivory md:py-18">
      <motion.div style={still ? undefined : { y: drift }} className="absolute -inset-y-16 inset-x-0 -z-20">
        <video ref={video} src={siteConfig.hero?.video || '/homevidtwo.mp4'} muted loop playsInline preload="metadata" aria-hidden="true" className="size-full object-cover" />
      </motion.div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(48_35_41/0.45),rgb(48_35_41/0.68))]" />

      <motion.div aria-hidden="true" initial={{ opacity: 0, scale: 0.92 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.4 }}
        className="pointer-events-none absolute inset-x-4 inset-y-4 mx-auto max-w-4xl rounded-t-[10rem] border border-gold/60">
        <div className="absolute inset-2 rounded-t-[10rem] border border-gold/25" />
      </motion.div>

      {!still && sparkles.map(([left, top, delay]) => (
        <motion.span key={left} aria-hidden="true" style={{ left: `${left}%`, top: `${top}%` }} className="pointer-events-none absolute text-gold"
          animate={{ opacity: [0, 1, 0], scale: [0.3, 1.2, 0.3], rotate: [0, 90] }} transition={{ duration: 3.2, delay, repeat: Infinity, repeatDelay: 1 }}>✦</motion.span>))}

      <div className="wrap relative">
        <motion.svg aria-hidden="true" viewBox="0 0 160 160" className="mx-auto mb-3 size-30 text-gold" animate={still ? undefined : { rotate: 360 }} transition={{ duration: 24, ease: 'linear', repeat: Infinity }}>
          <path id={ringId} fill="none" d="M60 14a46 46 0 1 1-.1 0" />
          <text fill="currentColor" fontSize="11" className="uppercase"><textPath href={`#${ringId}`} textLength="286">Stack your story ✦ Wear it your way ✦</textPath></text>
          <circle cx="60" cy="60" r="16" fill="none" stroke="currentColor" />
          <circle cx="60" cy="60" r="10" fill="none" stroke="currentColor" />
        </motion.svg>
        <RevealText text="One piece quietly, or stack them all" accent={3} className="mx-auto max-w-2xl text-4xl md:text-5xl [&_.text-mauve]:text-rose" />
        <FadeUp delay={0.4}>
          <Link to="/shop" className="group relative mt-6 inline-flex min-h-12 items-center gap-3 overflow-hidden rounded-full border border-gold bg-espresso/40 px-10 text-gold backdrop-blur-sm transition duration-500 hover:bg-gold hover:text-espresso">
            <span aria-hidden="true" className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-ivory/60 to-transparent transition duration-700 group-hover:translate-x-full" />
            Start your stack <span aria-hidden="true" className="transition group-hover:translate-x-1">→</span>
          </Link>
        </FadeUp>
      </div>
    </section>
  )
}
