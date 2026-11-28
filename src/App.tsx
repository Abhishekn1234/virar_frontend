import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { Sprout } from 'lucide-react'
import './App.css'
import { StoreProvider, useStore } from './presentation/hooks/useStore'
import SiteHeader from './presentation/components/SiteHeader'
import { CartDrawer, EnquiryDialog, LoginDialog } from './presentation/components/StoreOverlays'

const AdminPage = lazy(() => import('./presentation/pages/AdminPage'))
const OrdersPage = lazy(() => import('./presentation/pages/OrdersPage'))
const ProductPage = lazy(() => import('./presentation/pages/ProductPage'))
const ShopPage = lazy(() => import('./presentation/pages/ShopPage'))

function StoreApplication() {
  const store = useStore()
  return <div className="app-shell" aria-busy={!store.authReady}>
    <SiteHeader />
    <Suspense fallback={<main className="workspace"><p className="muted">Loading page…</p></main>}>
      <Routes>
        <Route path="/" element={<ShopPage />} />
        <Route path="/products/:id" element={<ProductPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/:tab" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
    <footer className="site-footer"><Link className="brand footer-brand" to="/"><span className="brand-mark"><Sprout size={22} /></span><span>virar<span className="brand-light">organics</span><small>GOOD FOOD, GOOD ROOTS</small></span></Link><span>Grown with care in Virar, Maharashtra.</span><span>© 2026 Virar Organics</span></footer>
    <div className="bottom-note"><span>✳</span> GOOD FOOD, GOOD ROOTS</div>
    <CartDrawer />
    <LoginDialog />
    <EnquiryDialog />
    <Toaster position="top-center" />
  </div>
}

export default function App() {
  return <BrowserRouter><StoreProvider><StoreApplication /></StoreProvider></BrowserRouter>
}
