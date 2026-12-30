import { useEffect, useState } from 'react'
import { addPhoto, photoUrl, photosOf, remove, removeFiles, save } from '../../services/admin'

export default function Photos({ row, notify }) {
  const [photos, setPhotos] = useState([])
  const [busy, setBusy] = useState(false)
  const load = () => photosOf(row.id).then(setPhotos).catch((e) => notify(e.message))
  useEffect(() => { load() }, [row.id])
  const run = async (task) => { setBusy(true); try { await task(); notify('Photos updated'); await load() } catch (e) { notify(e.message) } finally { setBusy(false) } }
  const upload = (files) => run(async () => { for (const file of files) await addPhoto(row, file) })
  return (
    <div className="mt-6 border-t border-rose pt-4"><h3 className="text-2xl">Photos</h3>
      <div className="my-3 grid grid-cols-3 gap-3">{photos.map((p, i) => <div key={p.id} className="text-sm">
        <img src={photoUrl(p.path)} alt={p.alt} className="aspect-square w-full rounded-lg object-cover" />
        {i === 0 ? <span className="block">Main photo</span> : <button type="button" disabled={busy} className="block underline" onClick={() => run(() => save('product_images', { position: Math.floor(Date.now() / 1000) }, p.id))}>Make main</button>}
        <button type="button" disabled={busy} className="text-mauve-ink underline" onClick={() => window.confirm('Delete this photo?') && run(async () => { await remove('product_images', p.id); await removeFiles([p.path]) })}>Delete</button></div>)}</div>
      <label className="btn cursor-pointer">Upload photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} className="sr-only" onChange={(e) => { const files = Array.from(e.target.files ?? []); if (files.length) upload(files); e.target.value = '' }} /></label>
    </div>
  )
}
