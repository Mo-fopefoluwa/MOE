import { useEffect, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { HelpCircle, LogOut, MapPin, Package, Ruler, User } from 'lucide-react'
import { supabase } from '../services/supabase'
import { useAuth } from '../features/auth/AuthProvider'
import OrderHistory from '../components/OrderHistory'
import Addresses from '../components/Addresses'
import { Faq, Sizing } from '../components/Help'
import { CardsSkeleton, PageSkeleton } from '../components/Skeleton'
import { toast } from '../components/Toast'

const tabs = [['orders', 'My orders', Package], ['addresses', 'Addresses', MapPin], ['profile', 'Profile', User], ['faq', 'FAQ', HelpCircle], ['sizing', 'Sizing help', Ruler]]

export default function Account() {
  const { user, loading } = useAuth()
  const [params, setParams] = useSearchParams()
  const [profile, setProfile] = useState(null)
  const [tab, title] = tabs.find(([id]) => id === params.get('tab')) ?? tabs[0]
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
  const name = profile?.full_name || user.email.split('@')[0]
  return (
    <div className="wrap mt-8 grid items-start gap-6 lg:grid-cols-[17rem_1fr]">
      <aside className="rounded-3xl bg-white p-5 shadow-sm lg:sticky lg:top-24">
        <div className="flex items-center gap-3"><span className="grid size-14 shrink-0 place-items-center rounded-full bg-espresso font-display text-xl uppercase text-ivory">{name[0]}</span>
          <div className="min-w-0"><p className="truncate font-medium">{name}</p><p className="truncate text-xs">{user.email}</p></div></div>
        <button onClick={() => supabase.auth.signOut()} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-mauve text-mauve-ink hover:bg-espresso hover:text-ivory"><LogOut size={18} />Sign out</button>
        <nav aria-label="Account" className="mt-4 flex gap-2 overflow-x-auto border-t border-rose pt-4 lg:grid">{tabs.map(([id, label, Icon]) => <button key={id} onClick={() => setParams({ tab: id })} aria-current={id === tab ? 'page' : undefined}
          className={`flex min-h-11 shrink-0 items-center gap-3 rounded-full px-4 text-sm ${id === tab ? 'bg-espresso text-ivory' : 'hover:bg-blush'}`}><Icon size={18} />{label}</button>)}</nav>
      </aside>
      <section className="min-w-0 rounded-3xl bg-white/80 p-5 md:p-8"><h1 className="mb-5 text-3xl">{title}</h1>
        {tab === 'orders' && <div className="max-h-[38rem] overflow-y-auto pr-2"><OrderHistory userId={user.id} /></div>}
        {tab === 'addresses' && <Addresses userId={user.id} />}
        {tab === 'profile' && (!profile ? <CardsSkeleton count={2} height="h-14" /> : <form onSubmit={save} className="grid max-w-md gap-4">
          <label className="grid gap-1">Full name<input name="full_name" defaultValue={profile.full_name ?? ''} className="field" /></label>
          <label className="grid gap-1">Phone<input name="phone" type="tel" defaultValue={profile.phone ?? ''} className="field" /></label>
          <button className="btn">Save</button><Link to="/forgot-password" className="underline">Change password</Link></form>)}
        {tab === 'faq' && <Faq />}
        {tab === 'sizing' && <Sizing />}
      </section>
    </div>
  )
}
