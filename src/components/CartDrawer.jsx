import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { useShop } from '../features/cart/store'
import { Link } from 'react-router'
import CartLines from './CartLines'

export default function CartDrawer() {
  const { cartOpen, setCartOpen } = useShop()
  const ref = useRef(null)
  useEffect(() => { cartOpen ? ref.current.open || ref.current.showModal() : ref.current.close() }, [cartOpen])
  return (
    <dialog ref={ref} onClose={() => setCartOpen(false)} aria-label="Your bag"
      className="ml-auto mr-0 h-dvh max-h-dvh w-full max-w-md bg-ivory p-6 text-espresso">
      <div className="flex justify-between"><h2 className="text-3xl">Your bag</h2>
        <button onClick={() => setCartOpen(false)} aria-label="Close bag" className="size-11"><X className="mx-auto" /></button></div>
      <CartLines />
      <Link to="/cart" onClick={() => setCartOpen(false)} className="mt-4 block underline">View full bag</Link>
    </dialog>
  )
}
