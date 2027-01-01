import { CardsSkeleton } from './Skeleton'
import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'
import { money } from '../utils/money'

const steps = [
  { key: 'pending_payment', label: 'Order received' },
  { key: 'paid', label: 'Confirmed' },
  { key: 'processing', label: 'Preparing' },
  { key: 'shipped', label: 'On its way' },
  { key: 'delivered', label: 'Delivered' },
]

const statusCopy = {
  pending_payment: 'We’ve received your order. We’ll contact you to confirm delivery and arrange payment.',
  paid: 'Your order is confirmed. We’ll start preparing it shortly.',
  processing: 'Your pieces are being prepared with care.',
  shipped: 'Your order has been dispatched and is on its way to you.',
  delivered: 'Your order has been delivered. We hope you love your pieces!',
  cancelled: 'This order has been cancelled. Please contact us if you need help.',
  refunded: 'This order has been refunded.',
}

const dateLabel = (value) => new Intl.DateTimeFormat('en-NG', {
  day: 'numeric', month: 'long', year: 'numeric',
}).format(new Date(value))

export default function OrderHistory({ userId }) {
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState('')
  const [view, setView] = useState('All')
  const inView = (o) => view === 'All' || view === (['delivered'].includes(o.status) ? 'Delivered' : ['cancelled', 'refunded'].includes(o.status) ? 'Cancelled' : 'Active')

  useEffect(() => {
    let active = true
    supabase.from('orders')
      .select('id, status, total_kobo, tracking_number, created_at, order_items(name, label, quantity)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data, error: requestError }) => {
        if (!active) return
        if (requestError) setError('We couldn’t load your orders right now. Please refresh and try again.')
        else setOrders(data ?? [])
      })
    return () => { active = false }
  }, [userId])

  return (
    <section className="mt-12">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-accent text-mauve-ink">Your MOÉ purchases</p>
          <h2 className="text-3xl">My orders</h2>
        </div>
        {orders?.length > 0 && <p className="text-sm text-mauve-ink">{orders.length} {orders.length === 1 ? 'order' : 'orders'}</p>}
      </div>

      {orders === null && !error && <CardsSkeleton count={2} height="h-48" />}
      {error && <p role="alert" className="rounded-2xl border border-rose bg-blush p-5 text-sm">{error}</p>}
      {orders?.length === 0 && (
        <div className="rounded-2xl border border-rose bg-blush/60 p-6">
          <h3 className="text-xl">Your next favourite piece is waiting.</h3>
          <p className="mt-2 text-sm text-mauve-ink">When you place an order, you’ll be able to follow its progress here.</p>
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-2">{['All', 'Active', 'Delivered', 'Cancelled'].map((v) => <button key={v} onClick={() => setView(v)} aria-pressed={v === view} className={`min-h-11 rounded-full border border-mauve px-4 text-sm ${v === view ? 'bg-mauve text-white' : ''}`}>{v}</button>)}</div>
      {!!orders?.length && !orders.some(inView) && <p>No orders in this group.</p>}
      <div className="grid gap-4">
        {orders?.filter(inView).map((order) => {
          const cancelled = ['cancelled', 'refunded'].includes(order.status)
          const activeStep = steps.findIndex((step) => step.key === order.status)
          const current = steps[Math.max(0, activeStep)]
          return (
            <article key={order.id} className="rounded-2xl border border-rose bg-white/80 p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[.16em] text-mauve-ink">Placed {dateLabel(order.created_at)}</p>
                  <h3 className="mt-1 text-xl">{cancelled ? (order.status === 'cancelled' ? 'Order cancelled' : 'Order refunded') : current.label}</h3>
                </div>
                <span className="rounded-full border border-rose bg-blush px-3 py-1 text-xs font-medium capitalize">
                  {order.status === 'pending_payment' ? 'Awaiting confirmation' : order.status.replace('_', ' ')}
                </span>
              </div>

              <p className="mt-3 text-sm text-mauve-ink">{statusCopy[order.status] ?? 'We’ll update your order progress here.'}</p>

              {!cancelled && (
                <ol aria-label="Order progress" className="mt-6 grid grid-cols-5 gap-1">
                  {steps.map((step, index) => {
                    const complete = index <= activeStep
                    const currentStep = index === activeStep
                    return (
                      <li key={step.key} className="min-w-0 text-center">
                        <span className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full border text-[10px] ${complete ? 'border-mauve bg-mauve text-white' : 'border-rose bg-ivory text-mauve-ink'}`}>
                          {complete ? '✓' : index + 1}
                        </span>
                        <span className={`mt-2 block text-[10px] leading-tight sm:text-xs ${currentStep ? 'font-semibold text-mauve-ink' : 'text-mauve-ink/70'}`}>{step.label}</span>
                      </li>
                    )
                  })}
                </ol>
              )}

              <details className="mt-5 border-t border-rose/70 pt-4">
                <summary className="cursor-pointer text-sm font-medium">Items and total · {money(order.total_kobo)}</summary>
                <div className="mt-2 grid gap-2">
                  {(order.order_items ?? []).map((item, index) => (
                    <p key={index} className="flex flex-wrap justify-between gap-x-4 text-sm">
                      <span>{item.quantity} × {item.name}{item.label ? ` · ${item.label}` : ''}</span>
                    </p>
                  ))}
                </div>
                {order.tracking_number && (
                  <p className="mt-3 rounded-xl bg-blush/70 px-3 py-2 text-sm">
                    <span className="font-medium">Tracking reference:</span> {order.tracking_number}
                  </p>
                )}
                <p className="mt-4 flex justify-between border-t border-rose/70 pt-3">
                  <span className="text-sm text-mauve-ink">Order total</span>
                  <strong>{money(order.total_kobo)}</strong>
                </p>
              </details>
            </article>
          )
        })}
      </div>
    </section>
  )
}
