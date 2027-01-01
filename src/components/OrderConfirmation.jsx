import { Link } from 'react-router'
import { motion, useReducedMotion } from 'motion/react'
import Gloss from './Gloss'
import { money } from '../utils/money'
import { siteConfig } from '../config/siteConfig'

const steps = [['✓', 'Order received'], ['☎', 'We confirm delivery and payment'], ['✿', 'We prepare your pieces'], ['✈', 'On its way to you']]

export default function OrderConfirmation({ order, user }) {
  const still = useReducedMotion()
  const { to, items } = order
  const name = (user.user_metadata?.full_name || to.recipient).trim().split(/\s+/)[0]
  const gift = !to.recipient.toLowerCase().includes(name.toLowerCase())
  const hour = new Date().getHours()
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="wrap relative mt-10 max-w-2xl overflow-hidden rounded-[2.5rem] border-2 border-rose bg-gradient-to-b from-white to-blush px-5 py-10 text-center shadow-2xl">
      {!still && Array.from({ length: 10 }, (_, i) => (
        <motion.span key={i} aria-hidden="true" className="heart pointer-events-none absolute top-0 size-6" style={{ left: `${(i * 31) % 94}%` }}
          initial={{ y: -40, opacity: 0 }} animate={{ y: 520, opacity: [0, 1, 0], rotate: i % 2 ? 160 : -160 }} transition={{ duration: 3, delay: i * 0.18 }} />))}
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 10 }} className="heart mx-auto size-20" />
      <p className="mt-4 text-sm text-mauve-ink">{hello}, {name}</p>
      <h1><Gloss className="text-5xl md:text-7xl">Thank you!</Gloss></h1>
      <p className="mx-auto mt-2 max-w-md">{gift ? `What a lovely choice. Your order for ${to.recipient} is in.` : 'What a lovely choice. Your order is in.'}</p>
      {order.order_number && <p className="mt-5 inline-block rounded-full bg-espresso px-6 py-2 text-ivory">Order #{order.order_number}</p>}

      <div className="mt-7 rounded-3xl bg-white p-5 text-left">
        {items.map((l) => <p key={l.id} className="flex justify-between gap-3 border-b border-blush py-2 text-sm"><span>{l.qty} × {l.product.name} ({l.variant.label})</span><span>{money(l.qty * l.variant.price)}</span></p>)}
        <p className="mt-3 flex justify-between font-medium"><span>Subtotal</span><span>{money(order.total_kobo)}</span></p>
        <p className="text-xs text-mauve-ink">The delivery fee is confirmed with you before payment.</p>
        <p className="mt-4 text-sm"><strong>Delivering to {to.recipient}</strong><br />{to.street}, {to.city}, {to.state}<br />We’ll reach you on {to.phone}.</p>
      </div>

      <ol className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">{steps.map(([icon, label], i) => (
        <motion.li key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.15 }}
          className={`rounded-t-full rounded-b-2xl p-3 pt-5 text-xs ${i === 0 ? 'bg-mauve text-white' : 'bg-white'}`}><span aria-hidden="true" className="block text-xl">{icon}</span>{label}</motion.li>))}</ol>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/account?tab=orders" className="btn bg-mauve">Track my order</Link>
        <Link to="/shop" className="btn">Keep shopping</Link>
      </div>
      <p className="mt-6 text-sm">With love, {siteConfig.storeName} ♡</p>
    </div>
  )
}
