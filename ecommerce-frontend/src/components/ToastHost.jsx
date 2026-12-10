import { useEffect, useState } from 'react'
import { FiCheckCircle, FiInfo, FiX, FiAlertCircle, FiAlertTriangle } from 'react-icons/fi'
import { TOAST_EVENT } from '@/utils/toast'

const ICONS = {
  success: FiCheckCircle,
  danger: FiAlertCircle,
  warning: FiAlertTriangle,
  info: FiInfo,
}

export default function ToastHost() {
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    const handleToast = (event) => {
      const toast = event.detail
      setToasts((current) => [...current, toast])
      window.setTimeout(() => {
        setToasts((current) => current.filter((item) => item.id !== toast.id))
      }, 4200)
    }
    window.addEventListener(TOAST_EVENT, handleToast)
    return () => window.removeEventListener(TOAST_EVENT, handleToast)
  }, [])

  const dismiss = (id) => setToasts((current) => current.filter((item) => item.id !== id))

  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.variant] || FiInfo
        return (
          <div key={toast.id} className={`app-toast app-toast--${toast.variant}`} role="status">
            <Icon className="app-toast-icon" aria-hidden="true" />
            <span>{toast.message}</span>
            <button type="button" onClick={() => dismiss(toast.id)} aria-label="Dismiss message">
              <FiX aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
