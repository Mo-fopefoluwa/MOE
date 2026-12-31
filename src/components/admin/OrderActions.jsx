import { supabase } from '../../services/supabase'

const next = {
  pending_payment: ['paid', 'cancelled'],
  paid: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
}

export default function OrderActions({ row, notify, onDone }) {
  const submit = async (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const { error } = await supabase.rpc('admin_update_order', {
      p_id: row.id,
      p_status: f.get('status'),
      p_tracking: f.get('tracking'),
    })
    error ? notify(`Error: ${error.message}`) : onDone('Order updated')
  }

  return (
    <form onSubmit={submit} className="mt-4 grid gap-3">
      {row.status === 'pending_payment' && (
        <p className="rounded-xl bg-blush p-3 text-sm">
          This order is awaiting manual payment. Only mark it as paid after the transfer has actually been received.
        </p>
      )}
      <label className="grid gap-1">
        Status
        <select name="status" defaultValue={row.status} className="field">
          {[row.status, ...(next[row.status] ?? [])].map((status) => (
            <option key={status} value={status}>{status.replace('_', ' ')}</option>
          ))}
        </select>
      </label>
      <label className="grid gap-1">
        Tracking number
        <input name="tracking" defaultValue={row.tracking_number ?? ''} className="field" />
      </label>
      <button className="btn">Update order</button>
    </form>
  )
}
