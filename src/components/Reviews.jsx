import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../services/supabase'
import { useAuth } from '../features/auth/AuthProvider'
import { toast } from './Toast'

const Stars = ({ n }) => <span aria-label={`${n} out of 5`} className="text-mauve">{'★'.repeat(n)}<span className="text-rose">{'★'.repeat(5 - n)}</span></span>

export default function Reviews({ productId }) {
  const { user } = useAuth()
  const [reviews, setReviews] = useState([])
  const [eligible, setEligible] = useState(null)
  const [rating, setRating] = useState(5)
  const [sent, setSent] = useState(false)
  useEffect(() => {
    if (!supabase || !productId) return
    supabase.from('reviews').select('id, rating, body').eq('product_id', productId).eq('status', 'approved').then(({ data }) => setReviews(data ?? []))
    if (user) supabase.from('order_items').select('id, product_variants!inner(product_id), orders!inner(status, user_id), reviews(id)')
      .eq('product_variants.product_id', productId).eq('orders.status', 'delivered').eq('orders.user_id', user.id)
      .then(({ data }) => setEligible(data?.find((i) => !i.reviews || i.reviews.length === 0)?.id ?? null))
  }, [productId, user?.id])
  const submit = async (e) => {
    e.preventDefault()
    const body = new FormData(e.currentTarget).get('body').trim()
    const { error } = await supabase.from('reviews').insert({ product_id: productId, order_item_id: eligible, rating, body })
    if (error) return toast(`Error: ${error.message}`)
    setSent(true); toast('Thank you! Your review will show once approved.')
  }
  const average = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0
  return (
    <section className="mt-20"><h2 className="text-3xl">Ratings & reviews</h2>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="flex items-center gap-6 rounded-3xl bg-white p-6">
          <div><p className="font-display text-6xl">{reviews.length ? average.toFixed(1) : '–'}</p><p className="text-sm">{reviews.length} reviews</p></div>
          <div className="flex-1">{[5, 4, 3, 2, 1].map((s) => <div key={s} className="flex items-center gap-2 text-sm"><span className="w-6">{s}★</span><span className="h-2 flex-1 rounded-full bg-blush"><span className="block h-2 rounded-full bg-mauve" style={{ width: `${reviews.length ? (reviews.filter((r) => r.rating === s).length / reviews.length) * 100 : 0}%` }} /></span></div>)}</div>
        </div>
        <div className="rounded-3xl bg-white p-6">
          {sent ? <p>Your review is waiting for approval ♡</p> : eligible ? (
            <form onSubmit={submit}><p className="font-medium">Write a review</p>
              <div className="my-2 flex">{[1, 2, 3, 4, 5].map((s) => <button type="button" key={s} onClick={() => setRating(s)} aria-label={`${s} stars`} aria-pressed={rating === s} className={`size-11 text-2xl ${s <= rating ? 'text-mauve' : 'text-rose'}`}>★</button>)}</div>
              <textarea name="body" required maxLength={1000} rows="3" placeholder="How do you like it?" aria-label="Your review" className="field w-full py-2" /><button className="btn mt-3">Submit review</button></form>
          ) : <p>Reviews come from verified buyers. You can write one after your order of this piece is delivered. {!user && <Link to="/login" className="underline">Sign in</Link>}</p>}
        </div>
      </div>
      <div className="mt-5 grid max-h-96 gap-4 overflow-y-auto md:grid-cols-2">{reviews.map((r) => <article key={r.id} className="rounded-3xl border-2 border-rose bg-white p-5"><Stars n={r.rating} /><p className="mt-2">{r.body}</p><p className="mt-2 text-xs text-mauve-ink">✓ Verified buyer</p></article>)}</div>
      {!reviews.length && <p className="mt-4 text-sm">No reviews yet.</p>}
    </section>
  )
}
