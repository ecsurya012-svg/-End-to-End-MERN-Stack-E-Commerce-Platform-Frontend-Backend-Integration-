import { FaRegStar, FaStar, FaStarHalfAlt } from 'react-icons/fa'

export default function Rating({ value = 0, count, compact = false }) {
  const rating = Math.max(0, Math.min(5, Number(value) || 0))
  const full = Math.floor(rating)
  const half = rating - full >= 0.5

  return (
    <span className={`rating ${compact ? 'rating--compact' : ''}`.trim()} aria-label={`Rated ${rating} out of 5`}>
      <span className="rating-stars" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, index) => {
          if (index < full) return <FaStar key={index} />
          if (index === full && half) return <FaStarHalfAlt key={index} />
          return <FaRegStar key={index} />
        })}
      </span>
      <span className="rating-value">{rating.toFixed(1)}</span>
      {!compact && count !== undefined && <span className="rating-count">({count} reviews)</span>}
    </span>
  )
}
