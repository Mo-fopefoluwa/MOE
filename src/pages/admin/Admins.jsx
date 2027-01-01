import { TableSkeleton } from '../../components/Skeleton'
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../services/supabase'
import { useAuth } from '../../features/auth/AuthProvider'
import { toast } from '../../components/Toast'

export default function Admins() {
  const { user } = useAuth()
  const [admins, setAdmins] = useState(null)
  const [loadError, setLoadError] = useState('')

  const load = useCallback(async () => {
    setLoadError('')
    const { data, error } = await supabase.rpc('admin_list')
    if (error) {
      setAdmins([])
      setLoadError(error.message || 'Could not load administrators.')
      return false
    }
    setAdmins(data ?? [])
    return true
  }, [])

  useEffect(() => { load() }, [load])

  const set = async (email, add) => {
    const { error } = await supabase.rpc('admin_set', { p_email: email, p_add: add })
    if (error) return toast(`Error: ${error.message}`)
    toast(add ? 'Admin added' : 'Admin removed')
    await load()
    return true
  }

  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const email = new FormData(form).get('email')
    if (window.confirm(`Give ${email} full access to the dashboard?`) && await set(email, true)) form.reset()
  }

  return (<>
    <h1 className="text-5xl">Admins</h1>
    <form onSubmit={submit} className="my-6 flex max-w-xl flex-wrap gap-3"><input name="email" type="email" required placeholder="Email of a registered user" aria-label="Email" className="field flex-1" /><button className="btn">Add admin</button></form>
    {loadError && <div role="alert" className="mb-4 max-w-xl rounded-xl bg-blush p-4 text-sm">
      <p>Could not load administrators: {loadError}</p>
      <button type="button" onClick={load} className="mt-2 underline">Try again</button>
    </div>}
    <ul className="max-w-xl">{admins === null && <TableSkeleton rows={3} />}{admins?.map((a) => <li key={a.user_id} className="mb-3 flex items-center justify-between gap-3 rounded-2xl bg-white p-4">
      <span className="break-all">{a.email}</span>{a.user_id === user?.id ? <span className="text-sm">You</span>
        : <button onClick={() => window.confirm(`Remove ${a.email}?`) && set(a.email, false)} className="min-h-11 text-red-800 underline">Remove</button>}</li>)}</ul>
    {admins?.length === 0 && !loadError && <p className="text-sm text-mauve-ink">No administrators were returned.</p>}
  </>)
}
