import { useState } from 'react'
import { Link } from 'react-router'
import Gloss from '../components/Gloss'
import { FadeUp } from '../components/motion'
import { pages } from '../data/pages'
import { siteConfig } from '../config/siteConfig'
import { money } from '../utils/money'

const fill = (t) => t.replaceAll('{store}', siteConfig.storeName).replaceAll('{free}', money(siteConfig.freeShippingThreshold))

// Large left-aligned title used by every information page
const Title = ({ page }) => (
  <header className="wrap mt-10 border-b-2 border-espresso pb-6">
    <h1><Gloss className="text-6xl md:text-8xl">{page.title}</Gloss></h1>
    <p className="mt-3 max-w-lg">{fill(page.intro)}</p>
  </header>
)

function About({ page }) {
  return <div className="wrap mt-12 grid gap-16">{page.sections.map(([icon, title, text], i) => (
    <FadeUp key={title}><section className="grid items-center gap-8 md:grid-cols-2">
      <div className={`grid h-72 place-items-center overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-blush to-rose ${i % 2 ? 'md:order-2' : ''}`}>
        {i === 0 ? <video src="/herovidone.mp4" autoPlay muted loop playsInline aria-hidden="true" className="size-full object-cover" />
          : <span aria-hidden="true" className="heart float size-32" />}</div>
      <div><p className="font-accent text-3xl text-mauve">{icon} 0{i + 1}</p><h2 className="mt-2 text-3xl md:text-4xl">{title}</h2><p className="mt-4 text-lg">{fill(text)}</p></div>
    </section></FadeUp>))}</div>
}

function Faq({ page }) {
  const [q, setQ] = useState('')
  const list = page.sections.filter(([, a, b]) => `${a} ${b}`.toLowerCase().includes(q.toLowerCase()))
  return <div className="wrap mt-10 grid items-start gap-8 md:grid-cols-[18rem_1fr]">
    <aside className="rounded-3xl bg-espresso p-6 text-ivory md:sticky md:top-24"><p className="font-display text-xl">Find an answer</p>
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search questions" aria-label="Search questions" className="field mt-3 w-full text-espresso" />
      <p className="mt-5 text-sm">Still stuck?</p><Link to="/contact" className="underline">Talk to us →</Link></aside>
    <div>{list.map(([, question, answer], i) => <details key={question} className="group border-b border-mauve/40 py-5">
      <summary className="flex cursor-pointer list-none items-center gap-4 text-lg font-medium"><span className="font-display text-sm text-mauve">{String(i + 1).padStart(2, '0')}</span><span className="flex-1">{question}</span><span aria-hidden="true" className="text-2xl transition group-open:rotate-45">+</span></summary>
      <p className="mt-3 pl-9">{fill(answer)}</p></details>)}
      {!list.length && <p className="py-5">No questions match that search.</p>}</div>
  </div>
}

function Contact({ page }) {
  const { email, phone } = siteConfig.contact
  const { instagram, tiktok } = siteConfig.social
  const channels = [['Email', email, `mailto:${email}`], ['Phone', phone, `tel:${phone}`], ['Instagram', instagram && 'Message us', instagram], ['TikTok', tiktok && 'Follow us', tiktok]]
  const send = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    location.href = `mailto:${email}?subject=${encodeURIComponent(f.get('subject'))}&body=${encodeURIComponent(f.get('message'))}`
  }
  return <div className="wrap mt-10 grid gap-6 md:grid-cols-2">
    <div className="rounded-[2.5rem] bg-espresso p-8 text-ivory">{channels.map(([label, value, href]) => <div key={label} className="flex justify-between gap-4 border-b border-ivory/20 py-5">
      <span className="font-display">{label}</span>{value ? <a href={href} className="break-all underline">{value} ↗</a> : <span className="opacity-60">Coming soon</span>}</div>)}
      {page.sections.map(([, title, text]) => <div key={title} className="mt-5"><p className="font-medium text-rose">{title}</p><p className="text-sm">{fill(text)}</p></div>)}</div>
    <form onSubmit={send} className="grid content-start gap-4"><h2 className="text-3xl">Write to us</h2>
      <input name="subject" required placeholder="Subject or order number" aria-label="Subject" className="field" />
      <textarea name="message" required rows="6" placeholder="Your message" aria-label="Message" className="field py-3" />
      <button className="btn" disabled={!email}>Open in my email app</button>{!email && <p className="text-sm">Our email address is coming soon.</p>}</form>
  </div>
}

function Policy({ page, slug }) {
  return <div className="wrap mt-10 grid items-start gap-8 md:grid-cols-[15rem_1fr]">
    <nav aria-label="Policies" className="flex gap-2 overflow-x-auto md:sticky md:top-24 md:grid">{['shipping', 'returns', 'care', 'privacy', 'terms'].map((s) => <Link key={s} to={`/${s}`} aria-current={s === slug ? 'page' : undefined}
      className={`shrink-0 rounded-full px-5 py-3 text-sm ${s === slug ? 'bg-espresso text-ivory' : 'bg-white'}`}>{pages[s].title}</Link>)}</nav>
    <article className="rounded-[2rem] bg-white p-6 md:p-10">{page.draft && <p className="mb-4 rounded-full bg-blush px-4 py-2 text-sm">Draft policy: details are still being confirmed.</p>}
      {page.sections.map(([, title, text], i) => <FadeUp key={title}><section className="grid gap-2 border-b border-rose py-6 last:border-0 sm:grid-cols-[4rem_1fr]">
        <span className="font-display text-3xl text-mauve">{String(i + 1).padStart(2, '0')}</span><div><h2 className="text-xl">{title}</h2><p className="mt-2">{fill(text)}</p></div></section></FadeUp>)}</article>
  </div>
}

const views = { about: About, faq: Faq, contact: Contact }
export default function Info({ slug }) {
  const page = pages[slug]
  const View = views[slug] ?? Policy
  return <div key={slug}><Title page={page} /><View page={page} slug={slug} /></div>
}
