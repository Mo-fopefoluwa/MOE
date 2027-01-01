import { createBrowserRouter } from 'react-router'
import StoreLayout from '../layouts/StoreLayout'
import Home from '../pages/Home'
import Shop from '../pages/Shop'
import Product from '../pages/Product'
import { Bag, Wishlist } from '../pages/Saved'
import AuthPage from '../pages/Auth'
import Account from '../pages/Account'
import Checkout from '../pages/Checkout'
import Sizing from '../pages/Sizing'
import Info from '../pages/Info'
import { pages } from '../data/pages'

export const router = createBrowserRouter([{ element: <StoreLayout />, children: [
  { path: '/', element: <Home /> },
  { path: '/shop', element: <Shop /> },
  { path: '/product/:slug', element: <Product /> },
  { path: '/sizing', element: <Sizing /> },
  { path: '/account', element: <Account /> },
  ...[['login', 'login'], ['register', 'register'], ['forgot-password', 'forgot'], ['reset-password', 'reset']]
    .map(([path, mode]) => ({ path: `/${path}`, element: <AuthPage key={mode} mode={mode} /> })),
  { path: '/checkout', element: <Checkout /> },
  { path: '/cart', element: <Bag /> },
  { path: '/wishlist', element: <Wishlist /> },
  ...Object.keys(pages).map((slug) => ({ path: `/${slug}`, element: <Info slug={slug} /> })),
  { path: '*', element: <p className="wrap mt-10">Page not found.</p> },
] },
  { path: '/admin/*', lazy: async () => ({ Component: (await import('../pages/admin/routes')).default }) },
])
