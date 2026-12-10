import { Link } from 'react-router-dom'
import { FiArrowRight, FiPackage } from 'react-icons/fi'

export default function EmptyState({
  icon: Icon = FiPackage,
  title = 'Nothing here yet',
  text = 'Try changing your filters or explore the store.',
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon aria-hidden="true" />
      </div>
      <h2>{title}</h2>
      <p>{text}</p>
      {actionLabel &&
        (actionTo ? (
          <Link to={actionTo} className="btn btn-brand">
            {actionLabel} <FiArrowRight aria-hidden="true" />
          </Link>
        ) : (
          <button type="button" className="btn btn-brand" onClick={onAction}>
            {actionLabel} <FiArrowRight aria-hidden="true" />
          </button>
        ))}
    </div>
  )
}
