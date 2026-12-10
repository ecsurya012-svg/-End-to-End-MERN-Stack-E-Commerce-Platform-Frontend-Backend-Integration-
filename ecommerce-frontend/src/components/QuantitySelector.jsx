import { FiMinus, FiPlus } from 'react-icons/fi'

export default function QuantitySelector({ value, onChange, max = 99, disabled = false, small = false }) {
  const limit = Math.max(1, Number(max) || 1)
  return (
    <div className={`qty-selector ${small ? 'qty-selector--sm' : ''}`.trim()} role="group" aria-label="Quantity">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={disabled || value <= 1}
        aria-label="Decrease quantity"
      >
        <FiMinus aria-hidden="true" />
      </button>
      <span aria-live="polite">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(limit, value + 1))}
        disabled={disabled || value >= limit}
        aria-label="Increase quantity"
      >
        <FiPlus aria-hidden="true" />
      </button>
    </div>
  )
}
