import { confirm } from '../Confirm'
import { useEffect, useState } from 'react'
import { addPhoto, photoUrl, photosOf, remove, removeFiles, save, variantsOf } from '../../services/admin'
import { money } from '../../utils/money'

const blank = { label: '', sku: '', price: '', sale: '', stock: '0', low: '3' }
const skuFor = (product, label) => `${product.slug || product.name}${label}`
  .toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 42)

export default function VariantManager({ row, notify }) {
  const [variants, setVariants] = useState([])
  const [photos, setPhotos] = useState([])
  const [form, setForm] = useState(blank)
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = async () => {
    const [nextVariants, nextPhotos] = await Promise.all([variantsOf(row.id), photosOf(row.id)])
    setVariants(nextVariants)
    setPhotos(nextPhotos)
  }
  useEffect(() => { load().catch((e) => notify(e.message)) }, [row.id])

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const startEdit = (variant) => {
    setEditing(variant.id)
    setForm({ label: variant.label, sku: variant.sku, price: String(variant.price_kobo / 100),
      sale: variant.sale_price_kobo == null ? '' : String(variant.sale_price_kobo / 100),
      stock: String(variant.stock), low: String(variant.low_stock_at) })
  }
  const reset = () => { setEditing(null); setForm(blank) }
  const submit = async (e) => {
    e.preventDefault()
    if (!form.label.trim()) return notify('Enter a variant name.')
    setBusy(true)
    try {
      const values = {
        product_id: row.id,
        label: form.label.trim(),
        sku: form.sku.trim() || skuFor(row, form.label),
        price_kobo: Math.round(Number(form.price) * 100),
        sale_price_kobo: form.sale === '' ? null : Math.round(Number(form.sale) * 100),
        stock: Number(form.stock),
        low_stock_at: Number(form.low),
      }
      if (!Number.isFinite(values.price_kobo) || values.price_kobo < 0 ||
        (values.sale_price_kobo != null && (values.sale_price_kobo < 0 || values.sale_price_kobo > values.price_kobo)) ||
        !Number.isInteger(values.stock) || values.stock < 0 || !Number.isInteger(values.low_stock_at) || values.low_stock_at < 0) {
        throw new Error('Check the price, sale price and stock values.')
      }
      if (editing) {
        const { product_id, ...changes } = values
        await save('product_variants', changes, editing)
      } else {
        await save('product_variants', values)
      }
      await load()
      reset()
      notify(editing ? 'Variant updated.' : 'Variant added.')
    } catch (error) { notify(error.message) } finally { setBusy(false) }
  }
  const upload = async (variant, files) => {
    setBusy(true)
    try {
      for (const file of files) await addPhoto(row, file, variant.id)
      await load()
      notify(`Photos added to ${variant.label}.`)
    } catch (error) { notify(error.message) } finally { setBusy(false) }
  }
  const deleteVariant = async (variant) => {
    if (!await confirm(`Delete the ${variant.label} variant? Its linked photos will become general product photos.`)) return
    setBusy(true)
    try { await remove('product_variants', variant.id); await load(); notify('Variant deleted.') }
    catch (error) { notify(error.message) } finally { setBusy(false) }
  }
  const deletePhoto = async (photo) => {
    if (!await confirm('Delete this variant photo?')) return
    setBusy(true)
    try { await remove('product_images', photo.id); await removeFiles([photo.path]); await load(); notify('Photo deleted.') }
    catch (error) { notify(error.message) } finally { setBusy(false) }
  }

  return (
    <section className="mt-6 border-t border-rose pt-5">
      <div className="mb-4"><h3 className="text-2xl">Variants & stock</h3><p className="mt-1 text-sm text-mauve-ink">Manage each finish or option separately. Stock is tracked per variant.</p></div>
      {variants.length > 0 && <div className="mb-5 grid gap-3">
        {variants.map((variant) => {
          const images = photos.filter((photo) => photo.variant_id === variant.id)
          return <article key={variant.id} className="rounded-2xl border border-rose bg-ivory p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h4 className="font-medium">{variant.label}</h4><p className="text-xs text-mauve-ink">{variant.sku}</p>
                <p className="mt-1 text-sm">{money(variant.sale_price_kobo ?? variant.price_kobo)} · <strong>{variant.stock}</strong> in stock</p>
                <p className="text-xs text-mauve-ink">Low-stock alert at {variant.low_stock_at}</p></div>
              <div className="flex gap-3 text-sm"><button type="button" className="underline" onClick={() => startEdit(variant)}>Edit</button>
                <button type="button" disabled={busy} className="text-red-800 underline" onClick={() => deleteVariant(variant)}>Delete</button></div>
            </div>
            {images.length > 0 && <div className="mt-3 grid grid-cols-4 gap-2">{images.map((photo) => <div key={photo.id} className="relative">
              <img src={photoUrl(photo.path)} alt={photo.alt || variant.label} className="aspect-square w-full rounded-lg object-cover" />
              <button type="button" disabled={busy} onClick={() => deletePhoto(photo)} aria-label="Delete variant photo" className="absolute right-1 top-1 rounded-full bg-espresso/80 px-2 text-white">×</button>
            </div>)}</div>}
            <label className="mt-3 inline-flex min-h-10 cursor-pointer items-center text-sm underline">
              Add {variant.label} photos
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} className="sr-only"
                onChange={(e) => { const files = Array.from(e.target.files ?? []); if (files.length) upload(variant, files); e.target.value = '' }} />
            </label>
          </article>
        })}
      </div>}
      {!variants.length && <p className="mb-4 rounded-xl bg-blush p-4 text-sm">No variants yet. Add the first finish below.</p>}
      <form onSubmit={submit} className="grid gap-3 rounded-2xl bg-blush/60 p-4">
        <h4 className="font-medium">{editing ? 'Edit variant' : 'Add a variant'}</h4>
        <label className="grid gap-1 text-sm">Option name<input className="field" required placeholder="Gold, Silver, Rose Gold…" value={form.label} onChange={(e) => update('label', e.target.value)} /></label>
        <label className="grid gap-1 text-sm">SKU (leave blank to generate)<input className="field" value={form.sku} onChange={(e) => update('sku', e.target.value)} placeholder="MOE-HOOP-GOLD" /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1 text-sm">Price (₦)<input className="field" type="number" min="0" step="0.01" required value={form.price} onChange={(e) => update('price', e.target.value)} /></label>
          <label className="grid gap-1 text-sm">Sale price (₦)<input className="field" type="number" min="0" step="0.01" value={form.sale} onChange={(e) => update('sale', e.target.value)} /></label>
          <label className="grid gap-1 text-sm">Available stock<input className="field" type="number" min="0" step="1" required value={form.stock} onChange={(e) => update('stock', e.target.value)} /></label>
          <label className="grid gap-1 text-sm">Low-stock alert at<input className="field" type="number" min="0" step="1" required value={form.low} onChange={(e) => update('low', e.target.value)} /></label>
        </div>
        <div className="flex flex-wrap gap-3"><button className="btn" disabled={busy}>{busy ? 'Saving…' : editing ? 'Update variant' : 'Add variant'}</button>
          {editing && <button type="button" className="min-h-11 underline" onClick={reset}>Cancel</button>}</div>
      </form>
    </section>
  )
}
