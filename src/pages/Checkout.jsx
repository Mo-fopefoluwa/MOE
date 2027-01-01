import { PageSkeleton } from '../components/Skeleton'
import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { useAuth } from '../features/auth/AuthProvider'
import { supabase } from '../services/supabase'
import { useShop } from '../features/cart/store'
import { getVariant } from '../services/catalog'
import { money } from '../utils/money'
import { states } from '../data/states'

const addressFields = ['recipient', 'phone', 'street', 'city', 'state']
const normalizePhone = (value) => {
  const digits = String(value ?? '').replace(/\D/g, '')
  return digits.startsWith('234') ? `+${digits}` : digits.startsWith('0') ? `+234${digits.slice(1)}` : `+234${digits}`
}
const sameAddress = (a, b) => addressFields.every((key) => {
  const left = String(a?.[key] ?? '').trim().toLowerCase()
  const right = String(b?.[key] ?? '').trim().toLowerCase()
  return key === 'phone' ? normalizePhone(left) === normalizePhone(right) : left === right
})

export default function Checkout() {
  const { user, loading } = useAuth()
  const items = useShop((s) => s.items)
  const clearCart = useShop((s) => s.clearCart)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [order, setOrder] = useState(null)
  const [saved, setSaved] = useState([])
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [delivery, setDelivery] = useState({ recipient: '', phone: '', street: '', city: '', state: '' })
  const [addressModalOpen, setAddressModalOpen] = useState(false)
  const [addressDraft, setAddressDraft] = useState({ recipient: '', phone: '', street: '', city: '', state: '' })
  const [savingAddress, setSavingAddress] = useState(false)
  const [addressMessage, setAddressMessage] = useState('')

  useEffect(() => {
    let active = true
    if (user && supabase) {
      supabase.from('addresses').select('id, recipient, phone, street, city, state').eq('user_id', user.id).order('created_at', { ascending: false })
        .then(({ data, error }) => {
          if (!active) return
          if (error) {
            console.error('Could not load saved addresses:', error)
            setMessage('Your saved addresses could not be loaded. You can still enter a new address.')
            setSaved([])
            return
          }
          setSaved(data ?? [])
        })
    }
    return () => { active = false }
  }, [user?.id])

  const saveAddress = async () => {
    const next = Object.fromEntries(addressFields.map((key) => [key, String(addressDraft[key] ?? '').trim()]))
    next.phone = normalizePhone(next.phone)
    if (!/^\\+234[789]\\d{9}$/.test(next.phone)) {
      setAddressMessage('Enter a Nigerian mobile number, like 0803 123 4567.')
      return
    }
    if (saved.some((address) => sameAddress(address, next))) {
      setAddressMessage('This address is already saved to your account.')
      return
    }
    setSavingAddress(true)
    setAddressMessage('')
    const { data, error } = await supabase.from('addresses').insert({ ...next, user_id: user.id })
      .select('id, recipient, phone, street, city, state').single()
    setSavingAddress(false)
    if (error) return setAddressMessage(error.message || 'Could not save this address. Please try again.')
    setSaved((current) => [data, ...current])
    setDelivery(next)
    setSelectedAddressId(String(data.id))
    setAddressModalOpen(false)
    setAddressDraft({ recipient: '', phone: '', street: '', city: '', state: '' })
  }

  const fillSaved = (id) => {
    setSelectedAddressId(id)
    const address = saved.find((item) => String(item.id) === id)
    setDelivery(address
      ? Object.fromEntries(addressFields.map((key) => [key, address[key] ?? '']))
      : { recipient: '', phone: '', street: '', city: '', state: '' })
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
    form.phone = normalizePhone(form.phone)

    if (!/^\+234[789]\d{9}$/.test(form.phone)) {
      return setMessage('Enter a Nigerian mobile number, like 0803 123 4567.')
    }

    setSubmitting(true)
    setMessage('')
    try {
      const shippingAddress = Object.fromEntries(addressFields.map((key) => [key, String(form[key] ?? '').trim()]))
      shippingAddress.phone = form.phone

      const { data, error } = await supabase.rpc('place_manual_order', {
        p_items: lines.map((line) => ({ variant_id: line.id, quantity: line.qty })),
        p_shipping_address: shippingAddress,
      })
      if (error) throw error

      // Reusing an address must never create another saved-address row.
      // Only new checkout details are saved, and exact existing matches are reused.
      if (!selectedAddressId) {
        const duplicate = saved.some((address) => sameAddress(address, shippingAddress))
        if (!duplicate) {
          const { error: addressError } = await supabase.from('addresses').insert({
            ...shippingAddress,
            user_id: user.id,
          })
          if (addressError) console.error('Order placed, but address was not saved:', addressError)
        }
      }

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
        <img className="w-14 h-14" src="./MOE-logo-transparentbg.png" alt="" />
        <h1 className="mt-3 text-4xl text-center w-full">Your order is in!</h1>
        <p className="mt-4">We’ve received your order and it’s now in your account.</p>
        <p className="mt-2">You can follow its progress anytime from your account. We’ll contact you to confirm delivery and arrange payment.</p>
        <p className="mt-5 text-xl">Order subtotal: <strong>{money(order.total_kobo)}</strong></p>
        <p className="mt-2 text-sm text-mauve-ink">Shipping fee will be confirmed with you before payment.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/account?tab=orders" className="btn">View my orders</Link>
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
        <div className="flex flex-wrap items-end justify-between gap-3">
          {!!saved.length && <label className="grid min-w-0 flex-1 gap-1">Use a saved address
            <select value={selectedAddressId} onChange={(e) => fillSaved(e.target.value)} className="field">
              <option value="">No, enter a new address</option>
              {saved.map((address) => <option key={address.id} value={address.id}>{address.recipient}, {address.street}, {address.city}</option>)}
            </select>
          </label>}
          <button type="button" onClick={() => { setAddressMessage(''); setAddressModalOpen(true) }} className="btn">+ Add saved address</button>
        </div>
        {[
          ['recipient', 'Full name'],
          ['phone', 'Phone'],
          ['street', 'Street address'],
          ['city', 'City'],
        ].map(([name, label]) => (
          <label key={name} className="grid gap-1">
            {label}
            <input name={name} value={delivery[name]} onChange={(e) => { setSelectedAddressId(''); setDelivery((current) => ({ ...current, [name]: e.target.value })) }} required maxLength={name === 'street' ? 300 : 120} className="field" />
          </label>
        ))}
        <label className="grid gap-1">
          State
          <select name="state" value={delivery.state} onChange={(e) => { setSelectedAddressId(''); setDelivery((current) => ({ ...current, state: e.target.value })) }} required className="field">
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
      {addressModalOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-espresso/50 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setAddressModalOpen(false) }}>
        <section role="dialog" aria-modal="true" aria-labelledby="saved-address-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-soft bg-ivory p-6 shadow-xl">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id="saved-address-title" className="text-2xl">Add a saved address</h2>
            <button type="button" aria-label="Close" onClick={() => setAddressModalOpen(false)} className="min-h-11 px-3 text-xl">×</button>
          </div>
          <p className="mb-4 text-sm text-mauve-ink">Save your delivery details to reuse them at checkout.</p>
          <div className="grid gap-3">
            {[['recipient', 'Full name'], ['phone', 'Phone'], ['street', 'Street address'], ['city', 'City']].map(([name, label]) => <label key={name} className="grid gap-1">{label}
              <input value={addressDraft[name]} onChange={(e) => setAddressDraft((current) => ({ ...current, [name]: e.target.value }))} required maxLength={name === 'street' ? 300 : 120} className="field" />
            </label>)}
            <label className="grid gap-1">State
              <select value={addressDraft.state} onChange={(e) => setAddressDraft((current) => ({ ...current, state: e.target.value }))} required className="field">
                <option value="">Choose</option>
                {states.map((state) => <option key={state}>{state}</option>)}
              </select>
            </label>
            {addressMessage && <p role="alert" className="text-sm text-red-800">{addressMessage}</p>}
            <button type="button" onClick={saveAddress} className="btn mt-2 w-full" disabled={savingAddress}>{savingAddress ? 'Saving address…' : 'Save address'}</button>
          </div>
        </section>
      </div>}
    </form>
  )
}
