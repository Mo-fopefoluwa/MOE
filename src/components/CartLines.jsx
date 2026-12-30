import { Link } from 'react-router'
import { useShop } from '../features/cart/store'
import { getVariant } from '../services/catalog'
import { money } from '../utils/money'
import { siteConfig } from '../config/siteConfig'
import ProductImage from './ProductImage'

export default function CartLines() {
  const { items, setQty, setCartOpen } = useShop()
  const lines = Object.entries(items).map(([id, qty]) => ({ id, qty, ...getVariant(id) })).filter((l) => l.variant)
  if (!lines.length) return <p className="mt-8">Your bag is empty. Add a piece from the shop.</p>
  const subtotal = lines.reduce((sum, l) => sum + l.qty * l.variant.price, 0)
  const left = siteConfig.freeShippingThreshold - subtotal

  return (<>
    {lines.map((l) => (
      <div key={l.id} className="mt-5 flex min-w-0 flex-col gap-3 border-b border-rose pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3 sm:flex-1">
          <div className="w-20 shrink-0 overflow-hidden rounded-soft bg-blush sm:w-24">
            <ProductImage product={{ ...l.product, image: l.variant.images?.[0] || l.product.images?.[0] || l.product.image }} />
          </div>
          <div className="min-w-0">
          <p className="break-words font-medium">{l.product.name}</p>
          <p className="text-sm">{l.variant.label}, {money(l.variant.price)}</p>
          <button onClick={() => setQty(l.id, 0)} className="mt-1 min-h-8 text-sm text-mauve-ink underline">Remove</button>
          </div>
        </div>
        <div className="flex w-fit shrink-0 items-center rounded-full border border-rose" aria-label={`Quantity controls for ${l.product.name}`}>
          <button type="button" onClick={() => setQty(l.id, l.qty - 1)} disabled={l.qty <= 1}
            aria-label={`Decrease ${l.product.name} quantity`} className="grid size-11 place-items-center rounded-full text-xl disabled:opacity-30">−</button>
          <span aria-live="polite" className="min-w-8 text-center tabular-nums">{l.qty}</span>
          <button type="button" onClick={() => setQty(l.id, l.qty + 1)} disabled={l.qty >= l.variant.stock}
            aria-label={`Increase ${l.product.name} quantity`} className="grid size-11 place-items-center rounded-full text-xl disabled:opacity-30">+</button>
        </div>
      </div>
    ))}
    <p className="mt-6 flex justify-between text-lg"><span>Subtotal</span><strong>{money(subtotal)}</strong></p>
    <p className="mt-2 text-sm">{left > 0 ? `Add ${money(left)} for free delivery.` : 'You qualify for free delivery.'}</p>
    <Link to="/checkout" onClick={() => setCartOpen(false)} className="btn mt-4 w-full">Checkout</Link>
  </>)
}
