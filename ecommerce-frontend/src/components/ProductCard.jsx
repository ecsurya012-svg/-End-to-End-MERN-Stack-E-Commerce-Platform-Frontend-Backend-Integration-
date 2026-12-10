import { Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { FiPlus, FiTruck, FiZap } from 'react-icons/fi'
import ProductImage from '@/components/ProductImage'
import Rating from '@/components/Rating'
import { addToCart } from '@/redux/slices/cartSlice'
import { formatCurrency } from '@/utils/format'
import { showToast } from '@/utils/toast'

export default function ProductCard({ product, reason, badge }) {
  const dispatch = useDispatch()
  const outOfStock = product.stock <= 0

  const handleAdd = () => {
    dispatch(addToCart({ product, quantity: 1 }))
    showToast.success(`${product.name} added to your cart`)
  }

  return (
    <article className="product-card h-100">
      <Link to={`/products/${product._id}`} className="product-card-link" aria-label={`View ${product.name}`}>
        <ProductImage src={product.image} alt={product.name} category={product.category} />
        <div className="product-badges">
          {outOfStock ? (
            <span className="badge badge-soft-danger">Out of stock</span>
          ) : product.rating >= 4.8 ? (
            <span className="badge badge-soft-accent">Top rated</span>
          ) : product.stock <= 20 ? (
            <span className="badge badge-soft-warning">Low stock</span>
          ) : null}
        </div>
      </Link>

      <div className="product-card-body">
        <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
          <span className="category-chip">{product.category}</span>
          <Rating value={product.rating} compact />
        </div>

        <h3 className="product-card-title">
          <Link to={`/products/${product._id}`}>{product.name}</Link>
        </h3>

        {reason && (
          <p className="product-reason">
            <FiZap aria-hidden="true" /> {reason}
          </p>
        )}
        {badge && <p className="product-reason">{badge}</p>}

        <div className="product-card-footer">
          <div>
            <span className="product-price">{formatCurrency(product.price)}</span>
            {product.price >= 50 && (
              <span className="product-ship-note">
                <FiTruck aria-hidden="true" /> Free shipping
              </span>
            )}
          </div>
          <button
            type="button"
            className="btn btn-brand btn-add"
            onClick={handleAdd}
            disabled={outOfStock}
            aria-label={`Add ${product.name} to cart`}
            title={outOfStock ? 'Out of stock' : 'Add to cart'}
          >
            <FiPlus aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  )
}
