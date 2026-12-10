import { lazy, Suspense, useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Route, Routes, useLocation } from 'react-router-dom'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ScrollToTop from '@/components/ScrollToTop'
import ToastHost from '@/components/ToastHost'
import ProtectedRoute from '@/components/ProtectedRoute'
import { PageLoader } from '@/components/Loader'

/* Route-level code splitting keeps the first paint small; each page is its
   own chunk and is fetched on demand (cached afterwards by the browser). */
const Home = lazy(() => import('@/pages/Home'))
const Products = lazy(() => import('@/pages/Products'))
const ProductDetail = lazy(() => import('@/pages/ProductDetail'))
const Cart = lazy(() => import('@/pages/Cart'))
const Checkout = lazy(() => import('@/pages/Checkout'))
const Orders = lazy(() => import('@/pages/Orders'))
const OrderDetail = lazy(() => import('@/pages/OrderDetail'))
const Contact = lazy(() => import('@/pages/Contact'))
const Login = lazy(() => import('@/pages/Login'))
const Register = lazy(() => import('@/pages/Register'))
const Profile = lazy(() => import('@/pages/Profile'))
const Forbidden = lazy(() => import('@/pages/Forbidden'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout'))
const AdminOverview = lazy(() => import('@/pages/admin/AdminOverview'))
const AdminProducts = lazy(() => import('@/pages/admin/AdminProducts'))
const AdminOrders = lazy(() => import('@/pages/admin/AdminOrders'))
const AdminMessages = lazy(() => import('@/pages/admin/AdminMessages'))
const AdminAnalytics = lazy(() => import('@/pages/admin/AdminAnalytics'))
import { clearAuth, markInitialized } from '@/redux/slices/authSlice'
import { loadMe } from '@/redux/thunks/authThunks'
import { showToast } from '@/utils/toast'

export default function App() {
  const dispatch = useDispatch()
  const location = useLocation()
  const { token, initialized } = useSelector((state) => state.auth)
  const booted = useRef(false)

  // Validate a stored JWT once on start-up; no token means an instant boot.
  useEffect(() => {
    if (booted.current) return
    booted.current = true
    if (token) dispatch(loadMe())
    else dispatch(markInitialized())
  }, [dispatch, token])

  // The axios interceptor emits this when a request receives a 401.
  useEffect(() => {
    const handleExpired = () => {
      dispatch(clearAuth())
      showToast.warning('Your session expired. Please sign in again.')
    }
    window.addEventListener('ecart:auth-expired', handleExpired)
    return () => window.removeEventListener('ecart:auth-expired', handleExpired)
  }, [dispatch])

  if (!initialized) {
    return (
      <div className="app-boot">
        <PageLoader label="Starting E-CART…" />
      </div>
    )
  }

  const isAdminArea = location.pathname.startsWith('/admin')

  return (
    <div className="app-shell">
      <ScrollToTop />
      <ToastHost />
      <Navbar />
      <main className="app-main">
        <Suspense fallback={<PageLoader label="Loading page…" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forbidden" element={<Forbidden />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/profile" element={<Profile />} />
            </Route>

            <Route element={<ProtectedRoute roles={['user', 'admin']} />}>
              <Route path="/orders" element={<Orders />} />
              <Route path="/orders/:id" element={<OrderDetail />} />
            </Route>

            <Route element={<ProtectedRoute roles={['admin']} />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminOverview />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="messages" element={<AdminMessages />} />
                <Route path="analytics" element={<AdminAnalytics />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {!isAdminArea && <Footer />}
    </div>
  )
}
