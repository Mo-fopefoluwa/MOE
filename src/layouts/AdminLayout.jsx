import { useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router'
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
  if (admin === null) return <p className="p-10">Checking access…</p>
  if (!user) return <Navigate to="/login?next=/admin" replace />
  if (!admin) return <p className="p-10">{error || `${user.email} is not an admin.`} <Link to="/" className="underline">Back to the shop</Link></p>
  const links = [['', 'Overview'], ...Object.entries(sections).map(([path, s]) => [path, s.title])]
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
        <aside className="bg-espresso p-4 text-ivory md:sticky md:top-0 md:h-dvh md:overflow-y-auto">
          <div className="flex items-center justify-between"><Logo /><button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu" className="size-11 md:hidden"><Menu className="mx-auto" /></button></div>
          <nav className={`${open ? 'grid' : 'hidden'} mt-4 gap-1 md:grid`}>{links.map(([path, label]) => <NavLink key={path} end to={`/admin/${path}`} onClick={() => setOpen(false)} className={({ isActive }) => `rounded-full px-4 py-2 transition hover:translate-x-1 ${isActive ? 'bg-gold text-espresso' : ''}`}>{label}</NavLink>)}
            <Link to="/" className="mt-4 px-4 py-2 underline">View shop</Link></nav>
        </aside>
        <motion.main key={pathname} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="min-w-0 p-5 md:p-8"><Outlet /></motion.main>
      </div>
    </MotionConfig>
  )
}
