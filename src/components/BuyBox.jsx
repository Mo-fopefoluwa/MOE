import { useState } from 'react'
import { useShop } from '../features/cart/store'
import { money } from '../utils/money'
import { getProduct } from '../services/catalog'

export default function BuyBox({ product, onAdded }) {
  const [variant, setVariant] = useState(product.variants.find((v) => v.stock) ?? product.variants[0])
  const [qty, setQty] = useState(1)
  const [gift, setGift] = useState(false)
  const [added, setAdded] = useState(false)
  const add = useShop((s) => s.add)
  // const box = getProduct('gift-box')
  const box = getProduct('gift-box')
const giftVariant = box?.variants?.[0]
  const change = (n) => setQty(Math.max(1, Math.min(variant.stock, n)))
  const submit = () => {
    onAdded?.()
    add(variant.id, qty)
    // if (gift) add(box.variants[0].id)
    if (gift && giftVariant?.stock > 0) add(giftVariant.id)
    setAdded(true); setTimeout(() => setAdded(false), 1800)
  }
  return (<>
    <p className="mt-3 text-2xl">{money(variant.price)}</p>
    <p className="mt-5 font-medium">Option: <span className="font-normal">{variant.label}</span></p>
    <div className="mt-2 flex flex-wrap gap-2">{product.variants.map((v) => (
      <button key={v.id} aria-pressed={v.id === variant.id} onClick={() => { setVariant(v); setQty(1) }}
        className={`min-h-11 rounded-full border px-5 transition ${v.id === variant.id ? 'border-espresso bg-rose' : 'border-rose hover:border-mauve'} ${v.stock ? '' : 'line-through opacity-50'}`}>{v.label}</button>))}</div>
    <p className="mt-4 text-sm">{!variant.stock ? 'Out of stock' : variant.stock <= 3 ? `Only ${variant.stock} left` : 'In stock'}</p>
    {
    // product.slug !== 'gift-box'
    product.slug !== 'gift-box' && giftVariant?.stock > 0 
    && <label className="mt-3 flex min-h-11 items-center gap-3"><input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} className="size-5 accent-mauve" />Add a gift box
     ({
    //  money(box.variants[0].price)
    //  })
     money(giftVariant.price)})
     </label>}
    <div className="mt-3 flex gap-3">
      <div className="flex items-center rounded-full border border-rose">
        <button onClick={() => change(qty - 1)} aria-label="Less" className="size-11">−</button><span aria-live="polite" className="w-6 text-center">{qty}</span>
        <button onClick={() => change(qty + 1)} aria-label="More" className="size-11">+</button></div>
      <button className="btn flex-1" disabled={!variant.stock} onClick={submit}>{added ? 'Added ♡' : 'Add to bag'}</button>
    </div>
  </>)
}
