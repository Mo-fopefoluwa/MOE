import { PageSkeleton } from '../components/Skeleton'
import { useEffect, useState } from 'react'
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
  const clearCart = useShop((s) => s.clearCart)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [order, setOrder] = useState(null)
  const [saved, setSaved] = useState([])
  useEffect(() => { if (user) supabase.from('addresses').select('*').eq('user_id', user.id).then(({ data }) => setSaved(data ?? [])) }, [user?.id])
  const fillSaved = (e) => {
    const a = saved.find((x) => x.id === e.target.value)
    for (const key of ['recipient', 'phone', 'street', 'city', 'state']) e.target.form.elements[key].value = a?.[key] ?? ''
  }

  if (loading) return <PageSkeleton />
  if (!user) return <Navigate to="/login?next=/checkout" replace />

  const lines = Object.entries(items)
    .map(([id, qty]) => ({ id, qty, ...getVariant(id) }))
    .filter((line) => line.variant && line.qty > 0)

  const placeOrder = async (e) => {
    e.preventDefault()
    if (!supabase) return setMessage('Checkout is unavailable right now. Please try again later.')

    const form = Object.fromEntries(new FormData(e.currentTarget))
    const digits = String(form.phone ?? '').replace(/\D/g, '')
    form.phone = digits.startsWith('234')
      ? `+${digits}`
      : digits.startsWith('0')
        ? `+234${digits.slice(1)}`
        : `+234${digits}`

    if (!/^\+234[789]\d{9}$/.test(form.phone)) {
      return setMessage('Enter a Nigerian mobile number, like 0803 123 4567.')
    }

    setSubmitting(true)
    setMessage('')
    try {
      const { data, error } = await supabase.rpc('place_manual_order', {
        p_items: lines.map((line) => ({ variant_id: line.id, quantity: line.qty })),
        p_shipping_address: {
          recipient: form.recipient,
          phone: form.phone,
          street: form.street,
          city: form.city,
          state: form.state,
        },
      })
      if (error) throw error
      const same = saved.some((a) => ['recipient', 'phone', 'street', 'city', 'state'].every((k) => a[k] === form[k].trim()))
      if (!same) await supabase.from('addresses').insert({ recipient: form.recipient, phone: form.phone, street: form.street, city: form.city, state: form.state })
      setOrder(data)
      clearCart()
    } catch (error) {
      setMessage(error.message || 'We could not place your order. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (order) {
    return (
      <div className="wrap mt-16 max-w-2xl rounded-soft flex flex-col justify-center items-center bg-blush p-8 text-center">
        {/* <p className="font-accent text-mauve-ink">MOÉ</p> */}
        <img className="w-14 h-14" src="./MOE-logo-transparentbg.png" alt="" />
        <h1 className="mt-3 text-4xl text-center w-full">Your order is in!</h1>
        <p className="mt-4">We’ve received your order and it’s now in your account.</p>
        <p className="mt-2">You can follow its progress anytime from your account. We’ll contact you to confirm delivery and arrange payment.</p>
        <p className="mt-5 text-xl">Order subtotal: <strong>{money(order.total_kobo)}</strong></p>
        <p className="mt-2 text-sm text-mauve-ink">Shipping fee will be confirmed with you before payment.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/account" className="btn">View my orders</Link>
          <Link to="/shop" className="inline-flex min-h-11 items-center px-4 underline text-mauve-ink">Continue shopping</Link>
        </div>
      </div>
    )
  }

  if (!lines.length) {
    return <p className="wrap mt-10">Your bag is empty. <Link to="/shop" className="underline">Visit the shop</Link></p>
  }

  return (
    <form onSubmit={placeOrder} className="wrap mt-10 grid gap-10 md:grid-cols-2">
      <section className="grid content-start gap-3 rounded-soft bg-blush p-6">
        <h1 className="text-4xl">Delivery details</h1>
        <p className="text-sm text-mauve-ink">{user.email}</p>
        {!!saved.length && <label className="grid gap-1">Use a saved address<select onChange={fillSaved} className="field"><option value="">Enter a new one</option>{saved.map((a) => <option key={a.id} value={a.id}>{a.recipient}, {a.street}, {a.city}</option>)}</select></label>}
        {[
          ['recipient', 'Full name'],
          ['phone', 'Phone'],
          ['street', 'Street address'],
          ['city', 'City'],
        ].map(([name, label]) => (
          <label key={name} className="grid gap-1">
            {label}
            <input name={name} required maxLength={name === 'street' ? 300 : 120} className="field" />
          </label>
        ))}
        <label className="grid gap-1">
          State
          <select name="state" required className="field">
            <option value="">Choose</option>
            {states.map((state) => <option key={state}>{state}</option>)}
          </select>
        </label>
      </section>

      <section>
        <h2 className="text-4xl">Your order</h2>
        {lines.map((line) => (
          <p key={line.id} className="flex justify-between gap-3 border-b border-rose py-3">
            <span>{line.qty} × {line.product.name} ({line.variant.label})</span>
            <span>{money(line.qty * line.variant.price)}</span>
          </p>
        ))}
        <p className="mt-4 flex justify-between text-lg">
          <span>Subtotal</span>
          <strong>{money(lines.reduce((total, line) => total + line.qty * line.variant.price, 0))}</strong>
        </p>
        <p className="mt-2 text-sm text-mauve-ink">Shipping fee will be confirmed with you. No online payment is required at this stage.</p>
        {message && <p role="alert" className="mt-4 text-sm text-red-800">{message}</p>}
        <button className="btn mt-5 w-full" disabled={submitting}>
          {submitting ? 'Placing order…' : 'Place order'}
        </button>
      </section>
    </form>
  )
}
