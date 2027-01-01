import { Link } from 'react-router'
import Gloss from './Gloss'
import { pages } from '../data/pages'
import { siteConfig } from '../config/siteConfig'
import { supabase } from '../services/supabase'
import { toast } from './Toast'

export default function Footer() {
  const join = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    if (!supabase) return toast('Signup is not available yet')
    const { data, error } = await supabase.rpc('subscribe_newsletter', { p_email: new FormData(form).get('email') })
    if (error) return toast(`Signup failed: ${error.message}`)
    form.reset(); toast(data ? 'You’re on the list ♡' : 'That email is already on our list')
  }
  const column = (title, links) => <nav aria-label={title} className="grid content-start gap-2 text-sm"><p className="font-display">{title}</p>{links.map(([to, label]) => <Link key={to} to={to} className="link-line justify-self-start">{label}</Link>)}</nav>
  const info = Object.entries(pages).map(([slug, p]) => [`/${slug}`, p.title])
  return (
    <footer className="mt-24 overflow-hidden bg-gradient-to-b from-blush to-rose pt-14 text-center">
      <div className="wrap grid gap-8 text-left md:grid-cols-4">
        <form onSubmit={join} className="grid content-start gap-3"><p className="font-display text-sm">Join our newsletter</p>
          <input name="email" type="email" required placeholder="Your email" aria-label="Email" className="field rounded-full" /><button className="btn bg-mauve">Sign up</button></form>
        {column('Shop', [['/shop', 'All pieces'], ['/shop?category=Necklaces', 'Necklaces'], ['/shop?category=Rings', 'Rings']])}
        {column('Customer care', info.slice(1, 5))}
        {column('About', [info[0], ['/sizing', 'Sizing help'], ...info.slice(5)])}
      </div>
      <p aria-hidden="true" className="mt-6 whitespace-nowrap"><Gloss className="text-[clamp(3rem,12vw,9rem)]">{siteConfig.storeName}</Gloss></p>
      <p className="pb-6 text-xs">© {new Date().getFullYear()} {siteConfig.storeName}</p>
    </footer>
  )
}
