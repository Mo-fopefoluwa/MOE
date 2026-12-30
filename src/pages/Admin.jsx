import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { AlertTriangle, Banknote, Gem, ShoppingBag, Users } from 'lucide-react'
import { useAuth } from '../features/auth/AuthProvider'
import { useAdminStatus } from '../features/auth/useIsAdmin'
import { supabase } from '../services/supabase'
import { FadeUp } from '../components/motion'
import { money } from '../utils/money'

const card = 'rounded-2xl border border-rose bg-ivory p-5 shadow-sm'

export default function Admin() {
  const { user } = useAuth()
  const { admin, error: accessError } = useAdminStatus()
  const [tab, setTab] = useState('Overview')
  const [data, setData] = useState(null)
  const [message, setMessage] = useState('')
  const load = async () => {
    const res = await Promise.all([
      supabase.from('products').select('id, name, slug, published, product_variants(id, label, sku, price_kobo, stock, low_stock_at)').order('name'),
      supabase.from('orders').select('id, number, email, status, total_kobo, created_at').order('created_at', { ascending: false }),
      supabase.from('profiles').select('id, full_name, phone, created_at'),
      supabase.from('categories').select('id, name'),
    ])
    const failed = res.find((r) => r.error)
    if (failed) return setMessage(failed.error.message)
    const [products, orders, customers, categories] = res.map((r) => r.data)
    setData({ products, orders, customers, categories })
  }
  useEffect(() => { if (admin) load() }, [admin])
  if (admin === null) return <p className="wrap mt-10">Checking access…</p>
  if (!user) return <Navigate to="/login?next=/admin" replace />
  if (!admin) return (
    <div className="wrap mt-10 max-w-xl"><h1 className="text-4xl">No dashboard access yet</h1>
      <p className="mt-4">Signed in as <strong>{user.email}</strong></p>
      <p className="mt-2 break-all text-sm">User ID: {user.id}</p>
      <p className="mt-4">{accessError ? `Database error: ${accessError}` : 'The database says this account is not in admin_users.'}</p>
    </div>
  )
  if (!data) return <p className="wrap mt-10">{message || 'Loading dashboard…'}</p>

  const run = async (request) => {
    const { error } = await request
    setMessage(error ? error.message : 'Saved. Reload the shop to see it.')
    if (!error) await load()
  }
  const add = async (e) => {
    e.preventDefault()
    const form = e.currentTarget, f = Object.fromEntries(new FormData(form))
    const slug = `${f.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`
    const { data: product, error } = await supabase.from('products').insert({ name: f.name, slug, category_id: f.category, description: f.description }).select('id').single()
    if (error) return setMessage(error.message)
    form.reset()
    run(supabase.from('product_variants').insert({ product_id: product.id, label: 'One size', sku: `${slug}-1`, price_kobo: Math.round(f.price * 100), stock: +f.stock }))
  }
  const upload = async (product, file) => {
    if (!file) return
    const path = `${product.id}/${Date.now()}.${file.name.split('.').pop()}`
    const { error } = await supabase.storage.from('products').upload(path, file)
    if (error) return setMessage(error.message)
    run(supabase.from('product_images').insert({ product_id: product.id, path, alt: product.name, position: Math.floor(Date.now() / 1000) }))
  }
  const variants = data.products.flatMap((p) => p.product_variants.map((v) => ({ ...v, name: p.name })))
  const low = variants.filter((v) => v.stock <= v.low_stock_at)
  const paid = data.orders.filter((o) => ['paid', 'processing', 'shipped', 'delivered'].includes(o.status))
  const revenue = paid.reduce((t, o) => t + o.total_kobo, 0)
  const top = Math.max(1, ...variants.map((v) => v.stock))
  const stats = [[Banknote, 'Revenue', money(revenue)], [ShoppingBag, 'Orders', data.orders.length], [Users, 'Customers', data.customers.length], [Gem, 'Products', data.products.length], [AlertTriangle, 'Low stock', low.length]]

  return (
    <div className="wrap mt-8">
      <div className="rounded-3xl bg-espresso p-8 text-ivory"><p className="font-accent text-gold">Studio</p><h1 className="text-5xl">Your dashboard</h1></div>
      <div className="my-6 flex flex-wrap gap-2">{['Overview', 'Products', 'Orders', 'Customers'].map((t) => <button key={t} onClick={() => { setTab(t); setMessage('') }} aria-pressed={t === tab} className={`min-h-11 rounded-full border border-gold px-5 ${t === tab ? 'bg-espresso text-ivory' : ''}`}>{t}</button>)}</div>
      <p role="status" className="mb-3 text-mauve-ink">{message}</p>
      {tab === 'Overview' && <>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">{stats.map(([Icon, label, value], i) => <FadeUp key={label} delay={i * 0.07}><div className={card}><Icon className="text-mauve" /><p className="mt-3 text-sm">{label}</p><p className="font-display text-3xl">{value}</p></div></FadeUp>)}</div>
        <div className={`${card} mt-6`}><h2 className="mb-4 text-3xl">Stock levels</h2>{variants.map((v) => <div key={v.id} className="mb-2 grid grid-cols-[1fr_1fr_2rem] items-center gap-3 text-sm"><span>{v.name}, {v.label}</span>
          <span className="h-2 rounded-full bg-blush"><span className={`block h-2 rounded-full ${v.stock <= v.low_stock_at ? 'bg-mauve' : 'bg-gold'}`} style={{ width: `${(v.stock / top) * 100}%` }} /></span><span>{v.stock}</span></div>)}</div>
      </>}
      {tab === 'Products' && <div className="grid gap-4">
        <form onSubmit={add} className={`${card} grid gap-3 md:grid-cols-3`}><h2 className="text-3xl md:col-span-3">Add a product (saved as hidden)</h2>
          <input name="name" required placeholder="Name" aria-label="Name" className="field" />
          <select name="category" required aria-label="Category" className="field">{data.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <input name="price" type="number" min="0" required placeholder="Price in ₦" aria-label="Price in naira" className="field" />
          <input name="stock" type="number" min="0" required placeholder="Stock" aria-label="Stock" className="field" />
          <input name="description" placeholder="Description" aria-label="Description" className="field" />
          <button className="btn">Add product</button></form>
        {data.products.map((p) => <div key={p.id} className={card}>
          <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-2xl">{p.name}</h3>
            <label className="cursor-pointer text-sm underline">Upload photo<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => upload(p, e.target.files[0])} /></label>
            <button onClick={() => run(supabase.from('products').update({ published: !p.published }).eq('id', p.id))} className={`rounded-full px-4 py-2 text-sm ${p.published ? 'bg-rose' : 'border border-mauve'}`}>{p.published ? 'Live: hide' : 'Hidden: publish'}</button></div>
          {p.product_variants.map((v) => <form key={`${v.id}-${v.price_kobo}-${v.stock}`} onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget.elements; run(supabase.from('product_variants').update({ price_kobo: Math.round(f.price.value * 100), stock: +f.stock.value }).eq('id', v.id)) }} className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <span className="w-28">{v.label}</span><label>₦ <input name="price" type="number" min="0" defaultValue={v.price_kobo / 100} className="field w-28" /></label>
            <label>Stock <input name="stock" type="number" min="0" defaultValue={v.stock} className="field w-20" /></label><button className="underline">Save</button></form>)}
        </div>)}
      </div>}
      {tab === 'Orders' && <div className={card}>{data.orders.length ? data.orders.map((o) => <p key={o.id} className="flex flex-wrap justify-between gap-2 border-b border-rose py-3"><span>#{o.number} {o.email}</span><span>{o.status}</span><span>{money(o.total_kobo)}</span></p>) : <p>No orders yet. They will appear once payments are added.</p>}</div>}
      {tab === 'Customers' && <div className={card}>{data.customers.map((c) => <p key={c.id} className="flex justify-between border-b border-rose py-3"><span>{c.full_name || 'No name yet'}</span><span>{c.phone}</span></p>)}</div>}
      <Link to="/shop" className="mt-6 inline-block underline">View the shop</Link>
    </div>
  )
}
