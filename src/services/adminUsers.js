import { supabase } from './supabase'

export async function manageAdmins(payload) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase.functions.invoke('manage-admins', { body: payload })
  if (error) throw new Error(error.message || 'Could not reach admin management.')
  if (data?.error) throw new Error(data.error)
  return data
}
