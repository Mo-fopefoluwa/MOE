import { motion } from 'motion/react'
export default function Gloss({ children, className = '' }) {
  return <motion.span className="inline-block" initial={{ opacity: 0, scale: 0.6, rotate: -6 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }} viewport={{ once: true }} whileHover={{ scale: 1.04, rotate: 1.5 }} transition={{ type: 'spring', stiffness: 160, damping: 11 }}><span className={`gloss ${className}`}>{children}</span></motion.span>
}
