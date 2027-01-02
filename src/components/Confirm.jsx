import { useEffect, useRef } from 'react'
import { create } from 'zustand'

const useAsk = create(() => ({ message: '', resolve: null }))
export const confirm = (message) => new Promise((resolve) => useAsk.setState({ message, resolve }))

export default function ConfirmDialog() {
  const { message, resolve } = useAsk()
  const ref = useRef(null)
  const answer = useRef(false)
  useEffect(() => { if (resolve) { answer.current = false; ref.current.showModal() } }, [resolve])
  const close = (value) => { answer.current = value; ref.current.close() }
  return (
    <dialog ref={ref} onClose={() => { resolve?.(answer.current); useAsk.setState({ resolve: null }) }} className="m-auto w-[min(90vw,24rem)] p-7 text-center text-espresso">
      <div className="heart mx-auto size-14" /><p className="mt-4 text-lg font-medium">{message}</p>
      <div className="mt-6 flex justify-center gap-3"><button autoFocus onClick={() => close(false)} className="min-h-11 rounded-full border-2 border-mauve px-6">Cancel</button>
        <button onClick={() => close(true)} className="btn">Yes, continue</button></div>
    </dialog>
  )
}
