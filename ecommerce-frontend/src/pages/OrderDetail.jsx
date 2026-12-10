import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  FiArrowLeft,
  FiCheck,
  FiCreditCard,
  FiMapPin,
  FiPackage,
  FiTruck,
  FiXCircle,
} from 'react-icons/fi'
import Message from '@/components/Message'
import EmptyState from '@/components/EmptyState'
import StatusBadge from '@/components/StatusBadge'
import ProductImage from '@/components/ProductImage'
import { TableSkeleton } from '@/components/Loader'
import { clearCurrentOrder } from '@/redux/slices/orderSlice'
import { cancelOrder, fetchOrderById } from '@/redux/thunks/orderThunks'
import { formatCurrency, formatDate, shortId } from '@/utils/format'
import { showToast } from '@/utils/toast'

const STEPS = ['Pending', 'Processing', 'Shipped', 'Delivered']

export default function OrderDetail() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const { current: order, currentStatus, currentError, actionStatus } = useSelector((state) => state.orders)

  useEffect(() => {
    dispatch(fetchOrderById(id))
    return () => dispatch(clearCurrentOrder())
  }, [dispatch, id])

  const handleCancel = async () => {
    if (!window.confirm('Cancel this order? Stock will be returned to the store.')) return
    try {
      await dispatch(cancelOrder(order._id)).unwrap()
      showToast.success('Order cancelled and stock restored.')
    } catch (error) {
      showToast.error(typeof error === 'string' ? error : 'Unable to cancel this order.')
    }
  }

  if (currentStatus === 'loading') {
    return (
      <div className="page">
        <div className="container py-5">
          <TableSkeleton rows={8} />
        </div>
      </div>
    )
  }

  if (currentStatus === 'failed' || !order) {
    return (
      <div className="page">
        <div className="container py-5">
          <Message variant="danger" title="Could not load this order">
            {currentError || 'The order may not exist or you may not have access to it.'}
          </Message>
          <div className="mt-4">
            <EmptyState
              title="Order not available"
              text="Check the order number or head back to your order history."
              actionLabel="My orders"
              actionTo="/orders"
            />
          </div>
        </div>
      </div>
    )
  }

  const itemsTotal = order.itemsPrice || order.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shipping = order.shippingPrice || 0
  const statusIndex = STEPS.indexOf(order.status)
  const canCancel = order.status === 'Pending' || order.status === 'Processing'

  return (
    <div className="page order-detail-page">
      <div className="container py-4 py-lg-5">
        <div className="checkout-topline">
          <Link to="/orders" className="text-link">
            <FiArrowLeft aria-hidden="true" /> Back to orders
          </Link>
          <StatusBadge status={order.status} />
        </div>

        <div className="page-heading page-heading--row">
          <div>
            <span className="eyebrow">Order details</span>
            <h1>Order #{shortId(order._id)}</h1>
            <p>
              Placed {formatDate(order.createdAt, true)} by {order.user?.name || 'you'}
            </p>
          </div>
          {canCancel && (
            <button type="button" className="btn btn-ghost-danger" onClick={handleCancel} disabled={actionStatus === 'loading'}>
              <FiXCircle aria-hidden="true" /> Cancel order
            </button>
          )}
        </div>

        {order.status === 'Cancelled' ? (
          <Message variant="danger" title="This order was cancelled">
            Stock was returned to the store. If this was unexpected, contact support and quote order #
            {shortId(order._id)}.
          </Message>
        ) : (
          <div className="order-timeline">
            {STEPS.map((step, index) => {
              const isDone = index <= statusIndex
              return (
                <div className={`timeline-step ${isDone ? 'is-done' : ''}`} key={step}>
                  <span className="timeline-dot">{isDone ? <FiCheck aria-hidden="true" /> : index + 1}</span>
                  <div>
                    <strong>{step}</strong>
                    <span>
                      {index === 0
                        ? 'Order received'
                        : index === 1
                          ? 'Being prepared'
                          : index === 2
                            ? 'On the way'
                            : 'Delivered to your door'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <div className="row g-4 mt-2">
          <div className="col-lg-8">
            <div className="detail-card">
              <div className="detail-card-head">
                <h2>
                  <FiPackage aria-hidden="true" /> Items in this order
                </h2>
                <span>{order.items.length} line item(s)</span>
              </div>
              <div className="order-items-list">
                {order.items.map((item, index) => (
                  <div className="order-item-row" key={item.product?._id || index}>
                    <div className="order-item-media">
                      <ProductImage
                        src={item.product?.image}
                        alt={item.product?.name || 'Product'}
                        category={item.product?.category}
                        className="product-media--thumb"
                      />
                    </div>
                    <div className="order-item-info">
                      <strong>{item.product?.name || 'Product removed'}</strong>
                      <span>
                        {item.product?.category || 'Unknown category'} · {formatCurrency(item.price)} each
                      </span>
                    </div>
                    <div className="order-item-qty">Qty {item.quantity}</div>
                    <div className="order-item-total">{formatCurrency(item.price * item.quantity)}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="row g-4 mt-1">
              <div className="col-md-6">
                <div className="detail-card h-100">
                  <div className="detail-card-head">
                    <h2>
                      <FiMapPin aria-hidden="true" /> Shipping address
                    </h2>
                  </div>
                  <address className="order-address">
                    <strong>{order.user?.name || 'Customer'}</strong>
                    <span>{order.shippingAddress?.street}</span>
                    <span>
                      {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.postalCode}
                    </span>
                    <span>{order.shippingAddress?.country}</span>
                  </address>
                </div>
              </div>
              <div className="col-md-6">
                <div className="detail-card h-100">
                  <div className="detail-card-head">
                    <h2>
                      <FiCreditCard aria-hidden="true" /> Payment & delivery
                    </h2>
                  </div>
                  <dl className="order-meta">
                    <div>
                      <dt>Payment</dt>
                      <dd>{order.paymentMethod}</dd>
                    </div>
                    <div>
                      <dt>Shipping</dt>
                      <dd>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</dd>
                    </div>
                    <div>
                      <dt>Notes</dt>
                      <dd>{order.notes || '—'}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="summary-card">
              <h2>Payment summary</h2>
              <dl className="summary-lines">
                <div>
                  <dt>Items</dt>
                  <dd>{formatCurrency(itemsTotal)}</dd>
                </div>
                <div>
                  <dt>Shipping</dt>
                  <dd>{shipping === 0 ? <span className="text-success">Free</span> : formatCurrency(shipping)}</dd>
                </div>
                <div className="summary-total">
                  <dt>Order total</dt>
                  <dd>{formatCurrency(order.totalPrice)}</dd>
                </div>
              </dl>
              <div className="order-helper">
                <FiTruck aria-hidden="true" />
                <p>Need help with this order? Head to the contact page and quote #{shortId(order._id)}.</p>
              </div>
              <Link to="/contact" className="btn btn-outline-brand w-100">
                Contact support
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
