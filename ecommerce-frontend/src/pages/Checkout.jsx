import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  FiArrowLeft,
  FiCheck,
  FiCreditCard,
  FiLock,
  FiMapPin,
  FiShoppingBag,
  FiSmartphone,
  FiTruck,
} from 'react-icons/fi'
import EmptyState from '@/components/EmptyState'
import Message from '@/components/Message'
import { clearCart, selectCartItems } from '@/redux/slices/cartSlice'
import { clearOrderError } from '@/redux/slices/orderSlice'
import { createOrder } from '@/redux/thunks/orderThunks'
import { calculateTotals, formatCurrency } from '@/utils/format'
import { validateCheckout } from '@/utils/validators'
import { showToast } from '@/utils/toast'

const PAYMENT_METHODS = [
  { value: 'COD', label: 'Cash on delivery', hint: 'Pay when your order arrives', icon: FiTruck },
  { value: 'Card', label: 'Credit / debit card', hint: 'Simulated secure card payment', icon: FiCreditCard },
  { value: 'UPI', label: 'UPI', hint: 'Simulated instant bank transfer', icon: FiSmartphone },
]

export default function Checkout() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)
  const items = useSelector(selectCartItems)
  const { actionStatus, actionError } = useSelector((state) => state.orders)
  const totals = calculateTotals(items)

  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
    country: user?.address?.country || 'India',
    paymentMethod: 'COD',
    notes: '',
  })
  const [errors, setErrors] = useState({})

  useEffect(() => () => dispatch(clearOrderError()), [dispatch])

  useEffect(() => {
    setForm((current) => ({
      ...current,
      fullName: current.fullName || user?.name || '',
      phone: current.phone || user?.phone || '',
      street: current.street || user?.address?.street || '',
      city: current.city || user?.address?.city || '',
      state: current.state || user?.address?.state || '',
      postalCode: current.postalCode || user?.address?.postalCode || '',
      country: current.country || user?.address?.country || 'India',
    }))
  }, [user])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validateCheckout(form)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      const firstField = Object.keys(nextErrors)[0]
      document.getElementById(firstField)?.focus()
      return
    }

    try {
      const order = await dispatch(
        createOrder({
          items: items.map((item) => ({ product: item._id, quantity: item.quantity })),
          shippingAddress: {
            street: form.street,
            city: form.city,
            state: form.state,
            postalCode: form.postalCode,
            country: form.country,
          },
          paymentMethod: form.paymentMethod,
          notes: form.notes,
        }),
      ).unwrap()
      dispatch(clearCart())
      showToast.success(`Order placed! Your order number is ${order._id.slice(-6).toUpperCase()}.`)
      navigate(`/orders/${order._id}`, { replace: true })
    } catch {
      // actionError from the slice is rendered below
    }
  }

  if (!user) return null

  if (user.role === 'guest') {
    return (
      <div className="page">
        <div className="container py-5">
          <Message variant="warning" title="Guest accounts cannot place orders">
            Your account has the <strong>guest</strong> role, which is browse-only. Sign in with the customer demo
            account (<code>user@ecommerce.com / User123!</code>) or create a new account to check out.
          </Message>
          <div className="d-flex gap-2 mt-4">
            <Link to="/login" className="btn btn-brand">
              Sign in
            </Link>
            <Link to="/register" className="btn btn-outline-brand">
              Create account
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="page">
        <div className="container py-5">
          <EmptyState
            icon={FiShoppingBag}
            title="There is nothing to check out"
            text="Add a product to your cart first, then come back to complete the order."
            actionLabel="Browse products"
            actionTo="/products"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="page checkout-page">
      <div className="container py-4 py-lg-5">
        <div className="checkout-topline">
          <Link to="/cart" className="text-link">
            <FiArrowLeft aria-hidden="true" /> Back to cart
          </Link>
          <div className="checkout-steps" aria-label="Checkout progress">
            <span className="is-done">
              <FiCheck aria-hidden="true" /> Cart
            </span>
            <span className="is-active">2. Checkout</span>
            <span>3. Confirmation</span>
          </div>
        </div>

        <div className="page-heading">
          <span className="eyebrow">Almost there</span>
          <h1>Checkout</h1>
          <p>Prices and stock are validated again by the server when you place the order.</p>
        </div>

        {actionError && (
          <Message variant="danger" title="We could not place your order" onClose={() => dispatch(clearOrderError())}>
            {actionError}
          </Message>
        )}

        <div className="row g-4 mt-1">
          <div className="col-lg-7">
            <form id="checkout-form" onSubmit={handleSubmit} noValidate>
              <section className="form-card">
                <div className="form-card-head">
                  <span className="form-card-icon">
                    <FiMapPin aria-hidden="true" />
                  </span>
                  <div>
                    <h2>Shipping details</h2>
                    <p>Where should we send your order?</p>
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="fullName">
                      Full name
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                      value={form.fullName}
                      onChange={handleChange}
                      autoComplete="name"
                    />
                    {errors.fullName && <p className="field-error">{errors.fullName}</p>}
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="phone">
                      Phone <span className="optional">(optional)</span>
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      className="form-control"
                      value={form.phone}
                      onChange={handleChange}
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label" htmlFor="street">
                      Street address
                    </label>
                    <input
                      id="street"
                      name="street"
                      type="text"
                      className={`form-control ${errors.street ? 'is-invalid' : ''}`}
                      value={form.street}
                      onChange={handleChange}
                      autoComplete="street-address"
                    />
                    {errors.street && <p className="field-error">{errors.street}</p>}
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="city">
                      City
                    </label>
                    <input
                      id="city"
                      name="city"
                      type="text"
                      className={`form-control ${errors.city ? 'is-invalid' : ''}`}
                      value={form.city}
                      onChange={handleChange}
                      autoComplete="address-level2"
                    />
                    {errors.city && <p className="field-error">{errors.city}</p>}
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="state">
                      State / province
                    </label>
                    <input
                      id="state"
                      name="state"
                      type="text"
                      className={`form-control ${errors.state ? 'is-invalid' : ''}`}
                      value={form.state}
                      onChange={handleChange}
                      autoComplete="address-level1"
                    />
                    {errors.state && <p className="field-error">{errors.state}</p>}
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="postalCode">
                      Postal code
                    </label>
                    <input
                      id="postalCode"
                      name="postalCode"
                      type="text"
                      className={`form-control ${errors.postalCode ? 'is-invalid' : ''}`}
                      value={form.postalCode}
                      onChange={handleChange}
                      autoComplete="postal-code"
                    />
                    {errors.postalCode && <p className="field-error">{errors.postalCode}</p>}
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="country">
                      Country
                    </label>
                    <input
                      id="country"
                      name="country"
                      type="text"
                      className={`form-control ${errors.country ? 'is-invalid' : ''}`}
                      value={form.country}
                      onChange={handleChange}
                      autoComplete="country-name"
                    />
                    {errors.country && <p className="field-error">{errors.country}</p>}
                  </div>
                </div>
              </section>

              <section className="form-card">
                <div className="form-card-head">
                  <span className="form-card-icon">
                    <FiCreditCard aria-hidden="true" />
                  </span>
                  <div>
                    <h2>Payment method</h2>
                    <p>This is a coursework demo — no real payment is processed.</p>
                  </div>
                </div>

                <div className="payment-options">
                  {PAYMENT_METHODS.map(({ value, label, hint, icon: Icon }) => (
                    <label key={value} className={`payment-option ${form.paymentMethod === value ? 'is-active' : ''}`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={value}
                        checked={form.paymentMethod === value}
                        onChange={handleChange}
                      />
                      <Icon aria-hidden="true" />
                      <span>
                        <strong>{label}</strong>
                        <small>{hint}</small>
                      </span>
                      <span className="payment-check">
                        <FiCheck aria-hidden="true" />
                      </span>
                    </label>
                  ))}
                </div>

                <div className="mt-3">
                  <label className="form-label" htmlFor="notes">
                    Order notes <span className="optional">(optional)</span>
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    className="form-control"
                    rows="2"
                    maxLength="500"
                    value={form.notes}
                    onChange={handleChange}
                    placeholder="Delivery instructions, gift note, etc."
                  />
                </div>
              </section>
            </form>
          </div>

          <div className="col-lg-5">
            <div className="summary-card sticky-summary">
              <h2>Your order</h2>
              <ul className="checkout-items">
                {items.map((item) => (
                  <li key={item._id}>
                    <span className="checkout-item-qty">{item.quantity}×</span>
                    <span className="checkout-item-name">{item.name}</span>
                    <span className="checkout-item-price">{formatCurrency(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>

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

              <button type="submit" form="checkout-form" className="btn btn-brand btn-lg w-100" disabled={actionStatus === 'loading'}>
                {actionStatus === 'loading' ? (
                  <>
                    <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Placing order…
                  </>
                ) : (
                  <>
                    <FiLock aria-hidden="true" /> Place order · {formatCurrency(totals.total)}
                  </>
                )}
              </button>
              <p className="summary-note">
                <FiLock aria-hidden="true" /> Protected by JWT authentication. Server recalculates every price and
                total before saving.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
