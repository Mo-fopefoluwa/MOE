import { PageSkeleton } from '../components/Skeleton'
import { useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { Menu } from 'lucide-react'
import { motion, MotionConfig } from 'motion/react'
import { useAuth } from '../features/auth/AuthProvider'
import { useAdminStatus } from '../features/auth/useIsAdmin'
import { sections } from '../pages/admin/sections'
import Logo from '../components/Logo'

export default function AdminLayout() {
  const { user } = useAuth()
  const { admin, error } = useAdminStatus()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  if (admin === null) return <PageSkeleton />
  if (!user) return <Navigate to="/login?next=/admin" replace />
  if (!admin) return <p className="p-10">{error || `${user.email} is not an admin.`} <Link to="/" className="underline">Back to the shop</Link></p>
  const links = [['', 'Overview'], ...Object.entries(sections).map(([path, s]) => [path, s.title]), ['reports', 'Reports'], ['settings', 'Store settings'], ['admins', 'Admins']]
  return (
    <MotionConfig reducedMotion="user">
      <div className="admin min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
        <aside onKeyDown={(e) => e.key === 'Escape' && setOpen(false)} className="no-scrollbar sticky top-0 z-30 bg-espresso p-4 text-ivory md:h-dvh md:overflow-y-auto">
          <div className="flex items-center justify-between"><Logo /><button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu" className="size-11 md:hidden"><Menu className="mx-auto" /></button></div>
          {open && <button aria-label="Close menu" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-espresso/50 backdrop-blur-sm md:hidden" />}
          <nav className={`no-scrollbar fixed inset-y-0 left-0 z-50 grid w-64 content-start gap-1 overflow-y-auto bg-espresso p-4 shadow-2xl transition-all duration-300 md:visible md:static md:mt-4 md:w-auto md:translate-x-0 md:overflow-visible md:p-0 md:shadow-none ${open ? 'translate-x-0' : 'invisible -translate-x-full'}`}>
            <button onClick={() => setOpen(false)} className="min-h-11 justify-self-end underline md:hidden">Close ✕</button>{links.map(([path, label]) => <NavLink key={path} end to={`/admin/${path}`} onClick={() => setOpen(false)} className={({ isActive }) => `rounded-full px-4 py-2 transition hover:translate-x-1 ${isActive ? 'bg-gold text-espresso' : ''}`}>{label}</NavLink>)}
            <Link to="/" className="mt-4 px-4 py-2 underline">View shop</Link></nav>
        </aside>
        <div className="min-w-0"><header className="z-20 flex md:sticky md:top-0 flex-wrap items-center justify-between gap-3 border-b border-rose bg-ivory/90 px-5 py-3 backdrop-blur md:px-8">
          <form onSubmit={(e) => { e.preventDefault(); navigate(`/admin/products?q=${encodeURIComponent(new FormData(e.currentTarget).get('q'))}`) }} className="flex flex-1 gap-2"><input name="q" type="search" placeholder="Search products" aria-label="Search products" className="field w-full max-w-sm rounded-full" /><button className="btn">Search</button></form>
          <span className="text-sm">{user.email}</span></header>
        <motion.main key={pathname} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="min-w-0 p-5 md:p-8"><Outlet /></motion.main></div>
      </div>
    </MotionConfig>
  )
}
