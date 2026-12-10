import { FiLoader } from 'react-icons/fi'

export function Spinner({ label = 'Loading…', size = 'md' }) {
  return (
    <div className={`app-spinner app-spinner--${size}`} role="status">
      <FiLoader className="spin" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export function SkeletonGrid({ count = 8 }) {
  return (
    <div className="row g-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={index}>
          <div className="skeleton-card">
            <div className="skeleton skeleton-media" />
            <div className="skeleton-card-body">
              <div className="skeleton skeleton-line skeleton-line--sm" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line skeleton-line--lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function PageLoader({ label = 'Loading your store…' }) {
  return (
    <div className="page-loader">
      <div className="page-loader-mark">
        <FiLoader className="spin" aria-hidden="true" />
      </div>
      <p>{label}</p>
    </div>
  )
}

export function TableSkeleton({ rows = 6 }) {
  return (
    <div className="table-skeleton" aria-hidden="true">
      {Array.from({ length: rows }).map((_, index) => (
        <div className="skeleton skeleton-line" key={index} />
      ))}
    </div>
  )
}

export default Spinner
