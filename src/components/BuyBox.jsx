import { useState } from 'react'
import { useShop } from '../features/cart/store'
import { money } from '../utils/money'
import { getProduct } from '../services/catalog'

export default function BuyBox({ product, variant, onVariantChange, onAdded }) {
  const [qty, setQty] = useState(1)
  const [gift, setGift] = useState(false)
  const [added, setAdded] = useState(false)
  const add = useShop((s) => s.add)
  const box = getProduct('gift-box')
  const change = (n) => setQty(Math.max(1, Math.min(variant.stock, n)))
  const submit = () => {
    onAdded?.()
    add(variant.id, qty)
    if (gift && box) add(box.variants[0].id)
    setAdded(true); setTimeout(() => setAdded(false), 1800)
  }
  return (
    <div className="product-buybox">
      <p className="product-price">{money(variant.price)}</p>
      <div className="product-option-heading mt-6">
        <span>Choose your option</span><span>{variant.label}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {product.variants.map((v) => (
          <button key={v.id} aria-pressed={v.id === variant.id} onClick={() => { onVariantChange(v); setQty(1) }}
            className="product-variant" disabled={!v.stock}>
            {v.label}
          </button>
        ))}
      </div>
      <p className={`product-stock mt-4 ${!variant.stock ? 'is-out' : variant.stock <= 3 ? 'is-low' : ''}`}>
        <span aria-hidden="true" className="product-stock-dot" />
        {!variant.stock ? 'Out of stock' : variant.stock <= 3 ? `Only ${variant.stock} left` : 'In stock and ready to ship'}
      </p>
      {box && product.slug !== 'gift-box' && (
        <label className="product-gift mt-4">
          <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} />
          <span>Add a gift box</span><strong>{money(box.variants[0].price)}</strong>
        </label>
      )}
      <div className="product-cart-row mt-5 flex gap-3">
        <div className="product-quantity" aria-label="Quantity">
          <button onClick={() => change(qty - 1)} aria-label="Decrease quantity" disabled={qty <= 1}>−</button>
          <span aria-live="polite">{qty}</span>
          <button onClick={() => change(qty + 1)} aria-label="Increase quantity" disabled={qty >= variant.stock}>+</button>
        </div>
        <button className="product-add-button" disabled={!variant.stock} onClick={submit}>
          {added ? 'Added to bag  ♡' : 'Add to bag'}
        </button>
      </div>
    </div>
  )
}
