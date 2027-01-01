import { Link } from 'react-router'
import { useShop } from '../features/cart/store'
import { getVariant, useCatalog } from '../services/catalog'
import { money } from '../utils/money'
import { siteConfig } from '../config/siteConfig'
import ProductImage from './ProductImage'

export default function CartLines() {
  const { status, error } = useCatalog()
  const { items, setQty, setCartOpen } = useShop()
  const lines = Object.entries(items).map(([id, qty]) => ({ id, qty, ...getVariant(id) })).filter((line) => line.variant)
  if (status === 'loading') return <div role="status" className="mt-8 h-40 rounded-2xl skeleton-shimmer bg-blush" />
  if (status === 'error') return <p role="alert" className="mt-8">Your bag could not load its product details: {error}</p>
  if (!lines.length) return <p className="mt-8">Your bag is empty. Add a piece from the shop.</p>
  const subtotal = lines.reduce((sum, line) => sum + line.qty * line.variant.price, 0)
  const left = siteConfig.freeShippingThreshold - subtotal

  return (<>
    {lines.map((line) => (
      <div key={line.id} className="mt-5 flex min-w-0 flex-col gap-3 border-b border-rose pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3 sm:flex-1">
          <div className="w-20 shrink-0 overflow-hidden rounded-soft bg-blush sm:w-24">
            <ProductImage product={{ ...line.product, image: line.variant.images?.[0] || line.product.images?.[0] || line.product.image }} />
          </div>
          <div className="min-w-0">
          <p className="break-words font-medium">{line.product.name}</p>
          <p className="text-sm">{line.variant.label}, {money(line.variant.price)}</p>
          <button onClick={() => setQty(line.id, 0)} className="mt-1 min-h-8 text-sm text-mauve-ink underline">Remove</button>
          </div>
        </div>
        <div className="flex w-fit shrink-0 items-center rounded-full border border-rose" aria-label={`Quantity controls for ${line.product.name}`}>
          <button type="button" onClick={() => setQty(line.id, line.qty - 1)} disabled={line.qty <= 1}
            aria-label={`Decrease ${line.product.name} quantity`} className="grid size-11 place-items-center rounded-full text-xl disabled:opacity-30">−</button>
          <span aria-live="polite" className="min-w-8 text-center tabular-nums">{line.qty}</span>
          <button type="button" onClick={() => setQty(line.id, line.qty + 1)} disabled={line.qty >= line.variant.stock}
            aria-label={`Increase ${line.product.name} quantity`} className="grid size-11 place-items-center rounded-full text-xl disabled:opacity-30">+</button>
        </div>
      </div>
    ))}
    <p className="mt-6 flex justify-between text-lg"><span>Subtotal</span><strong>{money(subtotal)}</strong></p>
    <p className="mt-2 text-sm">{left > 0 ? `Add ${money(left)} for free delivery.` : 'You qualify for free delivery.'}</p>
    <Link to="/checkout" onClick={() => setCartOpen(false)} className="btn mt-4 w-full">Checkout</Link>
  </>)
}
