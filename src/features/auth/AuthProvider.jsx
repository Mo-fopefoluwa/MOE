import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../../services/supabase'

const Auth = createContext({ user: null, loading: false })
export const useAuth = () => useContext(Auth)

export default function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, loading: !!supabase })
  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setState({ user: session?.user ?? null, loading: false }))
    return () => data.subscription.unsubscribe()
  }, [])
  return <Auth.Provider value={state}>{children}</Auth.Provider>
}
