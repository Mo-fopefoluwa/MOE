import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Heart, Search, ShoppingBag, X } from 'lucide-react'
import Logo from './Logo'
import UserMenu from './UserMenu'
import { useShop } from '../features/cart/store'
import { getProducts, getVariant } from '../services/catalog'
import { money } from '../utils/money'

const icon = 'relative grid size-11 place-items-center rounded-full transition hover:bg-blush'
const Badge = ({ n }) => n > 0 && <span className="absolute right-0 top-0 grid min-w-4 place-items-center rounded-full bg-mauve-ink px-1 text-[10px] text-ivory">{n}</span>

export default function SiteHeader() {
  const count = useShop((s) => Object.entries(s.items).reduce((a, [id, n]) => a + (getVariant(id) ? n : 0), 0))
  const wishes = useShop((s) => s.wishlist.length)
  const openCart = useShop((s) => s.setCartOpen)
  const [search, setSearch] = useState(false)
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const close = () => { setSearch(false); setQ('') }
  const results = q ? getProducts().filter((p) => p.name.toLowerCase().includes(q.toLowerCase())).slice(0, 5) : []
  return (
    <header className="sticky top-0 z-30 border-b border-gold/40 bg-ivory/85 shadow-sm backdrop-blur-md">
      <div className="wrap flex h-18 items-center justify-between gap-2">
        <Link to="/" onClick={close}><Logo /></Link>
        <nav className="hidden gap-7 text-sm uppercase tracking-widest lg:flex">{[['/shop', 'Shop'], ['/shop?category=Necklaces', 'Necklaces'], ['/shop?category=Rings', 'Rings'], ['/about', 'About']].map(([to, label]) => <Link key={to} to={to} className="link-line">{label}</Link>)}</nav>
        <div className="flex items-center">
          <Link to="/shop" className="px-2 text-sm lg:hidden">Shop</Link>
          <button onClick={() => (search ? close() : setSearch(true))} aria-label="Search" aria-expanded={search} className={icon}>{search ? <X size={20} /> : <Search size={20} />}</button>
          <Link to="/wishlist" aria-label={`Wishlist, ${wishes} items`} className={icon}><Heart size={20} /><Badge n={wishes} /></Link>
          <UserMenu />
          <button onClick={() => openCart(true)} aria-label={`Open bag, ${count} items`} className={icon}><ShoppingBag size={20} /><Badge n={count} /></button>
        </div>
      </div>
      {search && <form onSubmit={(e) => { e.preventDefault(); navigate(`/shop?q=${encodeURIComponent(q)}`); close() }} className="wrap pb-4">
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && close()} placeholder="Search necklaces, rings…" aria-label="Search products" className="field w-full rounded-full" />
        {results.map((p) => <Link key={p.slug} to={`/product/${p.slug}`} onClick={close} className="flex justify-between border-b border-rose px-3 py-3"><span>{p.name}</span><span>{money(p.variants[0].price)}</span></Link>)}
      </form>}
    </header>
  )
}
