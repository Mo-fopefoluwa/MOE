import { Link } from 'react-router'
import { User } from 'lucide-react'
import { useAuth } from '../features/auth/AuthProvider'
import { useIsAdmin } from '../features/auth/useIsAdmin'
import { supabase } from '../services/supabase'

export default function UserMenu() {
  const { user } = useAuth()
  const admin = useIsAdmin()
  return (<>
    <Link to={user ? '/account' : '/login'} aria-label={user ? 'My account' : 'Sign in or register'} className="grid size-11 place-items-center md:hidden"><User size={20} /></Link>
    <div className="hidden items-center gap-3 border-l border-gold/50 pl-5 text-sm md:flex">
      {user ? (<>
        <Link to="/account" className="flex items-center gap-2"><User size={18} />{user.user_metadata?.full_name?.split(' ')[0] || 'Account'}</Link>
        {admin && <Link to="/admin" className="text-mauve-ink underline">Dashboard</Link>}
        <button onClick={() => supabase.auth.signOut()} className="underline">Sign out</button>
      </>) : (<><Link to="/login">Sign in</Link><Link to="/register" className="btn text-sm">Register</Link></>)}
    </div>
  </>)
}
