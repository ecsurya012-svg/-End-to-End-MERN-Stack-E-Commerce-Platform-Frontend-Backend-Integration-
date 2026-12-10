import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FiArrowRight, FiLock, FiShoppingBag, FiTrash2, FiTruck } from 'react-icons/fi'
import CartItem from '@/components/CartItem'
import EmptyState from '@/components/EmptyState'
import Message from '@/components/Message'
import { selectCartItems, selectCartSubtotal, clearCart } from '@/redux/slices/cartSlice'
import { validateCartStock } from '@/redux/thunks/cartThunks'
import { calculateTotals, formatCurrency } from '@/utils/format'
import { showToast } from '@/utils/toast'

export default function Cart() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const items = useSelector(selectCartItems)
  const subtotal = useSelector(selectCartSubtotal)
  const cartState = useSelector((state) => state.cart)
  const { user } = useSelector((state) => state.auth)
  const totals = calculateTotals(items)

  useEffect(() => {
    if (items.length > 0) dispatch(validateCartStock(items))
    // Run once per visit to refresh stale prices/stock from the API.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch])

  const unavailable = items.some((item) => item.unavailable || item.stock <= 0)
  const overStock = items.some((item) => !item.unavailable && item.quantity > item.stock)

  const handleCheckout = () => {
    if (!user) {
      showToast.info('Please sign in to continue to checkout.')
      navigate('/login', { state: { from: { pathname: '/checkout' } } })
      return
    }
    if (user.role === 'guest') {
      showToast.warning('Guest accounts can browse only. Use the customer demo account to checkout.')
      return
    }
    navigate('/checkout')
  }

  const handleClear = () => {
    if (window.confirm('Remove every item from your cart?')) {
      dispatch(clearCart())
      showToast.info('Your cart is now empty.')
    }
  }

  if (items.length === 0) {
    return (
      <div className="page">
        <div className="container py-5">
          <EmptyState
            icon={FiShoppingBag}
            title="Your cart is empty"
            text="Add a few things you love and they will be waiting for you here."
            actionLabel="Start shopping"
            actionTo="/products"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="page cart-page">
      <div className="container py-4 py-lg-5">
        <div className="page-heading">
          <span className="eyebrow">Your bag</span>
          <h1>Shopping cart</h1>
          <p>
            {items.length} unique item{items.length === 1 ? '' : 's'} · {formatCurrency(subtotal)} before shipping
          </p>
        </div>

        {cartState.error && (
          <Message variant="warning" title="Could not refresh prices">
            {cartState.error} Your items are still saved, but prices may be stale.
          </Message>
        )}
        {unavailable && (
          <Message variant="warning" title="One or more items are unavailable">
            Remove the highlighted item(s) before continuing to checkout.
          </Message>
        )}
        {overStock && (
          <Message variant="warning" title="Quantity exceeds current stock">
            Please reduce the quantity of the highlighted item(s).
          </Message>
        )}

        <div className="row g-4 mt-1">
          <div className="col-lg-8">
            <div className="cart-list">
              {items.map((item) => (
                <CartItem item={item} key={item._id} />
              ))}
            </div>
            <div className="cart-list-actions">
              <Link to="/products" className="text-link">
                Continue shopping
              </Link>
              <button type="button" className="btn btn-ghost-danger btn-sm" onClick={handleClear}>
                <FiTrash2 aria-hidden="true" /> Clear cart
              </button>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="summary-card sticky-summary">
              <h2>Order summary</h2>

              <div className="ship-progress">
                <div className="ship-progress-top">
                  <span>
                    <FiTruck aria-hidden="true" />
                    {totals.freeShippingRemaining > 0
                      ? `${formatCurrency(totals.freeShippingRemaining)} away from free shipping`
                      : 'You unlocked free shipping'}
                  </span>
                  <strong>{Math.min(100, Math.round((subtotal / 50) * 100))}%</strong>
                </div>
                <div className="ship-bar">
                  <span style={{ width: `${Math.min(100, (subtotal / 50) * 100)}%` }} />
                </div>
              </div>

              <dl className="summary-lines">
                <div>
                  <dt>Subtotal</dt>
                  <dd>{formatCurrency(totals.subtotal)}</dd>
                </div>
                <div>
                  <dt>Shipping</dt>
                  <dd>{totals.shipping === 0 ? <span className="text-success">Free</span> : formatCurrency(totals.shipping)}</dd>
                </div>
                <div className="summary-total">
                  <dt>Total</dt>
                  <dd>{formatCurrency(totals.total)}</dd>
                </div>
              </dl>

              <button
                type="button"
                className="btn btn-brand btn-lg w-100"
                onClick={handleCheckout}
                disabled={unavailable || overStock}
              >
                Proceed to checkout <FiArrowRight aria-hidden="true" />
              </button>

              {!user && (
                <p className="summary-note">
                  <FiLock aria-hidden="true" /> You will be asked to sign in before placing the order.
                </p>
              )}
              {user?.role === 'guest' && (
                <p className="summary-note">
                  <FiLock aria-hidden="true" /> Guest accounts can browse only. Sign in as a customer to order.
                </p>
              )}
              <p className="summary-note">
                <FiLock aria-hidden="true" /> Secure JWT checkout · server-validated prices and stock
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
