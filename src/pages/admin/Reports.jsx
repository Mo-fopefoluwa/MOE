import { CardsSkeleton } from '../../components/Skeleton'
import { useEffect, useState } from 'react'
import { list } from '../../services/admin'
import { downloadCsv } from '../../utils/csv'
import { money } from '../../utils/money'
import { toast } from '../../components/Toast'

export default function Reports() {
  const [data, setData] = useState(null)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  useEffect(() => {
    Promise.all([list('orders', '*, order_items(name, label, quantity, unit_price_kobo)', 'created_at'), list('product_variants', '*, products(name)', 'stock')])
      .then(setData).catch((e) => toast(`Error: ${e.message}`))
  }, [])
  if (!data) return <CardsSkeleton height="h-64" />
  const [orders, variants] = data
  const paid = orders.filter((o) => ['paid', 'processing', 'shipped', 'delivered'].includes(o.status) && (!from || o.created_at.slice(0, 10) >= from) && (!to || o.created_at.slice(0, 10) <= to))
  const group = (entries) => Object.entries(entries.reduce((a, [k, n, v]) => { a[k] ??= [0, 0]; a[k][0] += n; a[k][1] += v; return a }, {})).sort((a, b) => b[1][1] - a[1][1]).map(([k, [n, v]]) => [k, n, money(v)])
  const reports = [
    ['Sales by day', ['Date', 'Orders', 'Revenue'], group(paid.map((o) => [o.created_at.slice(0, 10), 1, o.total_kobo]))],
    ['Product performance', ['Product', 'Units', 'Sales'], group(paid.flatMap((o) => o.order_items.map((i) => [`${i.name} (${i.label})`, i.quantity, i.quantity * i.unit_price_kobo])))],
    ['Customer spending', ['Customer', 'Orders', 'Spent'], group(paid.map((o) => [o.email, 1, o.total_kobo]))],
    ['Inventory', ['Product', 'Stock', 'Value'], variants.map((v) => [`${v.products?.name} (${v.label})`, v.stock, money(v.stock * v.price_kobo)])],
  ]
  return (<>
    <h1 className="text-5xl">Reports</h1>
    <div className="my-4 flex flex-wrap gap-3">{[['From', from, setFrom], ['To', to, setTo]].map(([label, v, set]) => <label key={label} className="flex items-center gap-2">{label}<input type="date" value={v} onChange={(e) => set(e.target.value)} className="field" /></label>)}</div>
    <p className="mb-4 text-sm">Sales reports count paid orders only, so they stay empty until payments are added. Dates are in UTC.</p>
    <div className="grid gap-4 xl:grid-cols-2">{reports.map(([title, head, rows]) => <section key={title} className="rounded-2xl border border-rose p-4">
      <div className="flex justify-between"><h2 className="text-3xl">{title}</h2><button onClick={() => downloadCsv(title, [head, ...rows])} className="underline">CSV</button></div>
      <div className="max-h-64 overflow-auto"><table className="w-full text-left text-sm"><thead><tr>{head.map((h) => <th key={h} className="py-2">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r[0]} className="border-t border-rose">{r.map((c, i) => <td key={i} className="py-2">{c}</td>)}</tr>)}</tbody></table>{!rows.length && <p className="py-3 text-sm">No data yet.</p>}</div>
    </section>)}</div>
  </>)
}
