import { CardsSkeleton } from '../../components/Skeleton'
import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { list } from '../../services/admin'
import { money } from '../../utils/money'

const Bars = ({ title, items, format = (v) => v, empty }) => {
  const max = Math.max(1, ...items.map(([, v]) => v))
  return (
    <section className="self-start rounded-2xl border border-rose bg-ivory p-5">
      <h2 className="mb-4 text-3xl">{title}</h2>
      <div className="soft-scroll max-h-72 overflow-y-auto pr-2">
        {!items.length ? <p className="text-sm">{empty}</p> : items.map(([label, v], i) => (
          <div key={label + i} className="mb-2 grid grid-cols-[1fr_1fr_auto] items-center gap-3 text-sm">
            <span>{label}</span>
            <span className="h-2 rounded-full bg-blush">
              <motion.span initial={{ width: 0 }} animate={{ width: `${(v / max) * 100}%` }} className="block h-2 rounded-full bg-gold" />
            </span>
            <span>{format(v)}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
export default function Overview() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    Promise.all([list('orders', '*, order_items(name, quantity)', 'created_at', false), list('product_variants', '*, products(name)', 'stock'), list('profiles'), list('products')])
      .then(setData).catch((e) => setError(e.message))
  }, [])
  if (error) return <p role="alert">{error}</p>
  if (!data) return <CardsSkeleton count={6} />
  const [orders, variants, customers, products] = data
  const paid = orders.filter((o) => ['paid', 'processing', 'shipped', 'delivered'].includes(o.status))
  const revenue = paid.reduce((a, o) => a + o.total_kobo, 0)
  const byDay = {}, sold = {}
  paid.forEach((o) => {
    const day = o.created_at.slice(0, 10)
    byDay[day] = (byDay[day] ?? 0) + o.total_kobo
    o.order_items.forEach((i) => { sold[i.name] = (sold[i.name] ?? 0) + i.quantity })
  })
  const stats = [['Revenue', money(revenue)], ['Orders', orders.length], ['Average order', money(paid.length ? revenue / paid.length : 0)], ['Pending', orders.filter((o) => o.status === 'pending_payment').length], ['Customers', customers.length], ['Products', products.length]]
  return (<>
    <div className="rounded-3xl bg-espresso p-8 text-ivory"><p className="font-accent text-gold">Studio</p><h1 className="text-5xl">Overview</h1></div>
    <div className="my-5 grid grid-cols-2 gap-4 lg:grid-cols-3">{stats.map(([label, value], i) => <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} whileHover={{ y: -4 }} className="rounded-2xl bg-blush p-5"><p className="text-sm">{label}</p><p className="font-display text-4xl">{value}</p></motion.div>)}</div>
    <div className="grid gap-4 lg:grid-cols-2">
      <Bars title="Revenue by day" items={Object.entries(byDay).sort().slice(-14)} format={money} empty="No paid orders yet." />
      <Bars title="Best sellers" items={Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5)} empty="No sales yet." />
      <Bars title="Low stock" items={variants.filter((v) => v.stock <= v.low_stock_at).map((v) => [`${v.products?.name}, ${v.label}`, v.stock])} empty="Nothing is running low." />
      <Bars title="Recent orders" items={orders.slice(0, 5).map((o) => [`#${o.number} ${o.status}`, o.total_kobo])} format={money} empty="No orders yet." />
    </div>
  </>)
}
