import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { supabase } from '../services/supabase'
import { RevealText } from '../components/motion'
import { useIsAdmin } from '../features/auth/useIsAdmin'
import { toast } from '../components/Toast'
import { useAuth } from '../features/auth/AuthProvider'

const modes = {
  login: { title: 'Log in', fields: ['email', 'password'], run: ({ email, password }) => supabase.auth.signInWithPassword({ email, password }) },
  register: { title: 'Create account', fields: ['full_name', 'email', 'password'], done: 'Check your email to confirm your account.',
    run: ({ email, password, full_name, next }) => supabase.auth.signUp({ email, password, options: { data: { full_name }, emailRedirectTo: `${location.origin}${next}` } }) },
  forgot: { title: 'Reset password', fields: ['email'], done: 'If that email has an account, a reset link is on its way.',
    run: ({ email }) => supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/reset-password` }) },
  reset: { title: 'Choose a new password', fields: ['password'], done: 'Your password has been changed.', run: ({ password }) => supabase.auth.updateUser({ password }) },
}
const labels = { full_name: 'Full name', email: 'Email', password: 'Password' }

export default function AuthPage({ mode }) {
  const { user } = useAuth()
  const { title, fields, run, done } = modes[mode]
  const [status, update] = useState({ busy: false })
  const setStatus = (s) => { update(s); toast(s.message) }
  const [params] = useSearchParams()
  const admin = useIsAdmin()
  const asked = params.get('next')
  const next = ['/checkout', '/admin'].includes(asked) ? asked : '/account'
  if (user && (mode === 'login' || mode === 'register')) {
    if (admin === null) return <p className="wrap mt-10">Signing you in…</p>
    return <Navigate to={admin && !asked ? '/admin' : next} replace />
  }
  const submit = async (e) => {
    e.preventDefault()
    if (!supabase) return setStatus({ message: 'Accounts are not set up yet. Add your Supabase keys.' })
    setStatus({ busy: true, message: '' })
    const { error } = await run({ ...Object.fromEntries(new FormData(e.currentTarget)), next })
    setStatus({ busy: false, message: error ? error.message : done ?? '' })
  }
  return (
    <div className="wrap mt-10 max-w-md">
      <RevealText key={title} as="h1" text={title} accent={1} className="text-5xl" />
      <form onSubmit={submit} className="mt-6 grid gap-4 rounded-t-[4rem] bg-blush p-6 pt-10">
        {fields.map((f) => <label key={f} className="grid gap-1">{labels[f]}
          <input name={f} required type={f === 'full_name' ? 'text' : f} minLength={f === 'password' && mode !== 'login' ? 8 : undefined} className="field" /></label>)}
        <button className="btn" disabled={status.busy}>{status.busy ? 'Please wait…' : title}</button>
      </form>
      
      <nav className="mt-4 flex gap-4 underline"><Link to={`/login?next=${next}`}>Log in</Link><Link to={`/register?next=${next}`}>Register</Link><Link to="/forgot-password">Forgot password</Link></nav>
    </div>
  )
}
