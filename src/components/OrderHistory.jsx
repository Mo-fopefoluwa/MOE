import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'
import { money } from '../utils/money'
import { toast } from './Toast'

export default function OrderHistory({ userId }) {
  const [orders, setOrders] = useState(null)
  useEffect(() => {
    supabase.from('orders').select('id, number, status, total_kobo, tracking_number, order_items(name, label, quantity)').eq('user_id', userId).order('created_at', { ascending: false })
      .then(({ data, error }) => { if (error) toast(`Error: ${error.message}`); setOrders(data ?? []) })
  }, [userId])
  return (
    <section className="mt-10"><h2 className="text-3xl">My orders</h2>
      {orders && !orders.length && <p>No orders yet.</p>}
      {orders?.map((o) => <details key={o.id} className="mt-3 rounded-2xl border border-rose p-4"><summary>#{o.number}, {o.status.replace('_', ' ')}, {money(o.total_kobo)}</summary>
        {o.order_items.map((i, n) => <p key={n}>{i.quantity} × {i.name} ({i.label})</p>)}{o.tracking_number && <p>Tracking: {o.tracking_number}</p>}</details>)}
    </section>
  )
}
