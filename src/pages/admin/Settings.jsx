import { TableSkeleton } from '../../components/Skeleton'
import { useEffect, useState } from 'react'
import { list, save } from '../../services/admin'
import { toast } from '../../components/Toast'

const fields = [['storeName', 'Store name'], ['tagline', 'Homepage headline'], ['description', 'Description'], ['announcement', 'Announcement bar'], ['email', 'Contact email'], ['phone', 'Phone'], ['instagram', 'Instagram link'], ['tiktok', 'TikTok link'], ['freeShippingThreshold', 'Free delivery from (₦)']]

export default function Settings() {
  const [brand, setBrand] = useState(null)
  useEffect(() => { list('store_settings').then(([row]) => setBrand(row?.brand ?? {})).catch((e) => toast(`Error: ${e.message}`)) }, [])
  if (!brand) return <TableSkeleton />
  const submit = async (e) => {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(e.currentTarget))
    values.freeShippingThreshold = values.freeShippingThreshold ? Math.round(values.freeShippingThreshold * 100) : ''
    try { await save('store_settings', { brand: { ...brand, ...values } }, 1); setBrand({ ...brand, ...values }); toast('Settings saved. Reload the shop to see them.') } catch (err) { toast(`Error: ${err.message}`) }
  }
  return (<>
    <h1 className="text-5xl">Store settings</h1><p className="mt-2 text-sm">Leave a field blank to use siteConfig.js.</p>
    <form onSubmit={submit} className="mt-6 grid max-w-xl gap-3 rounded-2xl border border-rose p-5">
      {fields.map(([name, label]) => <label key={name} className="grid gap-1">{label}<input name={name} type={name === 'freeShippingThreshold' ? 'number' : 'text'} min="0"
        defaultValue={name === 'freeShippingThreshold' && brand[name] ? brand[name] / 100 : brand[name] ?? ''} className="field" /></label>)}
      <button className="btn">Save settings</button>
    </form>
  </>)
}
