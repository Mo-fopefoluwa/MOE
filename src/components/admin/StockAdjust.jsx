import { supabase } from '../../services/supabase'

export default function StockAdjust({ row, notify, onDone }) {
  const submit = async (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const { error } = await supabase.rpc('admin_adjust_stock', { p_variant: row.id, p_change: Number(f.get('change')), p_reason: f.get('reason') })
    error ? notify(`Error: ${error.message}`) : onDone('Stock updated')
  }
  return (
    <form onSubmit={submit} className="mt-4 grid gap-3"><p>Current stock: <strong>{row.stock}</strong></p>
      <label className="grid gap-1">Change (e.g. 10 or -2)<input name="change" type="number" step="1" required className="field" /></label>
      <label className="grid gap-1">Reason<input name="reason" required placeholder="Restock, damaged, count correction" className="field" /></label>
      <button className="btn">Adjust stock</button>
    </form>
  )
}
