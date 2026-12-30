import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { useAuth } from '../features/auth/AuthProvider'
import { supabase } from '../services/supabase'
import { useShop } from '../features/cart/store'
import { getVariant } from '../services/catalog'
import { money } from '../utils/money'
import { states } from '../data/states'

export default function Checkout() {
  const { user, loading } = useAuth()
  const items = useShop((s) => s.items)
  const [message, setMessage] = useState('')
  if (loading) return <p className="wrap mt-10">Loading…</p>
  if (!user) return <Navigate to="/login?next=/checkout" replace />
  const lines = Object.entries(items).map(([id, qty]) => ({ id, qty, ...getVariant(id) })).filter((l) => l.variant)
  if (!lines.length) return <p className="wrap mt-10">Your bag is empty. <Link to="/shop" className="underline">Visit the shop</Link></p>
  const save = async (e) => {
    e.preventDefault()
    const form = Object.fromEntries(new FormData(e.currentTarget))
    form.phone = form.phone.replace(/[\s-]/g, '').replace(/^(0|234)/, '+234')
    if (!/^\+234[789]\d{9}$/.test(form.phone)) return setMessage('Enter a Nigerian mobile number, like 0803 123 4567.')
    const { error } = await supabase.from('addresses').insert(form)
    setMessage(error ? error.message : 'Address saved. Payment opens when Paystack is added.')
  }
  return (
    <div className="wrap mt-10 grid gap-10 md:grid-cols-2">
      <form onSubmit={save} className="grid gap-3 rounded-soft bg-blush p-6"><h1 className="text-4xl">Delivery details</h1>
        {[['recipient', 'Full name'], ['phone', 'Phone'], ['street', 'Street address'], ['city', 'City']].map(([name, label]) => <label key={name} className="grid gap-1">{label}<input name={name} required className="field" /></label>)}
        <label className="grid gap-1">State<select name="state" required className="field"><option value="">Choose</option>{states.map((s) => <option key={s}>{s}</option>)}</select></label>
        <button className="btn">Save address</button><p role="status">{message}</p>
      </form>
      <div><h2 className="text-4xl">Your order</h2>
        {lines.map((l) => <p key={l.id} className="flex justify-between border-b border-rose py-3"><span>{l.qty} × {l.product.name} ({l.variant.label})</span><span>{money(l.qty * l.variant.price)}</span></p>)}
        <p className="mt-4 flex justify-between text-lg"><span>Subtotal</span><strong>{money(lines.reduce((t, l) => t + l.qty * l.variant.price, 0))}</strong></p>
        <button className="btn mt-4 w-full" disabled>Pay with Paystack (coming soon)</button>
      </div>
    </div>
  )
}
