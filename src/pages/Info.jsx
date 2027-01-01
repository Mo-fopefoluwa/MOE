import { Link } from 'react-router'
import Gloss from '../components/Gloss'
import Chrome from '../components/Chrome'
import { FadeUp, Marquee } from '../components/motion'
import { pages } from '../data/pages'
import { siteConfig } from '../config/siteConfig'
import { money } from '../utils/money'

export default function Info({ slug }) {
  const page = pages[slug]
  const fill = (t) => t.replaceAll('{store}', siteConfig.storeName).replaceAll('{free}', money(siteConfig.freeShippingThreshold))
  const { email, phone } = siteConfig.contact
  const { instagram, tiktok } = siteConfig.social
  const channels = [['Email', email, `mailto:${email}`], ['Phone', phone, `tel:${phone}`], ['Instagram', instagram && 'Message us', instagram], ['TikTok', tiktok && 'Follow us', tiktok]]
  return (<div key={slug}>
    <header className="relative overflow-hidden bg-gradient-to-b from-white to-blush px-5 py-16 text-center">
      <Chrome className="absolute -left-8 top-6 w-28 md:left-16 md:w-40" />
      <Chrome className="absolute -right-8 bottom-2 w-24 rotate-180 [animation-delay:-3s] md:right-16 md:w-36" />
      <h1 className="relative"><Gloss className="text-6xl md:text-9xl">{page.title}</Gloss></h1>
      <p className="relative mx-auto mt-3 max-w-md">{'{ '}{fill(page.intro)}{' }'}</p>
    </header>
    <Marquee items={['Soft shine', 'Made to be noticed', 'Stack your story', 'Wear it your way']} />
    <div className="wrap mt-14">
      {page.draft && <p className="mx-auto mb-8 max-w-xl rounded-full bg-white px-5 py-3 text-center text-sm">Draft policy: details are still being confirmed.</p>}
      {page.contact && <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{channels.map(([label, value, href], i) => (
        <FadeUp key={label} delay={i * 0.08}><div className="h-full rounded-t-full rounded-b-3xl bg-espresso p-6 pt-12 text-center text-ivory transition hover:-translate-y-2">
          <p className="font-display">{label}</p>{value ? <a href={href} className="mt-2 block break-all underline">{value}</a> : <p className="mt-2 text-sm opacity-70">Coming soon</p>}</div></FadeUp>))}</div>}
      {page.faq ? <div className="mx-auto grid max-w-2xl gap-3">{page.sections.map(([, q, a], i) => (
        <FadeUp key={q} delay={i * 0.05}><details className="group rounded-3xl bg-white p-5 shadow-sm transition open:bg-blush">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">{q}<span aria-hidden="true" className="text-2xl text-mauve transition group-open:rotate-45">+</span></summary>
          <p className="mt-3">{fill(a)}</p></details></FadeUp>))}</div>
        : <div className="grid gap-5 md:grid-cols-2">{page.sections.map(([icon, title, text], i) => (
          <FadeUp key={title} delay={(i % 2) * 0.1} className={i === 0 ? 'md:col-span-2' : ''}>
            <section className={`shine group relative h-full overflow-hidden rounded-3xl p-7 transition duration-500 hover:-translate-y-2 hover:shadow-xl ${i % 3 === 0 ? 'bg-rose' : 'bg-white'}`}>
              <span aria-hidden="true" className="grid size-14 place-items-center rounded-full bg-blush text-2xl text-mauve transition duration-500 group-hover:rotate-[360deg]">{icon}</span>
              <h2 className="mt-4 text-xl md:text-2xl">{title}</h2><p className="mt-2">{fill(text)}</p>
            </section></FadeUp>))}</div>}
      <div className="mt-16 text-center">
        <p><Gloss className="text-5xl md:text-7xl">Still curious?</Gloss></p>
        <div className="mt-4 flex flex-wrap justify-center gap-3"><Link to="/shop" className="btn bg-mauve">Shop the collection</Link>
          <Link to={slug === 'contact' ? '/faq' : '/contact'} className="btn">{slug === 'contact' ? 'Read the FAQ' : 'Contact us'}</Link></div>
      </div>
    </div>
  </div>)
}
