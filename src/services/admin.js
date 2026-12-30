import { supabase } from './supabase'

const check = ({ data, error }) => { if (error) throw error; return data }

export const list = async (table, select = '*', order = 'id', ascending = true) => check(await supabase.from(table).select(select).order(order, { ascending }))

export async function save(table, values, id) {
  const q = id == null ? supabase.from(table).insert(values) : supabase.from(table).update(values).eq('id', id)
  const data = check(await q.select())
  if (!data.length) throw new Error('Nothing changed. Check your permissions.')
  return data[0]
}

export async function remove(table, id) {
  const data = check(await supabase.from(table).delete().eq('id', id).select())
  if (!data.length) throw new Error('Nothing was deleted. Check your permissions.')
}

export async function addPhoto(product, file, variantId = null) {
  if (!supabase) throw new Error('Supabase is not configured. Check the VITE_SUPABASE_URL and publishable key.')
  if (!product?.id) throw new Error('Save the product before uploading photos.')
  if (!file) throw new Error('Choose an image first.')
  const allowed = ['image/jpeg', 'image/png', 'image/webp']
  if (!allowed.includes(file.type)) throw new Error('Use a JPG, PNG or WEBP image.')
  if (file.size > 5 * 1024 * 1024) throw new Error('Each image must be 5 MB or smaller.')
  const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `${product.id}/${crypto.randomUUID()}.${extension}`
  const uploaded = check(await supabase.storage.from('products').upload(path, file, {
    contentType: file.type, cacheControl: '3600', upsert: false,
  }))
  if (!uploaded?.path) throw new Error('Supabase did not confirm the image upload.')
  try {
    const existingPhotos = check(await supabase.from('product_images').select('position').eq('product_id', product.id).order('position', { ascending: false }).limit(1))
    const position = (existingPhotos?.[0]?.position ?? -1) + 1
    await save('product_images', { product_id: product.id, variant_id: variantId, path: uploaded.path, alt: variantId ? `${product.name} - variant` : product.name, position })
  } catch (error) {
    const cleanup = await supabase.storage.from('products').remove([uploaded.path])
    if (cleanup.error) console.error('Could not clean up failed product image upload:', cleanup.error)
    throw new Error(`Image uploaded, but its product record could not be saved: ${error.message}`)
  }
  return uploaded.path
}

export const removeFiles = async (paths) => paths.length && check(await supabase.storage.from('products').remove(paths))
export const photoUrl = (path) => supabase.storage.from('products').getPublicUrl(path).data.publicUrl
export const photosOf = async (productId) => check(await supabase.from('product_images').select('*').eq('product_id', productId).order('position', { ascending: false }))
export const variantsOf = async (productId) => check(await supabase.from('product_variants').select('*').eq('product_id', productId).order('label'))
export const addressesOf = async (userId) => check(await supabase.from('addresses').select('*').eq('user_id', userId))
export const ordersOf = async (userId) => check(await supabase.from('orders').select('number, status, total_kobo').eq('user_id', userId))
