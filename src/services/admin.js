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
  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const path = `${product.id}/${crypto.randomUUID()}.${extension}`
  check(await supabase.storage.from('products').upload(path, file))
  try {
    await save('product_images', { product_id: product.id, variant_id: variantId, path, alt: variantId ? `${product.name} - variant` : product.name, position: Date.now() })
  } catch (error) {
    await supabase.storage.from('products').remove([path])
    throw error
  }
}

export const removeFiles = async (paths) => paths.length && check(await supabase.storage.from('products').remove(paths))
export const photoUrl = (path) => supabase.storage.from('products').getPublicUrl(path).data.publicUrl
export const photosOf = async (productId) => check(await supabase.from('product_images').select('*').eq('product_id', productId).order('position', { ascending: false }))
export const variantsOf = async (productId) => check(await supabase.from('product_variants').select('*').eq('product_id', productId).order('label'))
export const addressesOf = async (userId) => check(await supabase.from('addresses').select('*').eq('user_id', userId))
export const ordersOf = async (userId) => check(await supabase.from('orders').select('number, status, total_kobo').eq('user_id', userId))
