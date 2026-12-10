import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  FiArrowLeft,
  FiChevronRight,
  FiEdit3,
  FiRefreshCw,
  FiShield,
  FiShoppingBag,
  FiTruck,
  FiZap,
} from 'react-icons/fi'
import ProductImage from '@/components/ProductImage'
import ProductCard from '@/components/ProductCard'
import Rating from '@/components/Rating'
import QuantitySelector from '@/components/QuantitySelector'
import Message from '@/components/Message'
import EmptyState from '@/components/EmptyState'
import { Spinner } from '@/components/Loader'
import { addToCart } from '@/redux/slices/cartSlice'
import { clearDetail, clearRecommendations } from '@/redux/slices/productSlice'
import { fetchProductById, fetchRecommendations } from '@/redux/thunks/productThunks'
import { formatCurrency } from '@/utils/format'
import { showToast } from '@/utils/toast'

export default function ProductDetail() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)
  const { detail, recommendations } = useSelector((state) => state.products)
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    setQuantity(1)
    dispatch(fetchProductById(id))
    dispatch(fetchRecommendations({ productId: id, limit: 4 }))
    return () => {
      dispatch(clearDetail())
      dispatch(clearRecommendations())
    }
  }, [dispatch, id])

  const product = detail.product
  const loading = detail.status === 'loading'
  const error = detail.status === 'failed'

  const addToCartNow = () => {
    dispatch(addToCart({ product, quantity }))
    showToast.success(`${quantity} × ${product.name} added to your cart`)
  }

  const buyNow = () => {
    dispatch(addToCart({ product, quantity }))
    if (!user) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } })
      return
    }
    if (user.role === 'guest') {
      showToast.warning('Guest accounts can browse only. Sign in with a customer account to checkout.')
      return
    }
    navigate('/checkout')
  }

  if (loading) {
    return (
      <div className="page">
        <div className="container py-5">
          <div className="row g-5">
            <div className="col-lg-6">
              <div className="skeleton skeleton-detail-media" />
            </div>
            <div className="col-lg-6">
              <div className="skeleton skeleton-line skeleton-line--sm" />
              <div className="skeleton skeleton-line skeleton-line--xl" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line skeleton-line--lg" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="page">
        <div className="container py-5">
          <Message variant="danger" title="Product not available">
            {detail.error || 'We could not find that product.'}
          </Message>
          <div className="mt-4">
            <EmptyState
              title="That product may have been removed"
              text="Head back to the shop and keep exploring."
              actionLabel="Back to shop"
              actionTo="/products"
            />
          </div>
        </div>
      </div>
    )
  }

  const outOfStock = product.stock <= 0
  const lowStock = product.stock > 0 && product.stock <= 10

  return (
    <div className="page product-detail-page">
      <div className="container py-4 py-lg-5">
        <nav className="breadcrumb-row" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <FiChevronRight aria-hidden="true" />
          <Link to="/products">Shop</Link>
          <FiChevronRight aria-hidden="true" />
          <Link to={`/products?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
          <FiChevronRight aria-hidden="true" />
          <span>{product.name}</span>
        </nav>

        <div className="row g-4 g-lg-5 align-items-start">
          <div className="col-lg-6">
            <div className="detail-media-card">
              <ProductImage
                src={product.image}
                alt={product.name}
                category={product.category}
                className="product-media--detail"
              />
              <span className="detail-media-category">{product.category}</span>
            </div>
            <div className="detail-media-points">
              <span>
                <FiTruck aria-hidden="true" /> Free shipping over $50
              </span>
              <span>
                <FiShield aria-hidden="true" /> Secure JWT checkout
              </span>
              <span>
                <FiRefreshCw aria-hidden="true" /> Easy order tracking
              </span>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="detail-info">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                <span className="category-chip">{product.category}</span>
                {product.tags?.slice(0, 4).map((tag) => (
                  <span className="tag-chip" key={tag}>
                    #{tag}
                  </span>
                ))}
              </div>

              <h1>{product.name}</h1>
              <div className="detail-rating-row">
                <Rating value={product.rating} count={product.numReviews} />
                <span className={`stock-pill ${outOfStock ? 'stock-pill--out' : lowStock ? 'stock-pill--low' : ''}`}>
                  <span className="stock-dot" />
                  {outOfStock ? 'Out of stock' : lowStock ? `Only ${product.stock} left` : 'In stock'}
                </span>
              </div>

              <p className="detail-price">{formatCurrency(product.price)}</p>
              <p className="detail-tax-note">Taxes calculated at checkout. Prices are validated by the server.</p>

              <p className="detail-description">{product.description}</p>

              <div className="detail-buy-box">
                <div className="d-flex flex-wrap align-items-center gap-3">
                  <div>
                    <span className="detail-label">Quantity</span>
                    <QuantitySelector
                      value={quantity}
                      max={Math.max(1, product.stock)}
                      disabled={outOfStock}
                      onChange={setQuantity}
                    />
                  </div>
                  <div className="detail-stock-note">
                    <span className="detail-label">Availability</span>
                    <strong>
                      {outOfStock ? 'Unavailable' : `${product.stock} unit${product.stock === 1 ? '' : 's'} ready to ship`}
                    </strong>
                  </div>
                </div>

                <div className="detail-actions">
                  <button type="button" className="btn btn-brand btn-lg" onClick={addToCartNow} disabled={outOfStock}>
                    <FiShoppingBag aria-hidden="true" /> Add to cart
                  </button>
                  <button type="button" className="btn btn-outline-brand btn-lg" onClick={buyNow} disabled={outOfStock}>
                    Buy now <FiChevronRight aria-hidden="true" />
                  </button>
                </div>

                {user?.role === 'admin' && (
                  <Link to={`/admin/products?edit=${product._id}`} className="detail-admin-link">
                    <FiEdit3 aria-hidden="true" /> Edit this product in the admin dashboard
                  </Link>
                )}
              </div>

              <div className="detail-accordion">
                <details open>
                  <summary>Description</summary>
                  <p>{product.description}</p>
                </details>
                <details>
                  <summary>Shipping & returns</summary>
                  <p>
                    Orders are processed within 1–2 business days. Shipping is free over $50, otherwise a flat $5.99
                    fee applies. You can cancel Pending or Processing orders from your account.
                  </p>
                </details>
                <details>
                  <summary>Why this product?</summary>
                  <p>
                    This item is scored by the recommendation engine using category affinity, co-purchase history,
                    store popularity and customer ratings.
                  </p>
                </details>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="section-pad pt-0">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                <FiZap aria-hidden="true" /> {recommendations.engine === 'rapidminer' ? 'RapidMiner scoring' : 'RapidMiner-style engine'}
              </span>
              <h2>You may also like</h2>
            </div>
          </div>
          {recommendations.status === 'loading' && <Spinner label="Finding similar products…" />}
          {recommendations.status === 'succeeded' && recommendations.items.length > 0 && (
            <div className="row g-4">
              {recommendations.items.map((item) => (
                <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={item._id}>
                  <ProductCard product={item} reason={item.reason} />
                </div>
              ))}
            </div>
          )}
          {recommendations.status === 'succeeded' && recommendations.items.length === 0 && (
            <p className="inline-note">No similar products found yet — check back after more orders arrive.</p>
          )}
        </div>
      </section>

      <div className="container pb-5">
        <Link to="/products" className="text-link">
          <FiArrowLeft aria-hidden="true" /> Back to all products
        </Link>
      </div>
    </div>
  )
}
