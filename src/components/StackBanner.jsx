import { Link } from 'react-router'
import { motion } from 'motion/react'
import { FadeUp } from './motion'
import { siteConfig } from '../config/siteConfig'

export default function StackBanner() {
  return (
    <section className="wrap mt-24">
      <div className="grid overflow-hidden rounded-[2.5rem] bg-espresso text-ivory md:grid-cols-2">
        <div className="flex flex-col justify-center p-8 md:p-14">
          <FadeUp>
            <p className="text-sm uppercase tracking-[.3em] text-rose">The stack edit</p>
            <h2 className="mt-4 text-4xl leading-tight md:text-5xl">One piece quietly, or stack them all</h2>
            <Link to="/shop" className="group mt-8 inline-flex min-h-12 items-center gap-3 rounded-full bg-ivory px-8 font-medium text-espresso transition hover:bg-rose">
              Start your stack <span aria-hidden="true" className="transition group-hover:translate-x-2">→</span></Link>
          </FadeUp>
        </div>
        <div className="relative h-72 md:h-[26rem]">
          <video src={siteConfig.hero?.video || '/homevidtwo.mp4'} autoPlay muted loop playsInline aria-hidden="true" className="size-full object-cover md:rounded-l-full" />
          <motion.div aria-hidden="true" className="heart absolute -top-2 right-6 size-16" animate={{ y: [0, 14, 0], rotate: [-10, 10, -10] }} transition={{ duration: 5, repeat: Infinity }} />
        </div>
      </div>
    </section>
  )
}
