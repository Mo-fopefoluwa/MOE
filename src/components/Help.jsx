import { useState } from 'react'
import { pages } from '../data/pages'
import { siteConfig } from '../config/siteConfig'
import { money } from '../utils/money'
import { FadeUp } from './motion'

const rings = [[5, 15.7, 49.3], [6, 16.5, 51.9], [7, 17.3, 54.4], [8, 18.2, 57], [9, 19, 59.5], [10, 19.8, 62.1]]
const necklaces = [['40 cm', 'Sits high, close to the base of the neck'], ['45 cm', 'Rests around the collarbone'], ['50 cm', 'Falls just below the collarbone'], ['60 cm', 'Reaches the mid chest, lovely for layering']]
const card = 'h-full rounded-3xl border-2 border-rose bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl'

export function Faq() {
  return <div className="grid gap-3">{pages.faq.sections.map(([, q, a]) => <details key={q} className="group rounded-3xl bg-white p-5 open:bg-blush">
    <summary className="flex cursor-pointer list-none justify-between gap-3 font-medium">{q}<span aria-hidden="true" className="text-mauve transition group-open:rotate-45">+</span></summary>
    <p className="mt-2">{a.replace('{free}', money(siteConfig.freeShippingThreshold))}</p></details>)}</div>
}

export function Sizing() {
  const [mm, setMm] = useState(17.3)
  const [size, diameter] = rings.reduce((best, r) => (Math.abs(r[1] - mm) < Math.abs(best[1] - mm) ? r : best))
  return <div className="grid gap-5 md:grid-cols-2">
    <FadeUp className="md:col-span-2"><section className={`${card} grid items-center gap-6 md:grid-cols-2`}>
      <div><h3 className="text-2xl">Ring size finder</h3><p className="mt-2 text-sm">Measure straight across the inside of a ring that fits you, then move the slider.</p>
        <input type="range" min="15.5" max="20" step="0.1" value={mm} onChange={(e) => setMm(+e.target.value)} aria-label="Inner diameter in millimetres" className="mt-4 w-full accent-mauve" />
        <p className="mt-2">{mm.toFixed(1)} mm is closest to <strong className="font-display text-3xl text-mauve">size {size}</strong></p></div>
      <div className="grid h-40 place-items-center"><span aria-hidden="true" className="rounded-full border-[10px] border-gold shadow-lg transition-all" style={{ width: diameter * 7, height: diameter * 7 }} /></div></section></FadeUp>
    <FadeUp><section className={card}><h3 className="text-2xl">Ring chart</h3><table className="mt-3 w-full text-left text-sm"><thead><tr><th>US size</th><th>Diameter</th><th>Around</th></tr></thead>
      <tbody>{rings.map(([s, d, c]) => <tr key={s} className={`border-t border-rose ${s === size ? 'bg-blush font-bold' : ''}`}><td className="py-2">{s}</td><td>{d} mm</td><td>{c} mm</td></tr>)}</tbody></table></section></FadeUp>
    <FadeUp delay={0.1}><section className={card}><h3 className="text-2xl">Necklace lengths</h3>{necklaces.map(([l, t], i) => <div key={l} className="mt-3"><p className="text-sm"><strong>{l}</strong> {t}</p><div className="mt-1 h-2 rounded-full bg-gradient-to-r from-rose to-mauve" style={{ width: `${40 + i * 20}%` }} /></div>)}</section></FadeUp>
    <FadeUp><section className={card}><h3 className="text-2xl">Bracelets</h3><p className="mt-2">Wrap a strip of paper around your wrist, mark where it meets and measure it flat. Add 1 cm for a close fit or 2 cm for a relaxed one.</p></section></FadeUp>
    <FadeUp delay={0.1}><section className={card}><h3 className="text-2xl">Fit tips</h3><p className="mt-2">Measure at the end of the day, when hands are warm. Between two ring sizes, or choosing a wide band? Go up a size. Each product page lists the options available.</p></section></FadeUp>
  </div>
}
