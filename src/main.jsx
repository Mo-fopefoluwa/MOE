import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { router } from './app/router'
import AuthProvider from './features/auth/AuthProvider'
import { loadCatalog } from './services/catalog'
import Toaster from './components/Toast'
import WishlistSync from './features/wishlist/WishlistSync'
import { loadSettings } from './services/settings'
import './styles/index.css'
import ConfirmDialog from './components/Confirm'
import './styles/cute.css'
import './utils/closeOnOutside'
import './utils/keepVideosPlaying'
import { PageSkeleton } from './components/Skeleton'

const root = createRoot(document.getElementById('root'))
root.render(<PageSkeleton />)

loadSettings().catch((error) => console.error('Unable to load store settings:', error)).finally(() => {
  loadCatalog()
  root.render(
    <StrictMode>
      <AuthProvider>
        <ConfirmDialog />
      <RouterProvider router={router} />
        <WishlistSync />
        <Toaster />
      </AuthProvider>
    </StrictMode>
  )
})
