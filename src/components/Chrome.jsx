import { useId } from 'react'
// An original liquid-metal shape
export default function Chrome({ className = '' }) {
  const id = useId()
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={`float pointer-events-none drop-shadow-xl ${className}`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" /><stop offset=".25" stopColor="#8d8f99" /><stop offset=".45" stopColor="#f4f4f8" /><stop offset=".65" stopColor="#5f616b" /><stop offset=".85" stopColor="#ffd5df" /><stop offset="1" stopColor="#a9abb5" /></linearGradient></defs>
      <path fill="none" stroke={`url(#${id})`} strokeWidth="26" strokeLinecap="round" d="M35 130C20 70 90 30 105 80s75 0 65 55-80 20-75 45" />
    </svg>
  )
}
