import { useEffect } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'

// side, top %, size in px, delay in seconds, layer (0 drifts up, 1 drifts down)
const hearts = [['left', 30, 30, 0, 0], ['right', 55, 24, 1.5, 1], ['left', 80, 20, 2.5, 1]]

export default function HeartDecor() {
  const { scrollYProgress } = useScroll()
  const up = useTransform(scrollYProgress, [0, 1], [60, -120])
  const down = useTransform(scrollYProgress, [0, 1], [-60, 120])

  // A little burst of hearts when a button or link is tapped
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const pop = (e) => {
      if (!e.detail || !e.target.closest?.('button, a') || e.target.closest('dialog')) return
      for (let i = 0; i < 3; i++) {
        const heart = document.createElement('span')
        heart.className = 'heart-pop'
        heart.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--x:${(i - 1) * 20}px;--y:${-40 - (i % 2) * 30}px`
        heart.onanimationend = () => heart.remove()
        document.body.append(heart)
      }
    }
    document.addEventListener('click', pop)
    return () => document.removeEventListener('click', pop)
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[3] overflow-hidden">
      {hearts.map(([side, top, size, delay, layer]) => (
        <motion.span key={`${side}${top}`} className="absolute" style={{ [side]: 10, top: `${top}%`, y: layer ? down : up }}>
          <span className="heart float block opacity-60 max-md:scale-50" style={{ width: size, height: size, animationDelay: `-${delay}s` }} />
        </motion.span>))}
    </div>
  )
}
