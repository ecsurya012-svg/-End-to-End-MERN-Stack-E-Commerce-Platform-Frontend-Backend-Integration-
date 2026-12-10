import { useState } from 'react'
import { FiPackage } from 'react-icons/fi'

const GRADIENTS = {
  Electronics: 'linear-gradient(135deg, #f97316 0%, #ea580c 45%, #7c2d12 100%)',
  Fashion: 'linear-gradient(135deg, #be185d 0%, #831843 55%, #4c0519 100%)',
  'Home & Living': 'linear-gradient(135deg, #b45309 0%, #92400e 55%, #451a03 100%)',
  Books: 'linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 55%, #172554 100%)',
  Sports: 'linear-gradient(135deg, #4d7c0f 0%, #365314 55%, #1a2e05 100%)',
}

export default function ProductImage({ src, alt, category = '', className = '' }) {
  // Track which URL failed instead of a boolean so reused cards automatically
  // retry when they receive a new image (filters, admin edits, recommendations).
  const [failedSrc, setFailedSrc] = useState(null)
  const failed = Boolean(src) && failedSrc === src

  return (
    <div className={`product-media ${className}`.trim()}>
      {src && !failed ? (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailedSrc(src)} />
      ) : (
        <div
          className="product-media-fallback"
          style={{ background: GRADIENTS[category] || GRADIENTS.Electronics }}
          role="img"
          aria-label={alt}
        >
          <FiPackage aria-hidden="true" />
          <span>{category || 'E-CART'}</span>
        </div>
      )}
    </div>
  )
}
