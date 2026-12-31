import { useEffect, useRef } from 'react'
import { create } from 'zustand'

const useToasts = create(() => ({ items: [] }))
export function toast(message) {
  if (!message) return
  const id = Date.now() + Math.random()
  const error = /error|fail|invalid|denied|violat|duplicate|permission|not |enter |choose /i.test(message)
  useToasts.setState((s) => ({ items: [...s.items.slice(-2), { id, message, error }] }))
  setTimeout(() => useToasts.setState((s) => ({ items: s.items.filter((t) => t.id !== id) })), 5000)
}

export default function Toaster() {
  const items = useToasts((s) => s.items)
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el.showPopover) return
    if (el.matches(':popover-open')) el.hidePopover()
    if (items.length) el.showPopover() // re-opening keeps it above open panels
  }, [items])
  return (
    <div ref={ref} popover="manual" role="status" className="fixed inset-auto right-4 top-4 m-0 w-[min(90vw,22rem)] bg-transparent p-0">
      {items.map((t) => <p key={t.id} className={`toast mb-2 rounded-2xl border-l-4 p-4 text-sm shadow-xl ${t.error ? 'border-red-700 bg-red-50 text-red-900' : 'border-gold bg-ivory text-espresso'}`}>{t.error ? '!' : '✓'} {t.message}</p>)}
    </div>
  )
}
