import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { FiFilter, FiSearch, FiX } from 'react-icons/fi'
import ProductCard from '@/components/ProductCard'
import Pagination from '@/components/Pagination'
import Message from '@/components/Message'
import EmptyState from '@/components/EmptyState'
import { SkeletonGrid } from '@/components/Loader'
import { fetchProducts } from '@/redux/thunks/productThunks'
import { PRODUCT_CATEGORIES } from '@/utils/constants'
import { formatCurrency } from '@/utils/format'

const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'name', label: 'Name: A to Z' },
]

const RATINGS = [
  { value: '', label: 'Any rating' },
  { value: '4', label: '4★ & up' },
  { value: '3', label: '3★ & up' },
  { value: '2', label: '2★ & up' },
]

export default function Products() {
  const dispatch = useDispatch()
  const [searchParams, setSearchParams] = useSearchParams()
  const { items, total, page, pages, status, error } = useSelector((state) => state.products)

  const urlSearch = searchParams.get('search') || ''
  const urlCategory = searchParams.get('category') || ''
  const urlMinPrice = searchParams.get('minPrice') || ''
  const urlMaxPrice = searchParams.get('maxPrice') || ''
  const urlRating = searchParams.get('minRating') || ''
  const urlSort = searchParams.get('sort') || 'newest'

  const [searchInput, setSearchInput] = useState(urlSearch)
  const [minPrice, setMinPrice] = useState(urlMinPrice)
  const [maxPrice, setMaxPrice] = useState(urlMaxPrice)
  const [priceError, setPriceError] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(searchParams)
    dispatch(
      fetchProducts({
        search: params.get('search') || '',
        category: params.get('category') || '',
        minPrice: params.get('minPrice') || '',
        maxPrice: params.get('maxPrice') || '',
        minRating: params.get('minRating') || '',
        sort: params.get('sort') || 'newest',
        page: Number(params.get('page') || 1),
      }),
    )
  }, [dispatch, searchParams])

  useEffect(() => {
    setSearchInput(urlSearch)
  }, [urlSearch])

  useEffect(() => {
    setMinPrice(urlMinPrice)
    setMaxPrice(urlMaxPrice)
    setPriceError('')
  }, [urlMinPrice, urlMaxPrice])

  // Debounced search keeps URL + API state in sync without a request per keystroke.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchInput.trim() !== urlSearch) {
        const next = new URLSearchParams(searchParams)
        if (searchInput.trim()) next.set('search', searchInput.trim())
        else next.delete('search')
        next.delete('page')
        setSearchParams(next, { replace: true })
      }
    }, 450)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput])

  const updateParam = (name, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(name, value)
    else next.delete(name)
    next.delete('page')
    setSearchParams(next)
  }

  const clearAll = () => {
    setSearchParams({})
    setSearchInput('')
    setShowFilters(false)
  }

  const applyPrice = (event) => {
    event.preventDefault()
    const min = Number(minPrice)
    const max = Number(maxPrice)
    if (minPrice && maxPrice && min > max) {
      setPriceError('Minimum price cannot be greater than maximum price.')
      return
    }
    setPriceError('')
    const next = new URLSearchParams(searchParams)
    if (minPrice) next.set('minPrice', minPrice)
    else next.delete('minPrice')
    if (maxPrice) next.set('maxPrice', maxPrice)
    else next.delete('maxPrice')
    next.delete('page')
    setSearchParams(next)
  }

  const applyPricePreset = (min, max) => {
    setMinPrice(min)
    setMaxPrice(max)
    setPriceError('')
    const next = new URLSearchParams(searchParams)
    if (min) next.set('minPrice', min)
    else next.delete('minPrice')
    if (max) next.set('maxPrice', max)
    else next.delete('maxPrice')
    next.delete('page')
    setSearchParams(next)
  }

  const removeFilter = (name) => {
    if (name === 'price') {
      const next = new URLSearchParams(searchParams)
      next.delete('minPrice')
      next.delete('maxPrice')
      next.delete('page')
      setSearchParams(next)
      return
    }
    updateParam(name, '')
  }

  const activeFilters = []
  if (urlSearch) activeFilters.push({ key: 'search', label: `“${urlSearch}”` })
  if (urlCategory) activeFilters.push({ key: 'category', label: urlCategory })
  if (urlMinPrice || urlMaxPrice) {
    activeFilters.push({
      key: 'price',
      label:
        urlMinPrice && urlMaxPrice
          ? `${formatCurrency(urlMinPrice)} – ${formatCurrency(urlMaxPrice)}`
          : urlMinPrice
            ? `From ${formatCurrency(urlMinPrice)}`
            : `Up to ${formatCurrency(urlMaxPrice)}`,
    })
  }
  if (urlRating) activeFilters.push({ key: 'minRating', label: `${urlRating}★ & up` })

  const start = total === 0 ? 0 : (page - 1) * 12 + 1
  const end = Math.min(total, page * 12)
  const categoryTitle = urlCategory || 'All products'

  return (
    <div className="page shop-page">
      <div className="container py-4 py-lg-5">
        <div className="shop-heading">
          <div>
            <span className="eyebrow">Shop the catalogue</span>
            <h1>{categoryTitle}</h1>
            <p>Search, filter and sort live against the Express + MongoDB product API.</p>
          </div>
          <form
            className="shop-search"
            onSubmit={(event) => {
              event.preventDefault()
              updateParam('search', searchInput.trim())
            }}
            role="search"
          >
            <FiSearch aria-hidden="true" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by name, tag or category…"
              aria-label="Search products"
            />
            <button type="submit" className="btn btn-brand">
              Search
            </button>
          </form>
        </div>

        <div className="row g-4">
          <aside className="col-lg-3">
            <button
              type="button"
              className="btn btn-outline-brand w-100 d-lg-none mb-3"
              onClick={() => setShowFilters((open) => !open)}
              aria-expanded={showFilters}
            >
              <FiFilter aria-hidden="true" /> {showFilters ? 'Hide filters' : 'Show filters'}
            </button>

            <div className={`filter-card ${showFilters ? 'is-open' : ''}`}>
              <div className="filter-card-head">
                <h2>Filters</h2>
                <button type="button" className="filter-clear" onClick={clearAll}>
                  Clear all
                </button>
              </div>

              <div className="filter-group">
                <h3>Price range</h3>
                <form onSubmit={applyPrice} className="price-form">
                  <div className="price-inputs">
                    <div className="input-group input-group-sm">
                      <span className="input-group-text">$</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className="form-control"
                        placeholder="Min"
                        value={minPrice}
                        onChange={(event) => setMinPrice(event.target.value)}
                        aria-label="Minimum price"
                      />
                    </div>
                    <span className="price-dash">–</span>
                    <div className="input-group input-group-sm">
                      <span className="input-group-text">$</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className="form-control"
                        placeholder="Max"
                        value={maxPrice}
                        onChange={(event) => setMaxPrice(event.target.value)}
                        aria-label="Maximum price"
                      />
                    </div>
                  </div>
                  {priceError && <p className="field-error">{priceError}</p>}
                  <button type="submit" className="btn btn-outline-brand btn-sm w-100">
                    Apply price
                  </button>
                </form>
                <div className="price-presets">
                  <button type="button" onClick={() => applyPricePreset('', '50')}>
                    Under $50
                  </button>
                  <button type="button" onClick={() => applyPricePreset('50', '100')}>
                    $50 – $100
                  </button>
                  <button type="button" onClick={() => applyPricePreset('100', '200')}>
                    $100 – $200
                  </button>
                  <button type="button" onClick={() => applyPricePreset('200', '')}>
                    $200+
                  </button>
                </div>
              </div>

              <div className="filter-group">
                <h3>Category</h3>
                <div className="filter-options">
                  <button
                    type="button"
                    className={`filter-option ${!urlCategory ? 'is-active' : ''}`}
                    onClick={() => updateParam('category', '')}
                  >
                    All categories
                  </button>
                  {PRODUCT_CATEGORIES.map((category) => (
                    <button
                      type="button"
                      key={category}
                      className={`filter-option ${urlCategory === category ? 'is-active' : ''}`}
                      onClick={() => updateParam('category', category)}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-group">
                <h3>Customer rating</h3>
                <select
                  className="form-select form-select-sm"
                  value={urlRating}
                  onChange={(event) => updateParam('minRating', event.target.value)}
                  aria-label="Minimum rating"
                >
                  {RATINGS.map((option) => (
                    <option value={option.value} key={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group mb-0">
                <h3>Sort by</h3>
                <select
                  className="form-select form-select-sm"
                  value={urlSort}
                  onChange={(event) => updateParam('sort', event.target.value)}
                  aria-label="Sort products"
                >
                  {SORTS.map((option) => (
                    <option value={option.value} key={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </aside>

          <div className="col-lg-9">
            <div className="shop-toolbar">
              <span>
                {status === 'loading' ? 'Loading products…' : `${total} product${total === 1 ? '' : 's'} found`}
                {status === 'succeeded' && total > 0 && (
                  <span className="toolbar-range">
                    {' '}
                    · showing {start}–{end}
                  </span>
                )}
              </span>
              <select
                className="form-select form-select-sm d-none d-lg-block"
                value={urlSort}
                onChange={(event) => updateParam('sort', event.target.value)}
                aria-label="Sort products"
              >
                {SORTS.map((option) => (
                  <option value={option.value} key={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {activeFilters.length > 0 && (
              <div className="filter-chips">
                {activeFilters.map((filter) => (
                  <button type="button" key={filter.key} className="filter-chip" onClick={() => removeFilter(filter.key)}>
                    {filter.label} <FiX aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}

            {status === 'failed' && (
              <Message variant="danger" title="Could not load products">
                {error} Make sure the backend is running and `VITE_API_URL` points to it.
              </Message>
            )}

            {status === 'loading' && <SkeletonGrid count={8} />}

            {status !== 'loading' && items.length === 0 && (
              <EmptyState
                title="No products match those filters"
                text="Try a broader search, remove a filter, or browse the full catalogue."
                actionLabel="Clear filters"
                onAction={clearAll}
              />
            )}

            {items.length > 0 && (
              <>
                <div className="row g-4">
                  {items.map((product) => (
                    <div className="col-12 col-sm-6 col-xl-4" key={product._id}>
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
                <Pagination
                  page={page}
                  pages={pages}
                  disabled={status === 'loading'}
                  onChange={(nextPage) => {
                    const next = new URLSearchParams(searchParams)
                    if (nextPage <= 1) next.delete('page')
                    else next.set('page', String(nextPage))
                    setSearchParams(next)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
