import { confirm } from '../Confirm'
import { useEffect, useState } from 'react'
import { addPhoto, photoUrl, photosOf, remove, removeFiles, save } from '../../services/admin'

export default function Photos({ row, notify }) {
  const [photos, setPhotos] = useState([])
  const [busy, setBusy] = useState(false)
  const load = () => photosOf(row.id).then(setPhotos).catch((e) => notify(e.message))
  useEffect(() => { load() }, [row.id])
  const run = async (task, success = 'Photos updated.') => {
    setBusy(true)
    try { await task(); notify(success); await load() }
    catch (e) { notify(`Photo error: ${e.message}`) }
    finally { setBusy(false) }
  }
  const upload = (files) => run(async () => {
    const uploaded = []
    for (const file of files) uploaded.push(await addPhoto(row, file))
    return uploaded
  }, `Successfully uploaded ${files.length} photo${files.length === 1 ? '' : 's'}.`)
  return (
    <section className="mt-6 border-t border-rose pt-4">
      <h3 className="text-2xl">Product photos</h3>
      <p className="mt-1 text-xs text-mauve-ink">JPG, PNG or WEBP · 5 MB maximum per image.</p>
      <div className="my-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.filter((p) => !p.variant_id).map((p, i) => <div key={p.id} className="overflow-hidden rounded-xl border border-rose bg-ivory">
          <div className="relative">
            <img src={photoUrl(p.path)} alt={p.alt || row.name} onError={() => notify(`Could not display image: ${p.path}`)} className="aspect-square w-full object-cover" />
            {i === 0 && <span className="absolute bottom-2 left-2 rounded-full bg-ivory/95 px-2.5 py-1 text-[11px] font-medium text-espresso shadow-sm">Main photo</span>}
          </div>
          <div className="flex items-center justify-between gap-2 px-2.5 py-2 text-xs">
            {i !== 0 ? <button type="button" disabled={busy} className="underline underline-offset-2" onClick={() => run(() => save('product_images', { position: Math.max(0, ...photos.map((photo) => photo.position ?? 0)) + 1 }, p.id), 'Main photo updated.')}>Make main</button> : <span className="text-mauve-ink">Primary</span>}
            <button type="button" disabled={busy} className="text-mauve-ink underline underline-offset-2" onClick={async () => await confirm('Delete this photo?') && run(async () => { await remove('product_images', p.id); await removeFiles([p.path]) })}>Remove</button>
          </div>
        </div>)}
      </div>
      <label className="group relative flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-rose bg-blush/40 px-5 py-5 text-center transition hover:border-mauve hover:bg-blush">
        <span className="flex size-10 items-center justify-center rounded-full bg-ivory text-mauve-ink shadow-sm transition group-hover:scale-105">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-5" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M4 16.5v2A1.5 1.5 0 005.5 20h13a1.5 1.5 0 001.5-1.5v-2" /></svg>
        </span>
        <span className="text-sm font-medium">{busy ? 'Uploading photos…' : 'Upload product photos'}</span>
        <span className="text-xs text-mauve-ink">Select multiple images</span>
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} className="sr-only" onChange={(e) => { const files = Array.from(e.target.files ?? []); if (files.length) upload(files); e.target.value = '' }} />
      </label>
    </section>
  )
}
