import { Link } from 'react-router'
import { useShop } from '../features/cart/store'
import { getVariant } from '../services/catalog'
import { money } from '../utils/money'
import { siteConfig } from '../config/siteConfig'

export default function CartLines() {
  const { items, setQty, setCartOpen } = useShop()
  const lines = Object.entries(items).map(([id, qty]) => ({ id, qty, ...getVariant(id) })).filter((l) => l.variant)
  if (!lines.length) return <p className="mt-8">Your bag is empty. Add a piece from the shop.</p>
  const subtotal = lines.reduce((sum, l) => sum + l.qty * l.variant.price, 0)
  const left = siteConfig.freeShippingThreshold - subtotal
  return (<>
    {lines.map((l) => (
      <div key={l.id} className="mt-5 flex justify-between gap-3 border-b border-rose pb-4">
        <div><p className="font-medium">{l.product.name}</p><p className="text-sm">{l.variant.label}, {money(l.variant.price)}</p>
          <button onClick={() => setQty(l.id, 0)} className="text-sm text-mauve-ink underline">Remove</button></div>
        <input type="number" min="1" max={l.variant.stock} value={l.qty} aria-label={`Quantity of ${l.product.name}`}
          onChange={(e) => e.target.value && setQty(l.id, Math.max(1, Math.floor(+e.target.value)))} className="field w-20" />
      </div>
    ))}
    <p className="mt-6 flex justify-between text-lg"><span>Subtotal</span><strong>{money(subtotal)}</strong></p>
    <p className="mt-2 text-sm">{left > 0 ? `Add ${money(left)} for free delivery.` : 'You qualify for free delivery.'}</p>
    <Link to="/checkout" onClick={() => setCartOpen(false)} className="btn mt-4 w-full">Checkout</Link>
  </>)
}
