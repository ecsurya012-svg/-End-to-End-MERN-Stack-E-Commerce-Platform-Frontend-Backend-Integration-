const TOAST_EVENT = 'ecart:toast'

export const showToast = (message, variant = 'success') => {
  window.dispatchEvent(
    new CustomEvent(TOAST_EVENT, {
      detail: { message, variant, id: `${Date.now()}-${Math.random().toString(16).slice(2)}` },
    }),
  )
}

showToast.success = (message) => showToast(message, 'success')
showToast.error = (message) => showToast(message, 'danger')
showToast.info = (message) => showToast(message, 'info')
showToast.warning = (message) => showToast(message, 'warning')

export { TOAST_EVENT }
