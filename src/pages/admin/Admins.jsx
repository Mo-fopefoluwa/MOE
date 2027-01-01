import { useCallback, useEffect, useState } from 'react'
import { manageAdmins } from '../../services/adminUsers'
import { useAuth } from '../../features/auth/AuthProvider'

export default function Admins() {
  const { user } = useAuth()
  const [admins, setAdmins] = useState([])
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await manageAdmins({ action: 'list' })
      setAdmins(data.admins ?? [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const invite = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const result = await manageAdmins({ action: 'invite', email })
      setMessage(result.message)
      setEmail('')
      await refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const remove = async (admin) => {
    if (!window.confirm(`Remove admin access from ${admin.email}?`)) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const result = await manageAdmins({ action: 'remove', userId: admin.id })
      setMessage(result.message)
      await refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (<>
    <div className="mb-6"><h1 className="text-5xl">Admins</h1><p className="mt-2 text-sm opacity-70">Manage who can access the MOÉ store dashboard.</p></div>
    <section className="mb-6 rounded-2xl border border-rose bg-ivory p-5 md:p-6">
      <h2 className="text-3xl">Add an admin</h2>
      <p className="mt-2 text-sm">Enter an existing customer’s email to grant dashboard access, or invite a new person by email.</p>
      <form onSubmit={invite} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@example.com" className="field min-w-0 flex-1 rounded-full" />
        <button className="btn" disabled={busy}>{busy ? 'Please wait…' : 'Add admin'}</button>
      </form>
    </section>
    {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
    {message && <p role="status" className="mb-4 rounded-xl bg-blush p-4 text-sm">{message}</p>}
    <section className="rounded-2xl border border-rose bg-ivory p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-3xl">Current admins</h2><button onClick={refresh} disabled={loading || busy} className="min-h-11 px-3 text-sm underline">Refresh</button></div>
      {loading ? <div className="space-y-3" role="status" aria-label="Loading admins">{[1, 2].map((item) => <div key={item} className="h-14 rounded-xl skeleton-shimmer bg-blush" />)}</div>
        : !admins.length ? <p className="text-sm">No admin accounts were returned.</p>
          : <div className="divide-y divide-rose">{admins.map((admin) => <div key={admin.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="min-w-0"><p className="break-all font-medium">{admin.email}</p><p className="text-xs opacity-60">{admin.id === user?.id ? 'You · ' : ''}{admin.created_at ? `Account created ${new Date(admin.created_at).toLocaleDateString('en-NG')}` : 'Admin account'}</p></div>
            {admin.id === user?.id ? <span className="rounded-full bg-blush px-3 py-2 text-xs">You</span>
              : <button disabled={busy || admins.length <= 1} onClick={() => remove(admin)} className="min-h-11 px-3 text-sm text-red-800 underline disabled:opacity-40">Remove access</button>}
          </div>)}</div>}
    </section>
  </>)
}
