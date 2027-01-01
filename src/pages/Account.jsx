import { useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { supabase } from '../services/supabase'
import { useAuth } from '../features/auth/AuthProvider'
import OrderHistory from '../components/OrderHistory'

export default function Account() {
  const { user, loading } = useAuth()
  const [profile, setProfile] = useState(null)
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (!user) return
    supabase.from('profiles').select('full_name, phone').eq('id', user.id).single()
      .then(({ data, error }) => (error ? setMessage(error.message) : setProfile(data)))
  }, [user?.id])
  if (loading) return <p className="wrap mt-10">Loading…</p>
  if (!user) return <Navigate to="/login" replace />
  const save = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('profiles').update(Object.fromEntries(new FormData(e.currentTarget))).eq('id', user.id)
    setMessage(error ? error.message : 'Saved.')
  }
  return (
    <div className="wrap mt-10 max-w-4xl">
      <h1 className="text-5xl">My account</h1><p className="mt-2">{user.email}</p>
      {profile && <form onSubmit={save} className="mt-6 grid max-w-md gap-4">
        <label className="grid gap-1">Full name<input name="full_name" defaultValue={profile.full_name ?? ''} className="field" /></label>
        <label className="grid gap-1">Phone<input name="phone" type="tel" defaultValue={profile.phone ?? ''} className="field" /></label>
        <button className="btn">Save</button>
      </form>}
      <p role="status" className="mt-4">{message}</p>
      <OrderHistory userId={user.id} />
      <button onClick={() => supabase.auth.signOut()} className="mt-8 underline">Sign out</button>
    </div>
  )
}
