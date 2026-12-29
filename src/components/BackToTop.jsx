import { ArrowUp } from 'lucide-react'
import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useState } from 'react'

export default function BackToTop() {
  const { scrollY } = useScroll()
  const [show, setShow] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => setShow(y > 600))
  return show && <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    aria-label="Back to top" className="fixed bottom-5 right-5 z-20 grid size-12 place-items-center rounded-full bg-espresso text-ivory shadow-lg"><ArrowUp size={20} /></motion.button>
}
