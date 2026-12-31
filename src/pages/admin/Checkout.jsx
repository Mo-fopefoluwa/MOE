import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { useAuth } from '../features/auth/AuthProvider'
import { supabase } from '../services/supabase'
import { useShop } from '../features/cart/store'
import { getVariant } from '../services/catalog'
import { money } from '../utils/money'
import { states } from '../data/states'
import { toast } from '../components/Toast'

export default function Checkout() {
  const { user, loading } = useAuth()
  const items = useShop((s) => s.items)
  const [addresses, setAddresses] = useState([])
  const [chosen, setChosen] = useState('')
  const [order, setOrder] = useState(null)
  const [busy, setBusy] = useState(false)
  const load = () => supabase.from('addresses').select('*').eq('user_id', user.id).then(({ data, error }) => {
    if (error) return toast(`Error: ${error.message}`)
    setAddresses(data); setChosen((c) => c || data[0]?.id || '')
  })
  useEffect(() => { if (user) load() }, [user?.id])
  if (loading) return <p className="wrap mt-10">Loading…</p>
  if (!user) return <Navigate to="/login?next=/checkout" replace />
  const lines = Object.entries(items).map(([id, qty]) => ({ id, qty, ...getVariant(id) })).filter((l) => l.variant)
  if (!lines.length) return <p className="wrap mt-10">Your bag is empty. <Link to="/shop" className="underline">Visit the shop</Link></p>
  const save = async (e) => {
    e.preventDefault()
    const el = e.currentTarget, form = Object.fromEntries(new FormData(el))
    form.phone = form.phone.replace(/[\s-]/g, '').replace(/^(0|234)/, '+234')
    if (!/^\+234[789]\d{9}$/.test(form.phone)) return toast('Enter a Nigerian mobile number, like 0803 123 4567.')
    const { data, error } = await supabase.from('addresses').insert(form).select().single()
    if (error) return toast(`Error: ${error.message}`)
    el.reset(); setChosen(data.id); load(); toast('Address saved')
  }
  const place = async () => {
    setBusy(true)
    const { data, error } = await supabase.rpc('create_order', { p_items: lines.map(({ id, qty }) => ({ id, qty })), p_address: chosen })
    setBusy(false)
    if (error) return toast(`Order failed: ${error.message}`)
    setOrder(data); toast(`Order #${data} created`)
  }
  return (
    <div className="wrap mt-10 grid gap-10 md:grid-cols-2">
      <div><h1 className="text-4xl">Delivery</h1>
        {addresses.map((a) => <label key={a.id} className="mt-3 flex gap-3 rounded-2xl border border-rose p-4"><input type="radio" name="address" checked={chosen === a.id} onChange={() => setChosen(a.id)} className="accent-mauve" />{a.recipient}, {a.street}, {a.city}, {a.state}</label>)}
        <details open={!addresses.length} className="mt-4"><summary className="cursor-pointer underline">Add a new address</summary>
          <form onSubmit={save} className="mt-3 grid gap-3 rounded-2xl bg-blush p-5">
            {[['recipient', 'Full name'], ['phone', 'Phone'], ['street', 'Street address'], ['city', 'City']].map(([name, label]) => <label key={name} className="grid gap-1">{label}<input name={name} required className="field" /></label>)}
            <label className="grid gap-1">State<select name="state" required className="field"><option value="">Choose</option>{states.map((s) => <option key={s}>{s}</option>)}</select></label>
            <button className="btn">Save address</button></form></details>
      </div>
      <div><h2 className="text-4xl">Your order</h2>
        {lines.map((l) => <p key={l.id} className="flex justify-between border-b border-rose py-3"><span>{l.qty} × {l.product.name} ({l.variant.label})</span><span>{money(l.qty * l.variant.price)}</span></p>)}
        <p className="mt-4 flex justify-between text-lg"><span>Subtotal</span><strong>{money(lines.reduce((t, l) => t + l.qty * l.variant.price, 0))}</strong></p>
        <p className="text-sm">Delivery fee is added when the order is created.</p>
        <button onClick={place} disabled={!chosen || busy} className="btn mt-4 w-full">{busy ? 'Placing…' : 'Place order'}</button>
        {order && <p className="mt-4 rounded-2xl bg-blush p-4">Order #{order} is awaiting payment, and your items are held for 30 minutes. Online payment is not available yet. <Link to="/account" className="underline">View orders</Link></p>}
      </div>
    </div>
  )
}
