import { confirm } from './Confirm'
import { CardsSkeleton } from './Skeleton'
import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'
import { states } from '../data/states'
import { toast } from './Toast'

export default function Addresses({ userId }) {
  const [list, setList] = useState(null)
  const [editing, setEditing] = useState(null)
  const load = () => supabase.from('addresses').select('*').eq('user_id', userId).then(({ data, error }) => { if (error) toast(`Error: ${error.message}`); setList(data ?? []) })
  useEffect(() => { load() }, [userId])
  const save = async (e) => {
    e.preventDefault()
    const form = Object.fromEntries(new FormData(e.currentTarget))
    form.phone = `+234${form.phone.replace(/\D/g, '').replace(/^(234|0)/, '')}`
    if (!/^\+234[789]\d{9}$/.test(form.phone)) return toast('Enter a Nigerian mobile number, like 0803 123 4567.')
    const { error } = await (editing.id ? supabase.from('addresses').update(form).eq('id', editing.id) : supabase.from('addresses').insert(form))
    if (error) return toast(`Error: ${error.message}`)
    setEditing(null); load(); toast('Address saved')
  }
  const drop = async (id) => {
    if (!await confirm('Delete this address?')) return
    const { error } = await supabase.from('addresses').delete().eq('id', id)
    if (error) return toast(`Error: ${error.message}`)
    load(); toast('Address deleted')
  }
  return (<div>
    {!list && <CardsSkeleton count={2} />}
    <div className="grid gap-4 sm:grid-cols-2">{list?.map((a) => <article key={a.id} className="rounded-3xl border-2 border-rose bg-white p-5">
      <h3 className="text-lg">{a.recipient}</h3><p className="mt-1 text-sm">{a.street}, {a.city}, {a.state}</p><p className="text-sm">{a.phone}</p>
      <div className="mt-2 flex gap-4 text-sm underline"><button className="min-h-11" onClick={() => setEditing(a)}>Edit</button><button className="min-h-11" onClick={() => drop(a.id)}>Delete</button></div></article>)}</div>
    {list?.length === 0 && <p>No saved addresses yet.</p>}
    {!editing ? <button className="btn mt-5" onClick={() => setEditing({})}>Add address</button> : (
      <form key={editing.id ?? 'new'} onSubmit={save} className="mt-5 grid max-w-md gap-3">
        {[['recipient', 'Full name'], ['phone', 'Phone'], ['street', 'Street address'], ['city', 'City']].map(([n, l]) => <label key={n} className="grid gap-1">{l}<input name={n} required defaultValue={editing[n] ?? ''} className="field" /></label>)}
        <label className="grid gap-1">State<select name="state" required defaultValue={editing.state ?? ''} className="field"><option value="">Choose</option>{states.map((s) => <option key={s}>{s}</option>)}</select></label>
        <button className="btn">Save address</button><button type="button" className="underline" onClick={() => setEditing(null)}>Cancel</button>
      </form>)}
  </div>)
}
