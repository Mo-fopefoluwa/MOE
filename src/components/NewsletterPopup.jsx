import { useEffect, useRef, useState } from 'react'
import { supabase } from '../services/supabase'
import { siteConfig } from '../config/siteConfig'
import { toast } from './Toast'

const read = () => { try { return sessionStorage.getItem('popup') || localStorage.getItem('subscribed') } catch { return null } }
const write = (store, key) => { try { window[store].setItem(key, '1') } catch { /* storage blocked */ } }

export default function NewsletterPopup() {
  const ref = useRef(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!supabase || read()) return
    const timer = setTimeout(() => { if (!document.querySelector('dialog[open]')) { ref.current.showModal(); write('sessionStorage', 'popup') } }, 2000)
    return () => clearTimeout(timer)
  }, [])
  const submit = async (e) => {
    e.preventDefault(); setBusy(true)
    const { error } = await supabase.rpc('subscribe_newsletter', { p_email: new FormData(e.currentTarget).get('email') })
    setBusy(false)
    if (error) return toast(`Signup failed: ${error.message}`)
    write('localStorage', 'subscribed'); ref.current.close(); toast('You’re on the list ♡')
  }
  return (
    <dialog ref={ref} aria-label="Join the list" className="m-auto w-[min(92vw,26rem)] overflow-hidden rounded-t-[8rem] rounded-b-2xl bg-blush p-8 text-center text-espresso">
      <p className="font-accent text-2xl text-mauve-ink">{siteConfig.storeName}</p>
      <h2 className="mt-2 text-4xl">Get the drop first</h2>
      <p className="mt-3 text-sm">Early access, restocks and new pieces in your inbox. Unsubscribe any time.</p>
      <form onSubmit={submit} className="mt-5 grid gap-3"><input name="email" type="email" required placeholder="Your email" aria-label="Email" className="field text-center" />
        <button className="btn" disabled={busy}>{busy ? 'Joining…' : 'Sign me up'}</button></form>
      <button onClick={() => ref.current.close()} className="mt-3 min-h-11 text-sm underline">Maybe later</button>
    </dialog>
  )
}
