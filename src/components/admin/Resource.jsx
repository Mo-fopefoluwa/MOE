import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { addPhoto, list, remove, save } from '../../services/admin'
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
  const [imageFiles, setImageFiles] = useState([])
  const [imagePreviews, setImagePreviews] = useState([])
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
    config.detail?.(row).then(setDetail).catch((e) => notify(e.message))
  }, [])
  useEffect(() => {
    const urls = imageFiles.map((file) => URL.createObjectURL(file))
    setImagePreviews(urls)
    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [imageFiles])
  const act = async (task, done) => { setBusy(true); try { await task(); onDone(done) } catch (e) { setDetail([e.message]) } setBusy(false) }
  const submit = (e) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const values = Object.fromEntries(config.fields.map((f) => [f.name, read(f, form.get(f.name) ?? '')]))
    act(async () => {
      const product = await save(config.table, config.prepare?.(values, row) ?? values, row.id)
      if (config.table === 'products' && imageFiles.length) {
        for (const file of imageFiles) await addPhoto(product, file)
      }
    }, 'Saved')
  }
  return (
    <dialog ref={ref} onClose={onClose} className="ml-auto mr-0 h-dvh max-h-dvh w-full max-w-lg overflow-y-auto bg-ivory p-6 text-espresso">
      <button onClick={() => ref.current.close()} className="float-right min-h-11 underline">Close</button>
      <h2 className="text-3xl">{row.id ? 'Details' : 'New'}: {config.title}</h2>
      {detail && <ul className="my-4 rounded-xl bg-blush p-4 text-sm">{detail.map((line, i) => <li key={i} className="py-1">{line}</li>)}</ul>}
      {config.fields && <form onSubmit={submit} className="mt-4 grid gap-3">
        {config.fields.map((f) => <label key={f.name} className={f.type === 'check' ? 'flex items-center gap-3' : 'grid gap-1'}>{f.label}
          {f.type === 'check' ? <input type="checkbox" name={f.name} defaultChecked={row[f.name]} className="order-first size-5 accent-mauve" />
            : f.type === 'area' ? <textarea name={f.name} defaultValue={row[f.name] ?? ''} rows="3" className="field py-2" />
            : f.type === 'select' ? <select name={f.name} required={f.required} defaultValue={row[f.name] ?? ''} className="field"><option value="">Choose</option>{f.options(lookups).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            : <input name={f.name} required={f.required} type={f.type === 'money' || f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'} min="0" step={f.type === 'money' ? '0.01' : '1'} defaultValue={initial(f, row[f.name])} className="field" />}
        </label>)}
        {config.table === 'products' && <section className="grid gap-3">
          <div className="flex items-end justify-between gap-3">
            <div><h3 className="text-sm font-medium">Product photos</h3><p className="mt-1 text-xs text-mauve-ink">Add clear, well-lit photos of your piece.</p></div>
            {imageFiles.length > 0 && <span className="shrink-0 rounded-full bg-blush px-3 py-1 text-xs">{imageFiles.length} selected</span>}
          </div>
          <label className="group relative flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-rose bg-blush/40 px-5 py-6 text-center transition hover:border-mauve hover:bg-blush">
            <span className="flex size-11 items-center justify-center rounded-full bg-ivory text-mauve-ink shadow-sm transition group-hover:scale-105">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-5" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M4 16.5v2A1.5 1.5 0 005.5 20h13a1.5 1.5 0 001.5-1.5v-2" /></svg>
            </span>
            <span className="text-sm font-medium">Choose product photos</span>
            <span className="text-xs text-mauve-ink">JPG, PNG or WEBP · Select multiple images</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => { setImageFiles((current) => [...current, ...Array.from(e.target.files ?? [])]); e.target.value = '' }} className="sr-only" />
          </label>
          {imageFiles.length > 0 && <div className="grid grid-cols-3 gap-3">
            {imageFiles.map((file, index) => <div key={imagePreviews[index] ?? file.name + index} className="group relative overflow-hidden rounded-xl border border-rose bg-ivory">
              {imagePreviews[index] && <img src={imagePreviews[index]} alt={file.name} className="aspect-square w-full object-cover" />}
              <button type="button" aria-label={`Remove ${file.name}`} className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-espresso/80 text-white shadow transition hover:bg-espresso" onClick={() => setImageFiles((current) => current.filter((_, i) => i !== index))}>×</button>
              <p className="truncate px-2 py-2 text-[11px] text-mauve-ink">{file.name}</p>
            </div>)}
          </div>}
          <p className="text-xs text-mauve-ink">Photos upload securely after you save the product.</p>
        </section>}
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </form>}
      {config.table === 'products' && row.id && <><Photos row={row} notify={notify} /><VariantManager row={row} notify={notify} /></>}
      {config.extra && row.id && <config.extra row={row} notify={notify} />}
      {config.remove && row.id && <button disabled={busy} onClick={() => confirm ? act(async () => { await (config.remove === true ? remove(config.table, row.id) : config.remove(row)) }, 'Deleted') : setConfirm(true)} className="mt-8 min-h-11 text-red-800 underline">{confirm ? 'Tap again to permanently delete' : 'Delete'}</button>}
    </dialog>
  )
}

export default function Resource({ config }) {
  const [rows, setRows] = useState(null)
  const [lookups, setLookups] = useState({})
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(null)
  const [message, setMessage] = useState('')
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
    <p role="status" className="my-3 min-h-6 text-mauve-ink">{message}</p>
    {!rows ? <div className="h-40 animate-pulse rounded-2xl bg-blush" /> : !shown.length ? <p className="rounded-2xl bg-blush p-10 text-center">Nothing here yet.</p>
      : <div className="overflow-x-auto rounded-2xl border border-rose bg-ivory shadow-sm"><table className="w-full text-left text-sm">
        <thead className="bg-blush"><tr>{config.columns.map(([h]) => <th key={h} className="p-3">{h}</th>)}<th /></tr></thead>
        <tbody>{shown.map((r, i) => <motion.tr key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.03 }} className="border-t border-rose hover:bg-blush/60">
          {config.columns.map(([h, get]) => <td key={h} className="p-3">{get(r)}</td>)}
          <td className="p-3 text-right"><button onClick={() => setOpen(r)} className="min-h-11 underline">Open</button></td></motion.tr>)}</tbody>
      </table></div>}
    {open && <Drawer config={config} row={open} lookups={lookups} notify={setMessage} onClose={() => setOpen(null)} onDone={(m) => { setMessage(m); setOpen(null); load() }} />}
  </>)
}
