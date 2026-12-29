import { pages } from '../data/pages'
export default function Info({ slug }) {
  const page = pages[slug]
  return <div className="wrap mt-10 max-w-2xl"><h1 className="mb-6 text-5xl">{page.title}</h1>{page.body.map((t) => <p key={t} className="mb-3">{t}</p>)}</div>
}
