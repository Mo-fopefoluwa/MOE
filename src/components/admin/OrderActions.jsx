import { useState } from 'react'
import { supabase } from '../../services/supabase'

const labels = { pending_payment: 'Awaiting payment', paid: 'Payment received', processing: 'Processing', shipped: 'Sent out for delivery', delivered: 'Delivered', cancelled: 'Cancelled' }
const next = { pending_payment: ['paid', 'cancelled'], paid: ['processing', 'shipped', 'delivered', 'cancelled'], processing: ['shipped', 'delivered', 'cancelled'], shipped: ['delivered'] }

export default function OrderActions({ row, notify, onDone }) {
  const [tracking, setTracking] = useState(row.tracking_number ?? '')
  const [busy, setBusy] = useState(false)
  const update = async (status) => {
    if (status === 'paid' && !window.confirm('Has the money actually arrived?')) return
    if (status === 'cancelled' && !window.confirm('Cancel this order?')) return
    setBusy(true)
    const { error } = await supabase.rpc('admin_update_order', { p_id: row.id, p_status: status, p_tracking: tracking })
    setBusy(false)
    error ? notify(`Error: ${error.message}`) : onDone(status === row.status ? 'Tracking number saved' : `Order marked: ${labels[status]}`)
  }
  return (
    <div className="mt-4 grid gap-3">
      <p>Current status: <strong>{labels[row.status] ?? row.status}</strong></p>
      <label className="grid gap-1">Tracking number (optional)<input value={tracking} onChange={(e) => setTracking(e.target.value)} maxLength={100} className="field" /></label>
      <button type="button" disabled={busy} onClick={() => update(row.status)} className="min-h-11 underline">Save tracking number only</button>
      {(next[row.status] ?? []).map((s) => <button key={s} type="button" disabled={busy} onClick={() => update(s)}
        className={s === 'cancelled' ? 'min-h-11 text-red-800 underline' : 'btn'}>{s === 'cancelled' ? 'Cancel order' : `Mark as: ${labels[s]}`}</button>)}
    </div>
  )
}
