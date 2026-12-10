import { Link, NavLink, Outlet } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  FiArrowUpRight,
  FiBarChart2,
  FiBox,
  FiClipboard,
  FiGrid,
  FiLogOut,
  FiMail,
  FiShoppingBag,
} from 'react-icons/fi'
import { logoutUser } from '@/redux/thunks/authThunks'
import { initials } from '@/utils/format'
import { showToast } from '@/utils/toast'

const navItems = [
  { to: '/admin', label: 'Overview', icon: FiGrid, end: true },
  { to: '/admin/products', label: 'Products', icon: FiBox },
  { to: '/admin/orders', label: 'Orders', icon: FiClipboard },
  { to: '/admin/messages', label: 'Messages', icon: FiMail },
  { to: '/admin/analytics', label: 'Analytics & RapidMiner', icon: FiBarChart2 },
]

export default function AdminLayout() {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)

  const handleLogout = async () => {
    await dispatch(logoutUser())
    showToast.info('You have been signed out.')
  }

  const nav = (
    <nav className="admin-nav" aria-label="Admin sections">
      {navItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => `admin-nav-link ${isActive ? 'is-active' : ''}`}>
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="page admin-page">
      <div className="container py-4 py-lg-5">
        <div className="admin-shell">
          <aside className="admin-sidebar">
            <div className="admin-sidebar-brand">
              <span className="brand-mark">
                <FiShoppingBag aria-hidden="true" />
              </span>
              <div>
                <strong>E-CART</strong>
                <span>Admin console</span>
              </div>
            </div>

            {nav}

            <div className="admin-sidebar-foot">
              <Link to="/" className="admin-store-link">
                View storefront <FiArrowUpRight aria-hidden="true" />
              </Link>
              <div className="admin-user">
                <span className="avatar">{initials(user?.name)}</span>
                <div>
                  <strong>{user?.name}</strong>
                  <small>{user?.email}</small>
                </div>
              </div>
              <button type="button" className="btn btn-outline-danger btn-sm w-100" onClick={handleLogout}>
                <FiLogOut aria-hidden="true" /> Sign out
              </button>
            </div>
          </aside>

          <main className="admin-main">
            <div className="admin-mobile-nav d-lg-none">{nav}</div>
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
