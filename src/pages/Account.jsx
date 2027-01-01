import { PageSkeleton, CardsSkeleton } from '../components/Skeleton'
import { useEffect, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { LogOut } from 'lucide-react'
import { supabase } from '../services/supabase'
import { useAuth } from '../features/auth/AuthProvider'
import OrderHistory from '../components/OrderHistory'
import Addresses from '../components/Addresses'
import { Faq, Sizing } from '../components/Help'
import { toast } from '../components/Toast'

const tabs = [['orders', 'My orders'], ['addresses', 'Addresses'], ['profile', 'Profile'], ['faq', 'FAQ'], ['sizing', 'Sizing help']]

export default function Account() {
  const { user, loading } = useAuth()
  const [params, setParams] = useSearchParams()
  const [profile, setProfile] = useState(null)
  const tab = tabs.some(([id]) => id === params.get('tab')) ? params.get('tab') : 'orders'
  useEffect(() => {
    if (!user) return
    supabase.from('profiles').select('full_name, phone').eq('id', user.id).single()
      .then(({ data, error }) => (error ? toast(`Error: ${error.message}`) : setProfile(data)))
  }, [user?.id])
  if (loading) return <PageSkeleton />
  if (!user) return <Navigate to="/login" replace />
  const save = async (e) => {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(e.currentTarget))
    const { error } = await supabase.from('profiles').update(values).eq('id', user.id)
    if (!error) setProfile(values)
    toast(error ? `Error: ${error.message}` : 'Profile saved')
  }
  return (
    <div className="wrap mt-8 max-w-4xl">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-gradient-to-br from-white to-rose p-6 shadow-lg">
        <div><h1 className="text-4xl md:text-5xl">My account</h1><p className="break-all text-sm">{profile?.full_name ? `Hi, ${profile.full_name}. ` : ''}{user.email}</p></div>
        <button onClick={() => supabase.auth.signOut()} className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-mauve bg-white px-6 font-medium text-mauve-ink shadow transition hover:bg-espresso hover:text-ivory"><LogOut size={18} />Sign out</button>
      </header>
      <nav aria-label="Account sections" className="my-6 flex flex-wrap gap-2">{tabs.map(([id, label]) => <button key={id} onClick={() => setParams({ tab: id })} aria-current={id === tab ? 'page' : undefined}
        className={`min-h-11 rounded-full px-5 text-sm transition hover:-translate-y-0.5 ${id === tab ? 'bg-espresso text-ivory' : 'bg-white'}`}>{label}</button>)}</nav>
      {tab === 'orders' && <OrderHistory userId={user.id} />}
      {tab === 'addresses' && <Addresses userId={user.id} />}
      {tab === 'profile' && !profile && <CardsSkeleton count={2} height="h-14" />}
      {tab === 'profile' && profile && <form onSubmit={save} className="grid max-w-md gap-4">
        <label className="grid gap-1">Full name<input name="full_name" defaultValue={profile.full_name ?? ''} className="field" /></label>
        <label className="grid gap-1">Phone<input name="phone" type="tel" defaultValue={profile.phone ?? ''} className="field" /></label>
        <button className="btn">Save</button><Link to="/forgot-password" className="underline">Change password</Link></form>}
      {tab === 'faq' && <Faq />}
      {tab === 'sizing' && <Sizing />}
    </div>
  )
}
