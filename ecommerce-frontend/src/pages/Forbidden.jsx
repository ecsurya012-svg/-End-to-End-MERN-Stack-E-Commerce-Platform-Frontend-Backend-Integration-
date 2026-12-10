import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { FiArrowLeft, FiLock, FiShoppingBag } from 'react-icons/fi'

export default function Forbidden() {
  const { user } = useSelector((state) => state.auth)

  return (
    <div className="page">
      <div className="container py-5">
        <div className="error-panel">
          <span className="error-code">403</span>
          <span className="error-icon">
            <FiLock aria-hidden="true" />
          </span>
          <h1>That area is restricted</h1>
          <p>
            {user
              ? `Your account has the "${user.role}" role, which does not have access to this page.`
              : 'You need to sign in with an authorised account to view this page.'}
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <Link to="/" className="btn btn-brand">
              <FiShoppingBag aria-hidden="true" /> Back to the store
            </Link>
            {!user && (
              <Link to="/login" className="btn btn-outline-brand">
                Sign in
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin" className="btn btn-outline-brand">
                Admin dashboard
              </Link>
            )}
          </div>
          <Link to="/products" className="text-link mt-4">
            <FiArrowLeft aria-hidden="true" /> Browse products
          </Link>
        </div>
      </div>
    </div>
  )
}
