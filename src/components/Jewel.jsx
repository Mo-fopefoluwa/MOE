import { useId } from 'react'

// Original placeholder illustrations, used until real photos are added.
export default function Jewel({ slug, className = '' }) {
  const id = useId()
  const gold = `url(#${id})`
  const dots = (n, cx, cy, rx, ry, r, from = 0, to = 1) => Array.from({ length: n }, (_, i) => {
    const a = (from + (to - from) * (i / (n - 1))) * Math.PI * 2
    return <circle key={i} cx={cx + rx * Math.cos(a)} cy={cy + ry * Math.sin(a)} r={r} fill="#fff" stroke={gold} strokeWidth="1.5" />
  })
  const art = {
    'luna-hoops': <><circle cx="68" cy="105" r="36" strokeWidth="9" /><circle cx="134" cy="135" r="36" strokeWidth="9" /></>,
    'pearl-drops': <>{[70, 130].map((x) => <g key={x}><path d={`M${x} 60q14-22 14 8v55`} strokeWidth="2.5" /><circle cx={x + 14} cy="142" r="20" fill="#fffdf9" strokeWidth="2" /></g>)}</>,
    'ribbon-pendant': <><path d="M35 40Q100 190 165 40" strokeWidth="2" /><path d="M100 118c-45-38-45 28 0 0c45 28 45-38 0 0l-20 42M100 118l20 42" strokeWidth="4" /></>,
    'layer-chain': <><path d="M40 40Q100 175 160 40" strokeWidth="3" strokeDasharray="7 3" /><path d="M28 40Q100 250 172 40" strokeWidth="2" /><circle cx="100" cy="150" r="9" fill={gold} /></>,
    'stack-rings': <>{[92, 118, 144].map((y) => <ellipse key={y} cx="100" cy={y} rx="52" ry="18" strokeWidth="6" />)}</>,
    'gift-box': <><path d="M45 100h110v80H45zM38 80h124v22H38zM100 80v100" strokeWidth="5" /><path d="M100 80c-50-10-30-55 0 0c30-55 50-10 0 0" strokeWidth="5" /></>,
    signet: <><circle cx="100" cy="135" r="46" strokeWidth="11" /><ellipse cx="100" cy="86" rx="30" ry="22" fill={gold} /></>,
    'tennis-bracelet': <>{dots(26, 100, 120, 66, 44, 7)}</>,
    'silk-scrunchie': <>{[[82, 100, '#E8C9D1'], [120, 118, '#9B6B75'], [92, 145, '#F3DDD2']].map(([x, y, c]) => <circle key={c} cx={x} cy={y} r="30" stroke={c} strokeWidth="18" strokeDasharray="14 3" />)}</>,
  }
  return (
    <svg viewBox="0 0 200 220" aria-hidden="true" className={className} fill="none" stroke={gold} strokeLinecap="round">
      <defs><linearGradient id={id} x1="0" y1="0" x2="200" y2="220" gradientUnits="userSpaceOnUse">
        <stop stopColor="#8d6c35" /><stop offset=".35" stopColor="#f3dfaa" /><stop offset=".6" stopColor="#C5A46D" /><stop offset="1" stopColor="#8d6c35" />
      </linearGradient></defs>
      {art[slug] ?? art.signet}
      <path className="twinkle" d="M158 62l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="#fff" stroke="none" />
    </svg>
  )
}
