import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  FiChevronDown,
  FiGrid,
  FiLogOut,
  FiMenu,
  FiPackage,
  FiSearch,
  FiShoppingBag,
  FiUser,
  FiX,
} from 'react-icons/fi'
import { selectCartCount } from '@/redux/slices/cartSlice'
import { logoutUser } from '@/redux/thunks/authThunks'
import { initials } from '@/utils/format'
import { showToast } from '@/utils/toast'

const navLinkClass = ({ isActive }) => `nav-link app-nav-link ${isActive ? 'active' : ''}`

export default function Navbar() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useSelector((state) => state.auth)
  const cartCount = useSelector(selectCartCount)
  const [menuOpen, setMenuOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)
  const [search, setSearch] = useState('')
  const userMenuRef = useRef(null)

  useEffect(() => {
    setMenuOpen(false)
    setUserOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) setUserOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSearch = (event) => {
    event.preventDefault()
    const query = search.trim()
    navigate(query ? `/products?search=${encodeURIComponent(query)}` : '/products')
    setSearch('')
    setMenuOpen(false)
  }

  const handleLogout = async () => {
    setUserOpen(false)
    setMenuOpen(false)
    await dispatch(logoutUser())
    showToast.info('You have been signed out.')
    navigate('/')
  }

  const isAdmin = user?.role === 'admin'

  return (
    <>
      <div className="top-strip">
        <div className="container d-flex align-items-center justify-content-between">
          <span>Free shipping on orders over $50</span>
          <span className="d-none d-md-inline">Secure JWT checkout · RapidMiner-powered recommendations</span>
        </div>
      </div>

      <header className="site-header">
        <div className="container">
          <nav className="navbar navbar-expand-lg app-navbar px-0" aria-label="Main navigation">
            <Link className="navbar-brand app-brand" to="/">
              <span className="brand-mark">
                <FiShoppingBag aria-hidden="true" />
              </span>
              <span className="brand-name">
                E-<span>CART</span>
              </span>
            </Link>

            <div className="nav-actions">
              <Link to="/cart" className="cart-button" aria-label={`Cart with ${cartCount} item(s)`}>
                <FiShoppingBag aria-hidden="true" />
                {cartCount > 0 && <span className="cart-count">{cartCount > 99 ? '99+' : cartCount}</span>}
              </Link>

              {user ? (
                <div className="user-menu d-none d-lg-block" ref={userMenuRef}>
                  <button
                    type="button"
                    className="user-chip"
                    onClick={() => setUserOpen((open) => !open)}
                    aria-expanded={userOpen}
                    aria-haspopup="menu"
                  >
                    <span className="avatar">{initials(user.name)}</span>
                    <span className="user-chip-text d-none d-xl-flex">
                      <strong>{user.name.split(' ')[0]}</strong>
                      <small>{user.role}</small>
                    </span>
                    <FiChevronDown aria-hidden="true" />
                  </button>
                  {userOpen && (
                    <div className="user-dropdown" role="menu">
                      <div className="user-dropdown-head">
                        <span className="avatar">{initials(user.name)}</span>
                        <div>
                          <strong>{user.name}</strong>
                          <small>{user.email}</small>
                        </div>
                      </div>
                      <Link to="/profile" role="menuitem">
                        <FiUser aria-hidden="true" /> My profile
                      </Link>
                      {user.role !== 'guest' && (
                        <Link to="/orders" role="menuitem">
                          <FiPackage aria-hidden="true" /> My orders
                        </Link>
                      )}
                      {isAdmin && (
                        <Link to="/admin" role="menuitem">
                          <FiGrid aria-hidden="true" /> Admin dashboard
                        </Link>
                      )}
                      <button type="button" className="user-dropdown-logout" onClick={handleLogout} role="menuitem">
                        <FiLogOut aria-hidden="true" /> Sign out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="d-none d-lg-flex align-items-center gap-2">
                  <Link to="/login" className="btn btn-outline-brand btn-sm">
                    Sign in
                  </Link>
                  <Link to="/register" className="btn btn-brand btn-sm">
                    Join free
                  </Link>
                </div>
              )}

              <button
                type="button"
                className="navbar-toggler app-toggler d-lg-none"
                aria-controls="mainNav"
                aria-expanded={menuOpen}
                aria-label="Toggle navigation"
                onClick={() => setMenuOpen((open) => !open)}
              >
                {menuOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
              </button>
            </div>

            <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`} id="mainNav">
              <ul className="navbar-nav app-nav-links me-lg-auto">
                <li className="nav-item">
                  <NavLink to="/" end className={navLinkClass}>
                    Home
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink to="/products" className={navLinkClass}>
                    Shop
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink to="/contact" className={navLinkClass}>
                    Contact
                  </NavLink>
                </li>
                {isAdmin && (
                  <li className="nav-item d-lg-none">
                    <NavLink to="/admin" className={navLinkClass}>
                      Admin dashboard
                    </NavLink>
                  </li>
                )}
              </ul>

              <form className="nav-search" onSubmit={handleSearch} role="search">
                <FiSearch aria-hidden="true" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products…"
                  aria-label="Search products"
                />
                <button type="submit" className="visually-hidden">
                  Search
                </button>
              </form>

              <div className="d-lg-none mobile-auth">
                {user ? (
                  <>
                    <div className="mobile-user">
                      <span className="avatar">{initials(user.name)}</span>
                      <div>
                        <strong>{user.name}</strong>
                        <small>{user.email}</small>
                      </div>
                    </div>
                    <Link to="/profile" className="mobile-link">
                      <FiUser aria-hidden="true" /> My profile
                    </Link>
                    {user.role !== 'guest' && (
                      <Link to="/orders" className="mobile-link">
                        <FiPackage aria-hidden="true" /> My orders
                      </Link>
                    )}
                    {isAdmin && (
                      <Link to="/admin" className="mobile-link">
                        <FiGrid aria-hidden="true" /> Admin dashboard
                      </Link>
                    )}
                    <button type="button" className="btn btn-outline-danger w-100 mt-2" onClick={handleLogout}>
                      <FiLogOut aria-hidden="true" /> Sign out
                    </button>
                  </>
                ) : (
                  <div className="d-grid gap-2">
                    <Link to="/login" className="btn btn-outline-brand">
                      Sign in
                    </Link>
                    <Link to="/register" className="btn btn-brand">
                      Create a free account
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </nav>
        </div>
      </header>
    </>
  )
}
