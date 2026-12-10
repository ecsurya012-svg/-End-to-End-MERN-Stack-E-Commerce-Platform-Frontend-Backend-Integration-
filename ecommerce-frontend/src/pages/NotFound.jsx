import { Link } from 'react-router-dom'
import { FiArrowLeft, FiCompass } from 'react-icons/fi'

export default function NotFound() {
  return (
    <div className="page">
      <div className="container py-5">
        <div className="error-panel">
          <span className="error-code">404</span>
          <span className="error-icon">
            <FiCompass aria-hidden="true" />
          </span>
          <h1>This page took a wrong turn</h1>
          <p>The link may be outdated, or the page may have moved. The rest of the store is still open.</p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <Link to="/" className="btn btn-brand">
              <FiArrowLeft aria-hidden="true" /> Back home
            </Link>
            <Link to="/products" className="btn btn-outline-brand">
              Browse products
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
