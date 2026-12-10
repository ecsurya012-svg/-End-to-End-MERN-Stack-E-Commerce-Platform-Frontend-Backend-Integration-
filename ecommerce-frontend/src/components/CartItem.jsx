import { Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { FiAlertTriangle, FiTrash2 } from 'react-icons/fi'
import ProductImage from '@/components/ProductImage'
import QuantitySelector from '@/components/QuantitySelector'
import { removeFromCart, updateQuantity } from '@/redux/slices/cartSlice'
import { formatCurrency } from '@/utils/format'
import { showToast } from '@/utils/toast'

export default function CartItem({ item }) {
  const dispatch = useDispatch()
  const unavailable = item.unavailable || item.stock <= 0
  const overStock = !unavailable && item.quantity > item.stock

  const handleRemove = () => {
    dispatch(removeFromCart(item._id))
    showToast.info(`${item.name} removed from your cart`)
  }

  return (
    <div className={`cart-item ${unavailable ? 'cart-item--unavailable' : ''}`.trim()}>
      <Link to={`/products/${item._id}`} className="cart-item-media">
        <ProductImage src={item.image} alt={item.name} category={item.category} className="product-media--cart" />
      </Link>

      <div className="cart-item-info">
        <div>
          <span className="category-chip">{item.category}</span>
          <h3>
            <Link to={`/products/${item._id}`}>{item.name}</Link>
          </h3>
          <p className="cart-unit-price">{formatCurrency(item.price)} each</p>
        </div>

        {unavailable && (
          <p className="cart-warning">
            <FiAlertTriangle aria-hidden="true" /> This product is no longer available. Please remove it.
          </p>
        )}
        {overStock && (
          <p className="cart-warning">
            <FiAlertTriangle aria-hidden="true" /> Only {item.stock} left in stock — reduce the quantity.
          </p>
        )}
      </div>

      <div className="cart-item-actions">
        {!unavailable && (
          <QuantitySelector
            value={item.quantity}
            max={item.stock}
            small
            onChange={(quantity) => dispatch(updateQuantity({ id: item._id, quantity }))}
          />
        )}
        <span className="cart-line-total">{formatCurrency(item.price * item.quantity)}</span>
        <button type="button" className="btn btn-ghost-danger btn-sm" onClick={handleRemove}>
          <FiTrash2 aria-hidden="true" /> <span className="d-none d-sm-inline">Remove</span>
        </button>
      </div>
    </div>
  )
}
