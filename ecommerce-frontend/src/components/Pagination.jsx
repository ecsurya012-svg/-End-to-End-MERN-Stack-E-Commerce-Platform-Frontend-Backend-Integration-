import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'

const buildPages = (page, pages) => {
  if (pages <= 7) return Array.from({ length: pages }, (_, index) => index + 1)
  const items = [1]
  const start = Math.max(2, page - 1)
  const end = Math.min(pages - 1, page + 1)
  if (start > 2) items.push('…')
  for (let current = start; current <= end; current += 1) items.push(current)
  if (end < pages - 1) items.push('…')
  items.push(pages)
  return items
}

export default function Pagination({ page = 1, pages = 1, onChange, disabled = false }) {
  if (pages <= 1) return null
  const items = buildPages(page, pages)

  return (
    <nav className="app-pagination" aria-label="Pagination">
      <button type="button" onClick={() => onChange(page - 1)} disabled={disabled || page <= 1}>
        <FiChevronLeft aria-hidden="true" />
        <span className="d-none d-sm-inline">Previous</span>
      </button>
      {items.map((item, index) =>
        item === '…' ? (
          <span key={`gap-${index}`} className="app-pagination-gap">
            …
          </span>
        ) : (
          <button
            type="button"
            key={item}
            className={item === page ? 'is-active' : ''}
            onClick={() => onChange(item)}
            disabled={disabled}
            aria-current={item === page ? 'page' : undefined}
          >
            {item}
          </button>
        ),
      )}
      <button type="button" onClick={() => onChange(page + 1)} disabled={disabled || page >= pages}>
        <span className="d-none d-sm-inline">Next</span>
        <FiChevronRight aria-hidden="true" />
      </button>
    </nav>
  )
}
