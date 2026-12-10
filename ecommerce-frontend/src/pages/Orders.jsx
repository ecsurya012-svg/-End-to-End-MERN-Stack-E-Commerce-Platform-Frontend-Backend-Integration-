import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FiChevronRight, FiPackage, FiRotateCcw, FiXCircle } from 'react-icons/fi'
import EmptyState from '@/components/EmptyState'
import Message from '@/components/Message'
import Pagination from '@/components/Pagination'
import StatusBadge from '@/components/StatusBadge'
import ProductImage from '@/components/ProductImage'
import { TableSkeleton } from '@/components/Loader'
import { cancelOrder, fetchMyOrders } from '@/redux/thunks/orderThunks'
import { ORDER_STATUSES } from '@/utils/constants'
import { formatCurrency, formatDate, shortId } from '@/utils/format'
import { showToast } from '@/utils/toast'

export default function Orders() {
  const dispatch = useDispatch()
  const { myOrders, myTotal, myPage, myPages, myStatus, myError, actionStatus } = useSelector((state) => state.orders)
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('')

  useEffect(() => {
    dispatch(fetchMyOrders({ page, status }))
  }, [dispatch, page, status])

  const handleCancel = async (order) => {
    if (!window.confirm(`Cancel order #${shortId(order._id)}? Stock will be returned to the store.`)) return
    try {
      await dispatch(cancelOrder(order._id)).unwrap()
      showToast.success('Order cancelled and stock restored.')
    } catch (error) {
      showToast.error(typeof error === 'string' ? error : 'Unable to cancel this order.')
    }
  }

  return (
    <div className="page orders-page">
      <div className="container py-4 py-lg-5">
        <div className="page-heading page-heading--row">
          <div>
            <span className="eyebrow">Your account</span>
            <h1>My orders</h1>
            <p>Track every order from Pending to Delivered — fetched live from the protected orders API.</p>
          </div>
          <Link to="/products" className="btn btn-outline-brand">
            Continue shopping
          </Link>
        </div>

        <div className="status-tabs" role="tablist" aria-label="Filter orders by status">
          <button
            type="button"
            className={!status ? 'is-active' : ''}
            onClick={() => {
              setStatus('')
              setPage(1)
            }}
          >
            All orders
          </button>
          {ORDER_STATUSES.map((option) => (
            <button
              type="button"
              key={option}
              className={status === option ? 'is-active' : ''}
              onClick={() => {
                setStatus(option)
                setPage(1)
              }}
            >
              {option}
            </button>
          ))}
        </div>

        {myError && (
          <Message variant="danger" title="Could not load your orders">
            {myError}
          </Message>
        )}

        {myStatus === 'loading' && <TableSkeleton rows={5} />}

        {myStatus !== 'loading' && myOrders.length === 0 && (
          <EmptyState
            icon={FiPackage}
            title={status ? `No ${status.toLowerCase()} orders` : 'No orders yet'}
            text={
              status
                ? 'Try another status filter or view all of your orders.'
                : 'Once you place your first order it will appear here with live tracking.'
            }
            actionLabel={status ? 'View all orders' : 'Start shopping'}
            actionTo={status ? undefined : '/products'}
            onAction={status ? () => setStatus('') : undefined}
          />
        )}

        <div className="orders-list">
          {myOrders.map((order) => {
            const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
            const canCancel =
              order.status !== 'Cancelled' &&
              order.status !== 'Delivered' &&
              (order.status === 'Pending' || order.status === 'Processing')
            return (
              <article className="order-card" key={order._id}>
                <header className="order-card-head">
                  <div>
                    <span className="order-id">Order #{shortId(order._id)}</span>
                    <span className="order-date">Placed {formatDate(order.createdAt, true)}</span>
                  </div>
                  <StatusBadge status={order.status} />
                </header>

                <div className="order-card-body">
                  <div className="order-thumbs">
                    {order.items.slice(0, 3).map((item, index) =>
                      item.product ? (
                        <div className="order-thumb" key={`${item.product._id || index}`}>
                          <ProductImage
                            src={item.product.image}
                            alt={item.product.name}
                            category={item.product.category}
                            className="product-media--thumb"
                          />
                        </div>
                      ) : null,
                    )}
                    {order.items.length > 3 && <span className="order-thumb-more">+{order.items.length - 3}</span>}
                  </div>
                  <div className="order-summary-line">
                    <span>
                      {itemCount} item{itemCount === 1 ? '' : 's'} · {formatCurrency(order.totalPrice)}
                    </span>
                    <span className="order-payment">Payment: {order.paymentMethod}</span>
                  </div>
                </div>

                <footer className="order-card-foot">
                  <Link to={`/orders/${order._id}`} className="btn btn-outline-brand btn-sm">
                    View details <FiChevronRight aria-hidden="true" />
                  </Link>
                  {canCancel && (
                    <button
                      type="button"
                      className="btn btn-ghost-danger btn-sm"
                      onClick={() => handleCancel(order)}
                      disabled={actionStatus === 'loading'}
                    >
                      {order.status === 'Shipped' ? (
                        <FiRotateCcw aria-hidden="true" />
                      ) : (
                        <FiXCircle aria-hidden="true" />
                      )}
                      Cancel order
                    </button>
                  )}
                </footer>
              </article>
            )
          })}
        </div>

        {myOrders.length > 0 && <p className="orders-count">{myTotal} order(s) in total</p>}
        <Pagination page={myPage} pages={myPages} onChange={setPage} disabled={myStatus === 'loading'} />
      </div>
    </div>
  )
}
