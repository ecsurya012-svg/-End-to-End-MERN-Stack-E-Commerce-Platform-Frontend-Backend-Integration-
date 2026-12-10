import { FiAlertCircle, FiAlertTriangle, FiCheckCircle, FiInfo, FiX } from 'react-icons/fi'

const ICONS = {
  success: FiCheckCircle,
  danger: FiAlertCircle,
  warning: FiAlertTriangle,
  info: FiInfo,
}

export default function Message({ variant = 'info', title, children, onClose, className = '' }) {
  const Icon = ICONS[variant] || FiInfo
  return (
    <div className={`app-alert app-alert--${variant} ${className}`.trim()} role="alert">
      <Icon className="app-alert-icon" aria-hidden="true" />
      <div className="app-alert-content">
        {title && <strong>{title}</strong>}
        <div>{children}</div>
      </div>
      {onClose && (
        <button type="button" className="app-alert-close" onClick={onClose} aria-label="Dismiss notification">
          <FiX aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
