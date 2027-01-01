import { TableSkeleton } from '../Skeleton'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { toast } from '../Toast'
import { motion } from 'motion/react'
import { list, remove, save } from '../../services/admin'
import Photos from './Photos'
import VariantManager from './VariantManager'

const read = (field, raw) => {
  if (field.type === 'check') return !!raw
  if (field.type === 'list') return raw.split(',').map((s) => s.trim()).filter(Boolean)
  if (raw === '') return field.type === 'area' || field.type === 'text' || !field.type ? '' : null
  if (field.type === 'money') return Math.round(Number(raw) * 100)
  return field.type === 'number' ? Number(raw) : raw
}
const initial = (field, v) => v == null ? '' : field.type === 'money' ? v / 100 : field.type === 'date' ? v.slice(0, 10) : field.type === 'list' ? v.join(', ') : v

function Drawer({ config, row, lookups, onClose, onDone, notify }) {
  const ref = useRef(null)
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [detail, setDetail] = useState(null)
  const [currentRow, setCurrentRow] = useState(row)
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
    config.detail?.(currentRow).then(setDetail).catch((e) => notify(e.message))
  }, [])
  const act = async (task, done) => { setBusy(true); try { const result = await task(); if (result !== false) onDone(done) } catch (e) { setDetail([e.message]); notify(`Error: ${e.message}`) } finally { setBusy(false) } }
  const submit = (e) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const values = Object.fromEntries(config.fields.map((f) => [f.name, read(f, form.get(f.name) ?? '')]))
    act(async () => {
      const saved = await save(config.table, config.prepare?.(values, currentRow) ?? values, currentRow.id)
      if (config.table === 'products' && !currentRow.id) {
        setCurrentRow(saved)
        setDetail(['Product saved. You can now add product photos and variants below.'])
        notify('Product saved. Add its photos and variants below.')
        return false
      }
    }, 'Saved')
  }
  return (
    <dialog ref={ref} onClose={onClose} className="ml-auto mr-0 h-dvh max-h-dvh w-full max-w-lg overflow-y-auto bg-ivory p-6 text-espresso">
      <button onClick={() => ref.current.close()} className="float-right min-h-11 underline">Close</button>
      <h2 className="text-3xl">{currentRow.id ? 'Details' : 'New'}: {config.title}</h2>
      {detail && <ul className="my-4 rounded-xl bg-blush p-4 text-sm">{detail.map((line, i) => <li key={i} className="py-1">{line}</li>)}</ul>}
      {config.fields && <form onSubmit={submit} className="mt-4 grid gap-3">
        {config.fields.map((f) => <label key={f.name} className={f.type === 'check' ? 'flex items-center gap-3' : 'grid gap-1'}>{f.label}
          {f.type === 'check' ? <input type="checkbox" name={f.name} defaultChecked={currentRow[f.name]} className="order-first size-5 accent-mauve" />
            : f.type === 'area' ? <textarea name={f.name} defaultValue={currentRow[f.name] ?? ''} rows="3" className="field py-2" />
            : f.type === 'select' ? <select name={f.name} required={f.required} defaultValue={row[f.name] ?? ''} className="field"><option value="">Choose</option>{f.options(lookups).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            : <input name={f.name} required={f.required} type={f.type === 'money' || f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'} min="0" step={f.type === 'money' ? '0.01' : '1'} defaultValue={initial(f, currentRow[f.name])} className="field" />}
        </label>)}
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </form>}
      {config.table === 'products' && currentRow.id && <><Photos row={currentRow} notify={notify} /><VariantManager row={currentRow} notify={notify} /></>}
      {config.table === 'products' && !currentRow.id && <p className="mt-5 rounded-xl bg-blush p-4 text-sm text-mauve-ink">Save the product details first. Its photo gallery and variant/stock manager will appear here immediately after saving.</p>}
      {config.extra && currentRow.id && <config.extra row={currentRow} notify={notify} onDone={onDone} />}
      {config.remove && currentRow.id && <button disabled={busy} onClick={() => confirm ? act(async () => { await (config.remove === true ? remove(config.table, currentRow.id) : config.remove(currentRow)) }, 'Deleted') : setConfirm(true)} className="mt-8 min-h-11 text-red-800 underline">{confirm ? 'Tap again to permanently delete' : 'Delete'}</button>}
    </dialog>
  )
}

export default function Resource({ config }) {
  const [rows, setRows] = useState(null)
  const [lookups, setLookups] = useState({})
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get('q') ?? '')
  const [open, setOpen] = useState(null)
  const setMessage = toast
  const [params] = useSearchParams()
  useEffect(() => { setQuery(params.get('q') ?? '') }, [params])
  const load = async () => {
    try {
      setRows(await list(config.table, config.select, config.order, config.ascending))
      setLookups(Object.fromEntries(await Promise.all(Object.entries(config.lookups ?? {}).map(async ([k, t]) => [k, await list(t, '*', 'name')]))))
    } catch (e) { setMessage(e.message); setRows([]) }
  }
  useEffect(() => { load() }, [])
  const shown = (rows ?? []).filter((r) => config.columns.some(([, get]) => String(get(r)).toLowerCase().includes(query.toLowerCase())))
  const exportCsv = () => {
    const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`
    const csv = [config.columns.map(([h]) => h), ...shown.map((r) => config.columns.map(([, get]) => get(r)))].map((l) => l.map(cell).join(',')).join('\n')
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), download: `${config.table}.csv` })
    a.click(); URL.revokeObjectURL(a.href)
  }
  return (<>
    <div className="flex flex-wrap items-center gap-3"><h1 className="mr-auto text-5xl">{config.title}</h1>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label="Search" className="field" />
      <button onClick={exportCsv} className="min-h-11 underline">Export CSV</button>
      {config.create && <button className="btn" onClick={() => setOpen({})}>Add new</button>}</div>
    <div className="h-4" />
    {!rows ? <TableSkeleton /> : !shown.length ? <p className="rounded-2xl bg-blush p-10 text-center">Nothing here yet.</p>
      : <div className="max-h-[65vh] overflow-auto rounded-2xl border border-rose bg-ivory shadow-sm"><table className="w-full text-left text-sm">
        <thead className="sticky top-0 z-10 bg-blush"><tr>{config.columns.map(([h]) => <th key={h} className="p-3">{h}</th>)}<th /></tr></thead>
        <tbody>{shown.map((r, i) => <motion.tr key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.03 }} className="border-t border-rose hover:bg-blush/60">
          {config.columns.map(([h, get]) => <td key={h} className="p-3">{get(r)}</td>)}
          <td className="p-3 text-right"><button onClick={() => setOpen(r)} className="min-h-11 underline">Open</button></td></motion.tr>)}</tbody>
      </table></div>}
    {open && <Drawer config={config} row={open} lookups={lookups} notify={setMessage} onClose={() => setOpen(null)} onDone={(m) => { setMessage(m); setOpen(null); load() }} />}
  </>)
}
