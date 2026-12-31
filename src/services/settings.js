import { siteConfig } from '../config/siteConfig'
import { supabase } from './supabase'

// Values saved in the dashboard override siteConfig.js. Blank values keep the file's.
export async function loadSettings() {
  if (!supabase) return
  const { data } = await supabase.from('store_settings').select('brand').eq('id', 1).maybeSingle()
  const { email, phone, instagram, tiktok, ...rest } = data?.brand ?? {}
  const filled = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v != null))
  Object.assign(siteConfig, filled(rest))
  Object.assign(siteConfig.contact, filled({ email, phone }))
  Object.assign(siteConfig.social, filled({ instagram, tiktok }))
}
