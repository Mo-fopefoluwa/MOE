import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { supabase } from '../services/supabase'
import { useIsAdmin } from '../features/auth/useIsAdmin'
import { toast } from '../components/Toast'
import { siteConfig } from '../config/siteConfig'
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
const autofill = { full_name: 'name', email: 'email' }
const greetings = { login: 'Welcome back, lovely', register: 'Come join us', forgot: 'It happens to all of us', reset: 'A fresh start' }
const perks = ['Track every order', 'Keep your favourites', 'Check out faster']

export default function AuthPage({ mode }) {
  const { user } = useAuth()
  const { title, fields, run, done } = modes[mode]
  const [status, setStatus] = useState({ busy: false, message: '' })
  const [params] = useSearchParams()
  const [show, setShow] = useState(false)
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
    if (error) toast(`Error: ${error.message}`)
  }
  return (
    <div className="wrap mt-8 max-w-5xl">
      <div className="grid overflow-hidden rounded-[2.5rem] bg-white shadow-2xl md:grid-cols-2">
        <aside className="relative hidden min-h-[36rem] overflow-hidden bg-espresso text-ivory md:block">
          <video src="/herovidone.mp4" autoPlay muted loop playsInline aria-hidden="true" className="absolute inset-0 size-full object-cover opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-t from-espresso via-espresso/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-10">
            <p className="font-accent text-3xl text-rose">{siteConfig.storeName}</p><p className="mt-3 font-display text-3xl">{greetings[mode]}</p>
            <ul className="mt-5 grid gap-2 text-sm">{perks.map((p) => <li key={p} className="flex items-center gap-3"><span className="heart size-5" />{p}</li>)}</ul>
          </div>
        </aside>
        <div className="flex flex-col justify-center p-6 sm:p-10">
          {(mode === 'login' || mode === 'register') && <nav className="mb-6 grid grid-cols-2 rounded-full bg-blush p-1 text-center text-sm">{[['login', 'Log in'], ['register', 'Register']].map(([id, label]) =>
            <Link key={id} to={`/${id}?next=${next}`} aria-current={id === mode ? 'page' : undefined} className={`rounded-full py-3 transition ${id === mode ? 'bg-espresso text-ivory' : ''}`}>{label}</Link>)}</nav>}
          <h1 className="mx-auto text-4xl">{title}</h1>
          <form key={mode} onSubmit={submit} className="mt-6 flex flex-col gap-4">
            {fields.map((f) => <label key={f} className="flex flex-col gap-1 text-sm font-medium">{labels[f]}
              <span className="relative">
                <input name={f} required type={f === 'password' ? (show ? 'text' : 'password') : f === 'email' ? 'email' : 'text'}
                  autoComplete={autofill[f] ?? (mode === 'login' ? 'current-password' : 'new-password')}
                  minLength={f === 'password' && mode !== 'login' ? 8 : undefined} className={`field w-full ${f === 'password' ? 'pr-20' : ''}`} />
                {f === 'password' && <button type="button" onClick={() => setShow(!show)} aria-pressed={show} aria-label="Show password" className="absolute inset-y-0 right-3 text-xs text-mauve-ink underline">{show ? 'Hide' : 'Show'}</button>}
              </span></label>)}
            {mode === 'login' && <Link to="/forgot-password" className="self-end text-sm underline">Forgot password?</Link>}
            <button className="btn mt-2" disabled={status.busy}>{status.busy ? 'Please wait…' : title}</button>
          </form>
          <p role="status" className="mt-4 text-center text-sm">{status.message}</p>
          {(mode === 'forgot' || mode === 'reset') && <Link to="/login" className="mt-3 text-center text-sm underline">← Back to log in</Link>}
        </div>
      </div>
    </div>
  )
}
