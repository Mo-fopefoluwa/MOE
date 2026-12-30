import { useEffect, useState } from 'react'
import { supabase } from '../../services/supabase'
import { useAuth } from './AuthProvider'

// admin is null while checking. The database enforces admin rights; this only controls what is shown.
export function useAdminStatus() {
  const { user, loading } = useAuth()
  const [result, setResult] = useState({ id: null, admin: false, error: '' })
  useEffect(() => {
    if (user) supabase.rpc('is_admin').then(({ data, error }) => setResult({ id: user.id, admin: data === true, error: error?.message ?? '' }))
  }, [user?.id])
  if (loading || (user && result.id !== user.id)) return { admin: null, error: '' }
  return user ? { admin: result.admin, error: result.error } : { admin: false, error: '' }
}
export const useIsAdmin = () => useAdminStatus().admin
