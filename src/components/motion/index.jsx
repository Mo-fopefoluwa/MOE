import { motion, useReducedMotion, useScroll } from 'motion/react'
import { motionConfig as m } from '../../config/motionConfig'

export function FadeUp({ children, delay = 0, className }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }} transition={{ duration: m.duration, ease: m.ease, delay }}>{children}</motion.div>
}

// Words rise out of a mask. The last `accent` words are italic mauve.
export function RevealText({ text, as = 'h2', className = '', accent = 0 }) {
  const Tag = motion[as]
  const words = text.split(' ')
  return (
    <Tag aria-label={text} className={className} initial="hide" whileInView="show" viewport={{ once: true }} transition={{ staggerChildren: m.stagger }}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" className="mr-[0.22em] inline-block overflow-hidden pb-[0.1em] align-bottom">
          <motion.span className={`inline-block ${i >= words.length - accent ? 'italic text-mauve' : ''}`}
            variants={{ hide: { y: '115%', rotate: 6 }, show: { y: 0, rotate: 0, transition: { duration: m.duration, ease: m.ease } } }}>{w}</motion.span>
        </span>))}
    </Tag>
  )
}

export function Curtain({ id, children }) {
  if (useReducedMotion()) return null
  return <motion.div key={id} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 grid place-items-center rounded-b-[40%] bg-blush"
    initial={{ y: 0 }} animate={{ y: '-130%' }} transition={{ duration: 0.9, delay: 0.25, ease: [0.76, 0, 0.24, 1] }}>{children}</motion.div>
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  return <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-40 h-0.5 origin-left bg-gold" style={{ scaleX: scrollYProgress }} />
}

export function Marquee({ items }) {
  return (
    <div className="overflow-hidden bg-espresso py-4 text-ivory">
      <div className="marquee flex w-max">{[0, 1].map((n) => (
        <ul key={n} aria-hidden={n === 1} className="flex">{[...items, ...items].map((t, i) => (
          <li key={i} className="whitespace-nowrap font-display text-2xl italic">{t}<span className="mx-8 text-gold">✦</span></li>))}</ul>))}</div>
    </div>
  )
}
