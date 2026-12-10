import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FiEye, FiRefreshCw, FiTrash2 } from 'react-icons/fi'
import Message from '@/components/Message'
import Pagination from '@/components/Pagination'
import StatusBadge from '@/components/StatusBadge'
import { TableSkeleton } from '@/components/Loader'
import { clearOrderError } from '@/redux/slices/orderSlice'
import { deleteOrder, fetchAllOrders, updateOrderStatus } from '@/redux/thunks/orderThunks'
import { ORDER_STATUSES } from '@/utils/constants'
import { formatCurrency, formatDate, shortId } from '@/utils/format'
import { showToast } from '@/utils/toast'

export default function AdminOrders() {
  const dispatch = useDispatch()
  const { adminOrders, adminTotal, adminPages, adminStatus, adminError, actionStatus, actionError } = useSelector(
    (state) => state.orders,
  )
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('')

  useEffect(() => {
    dispatch(fetchAllOrders({ page, status, limit: 10 }))
  }, [dispatch, page, status])

  const handleStatusChange = async (order, nextStatus) => {
    if (nextStatus === order.status) return
    try {
      await dispatch(updateOrderStatus({ id: order._id, status: nextStatus })).unwrap()
      showToast.success(`Order #${shortId(order._id)} moved to ${nextStatus}.`)
    } catch (error) {
      showToast.error(typeof error === 'string' ? error : 'Could not update the order status.')
    }
  }

  const handleDelete = async (order) => {
    if (!window.confirm(`Delete order #${shortId(order._id)}? Stock is restored unless it was delivered or cancelled.`)) {
      return
    }
    try {
      await dispatch(deleteOrder(order._id)).unwrap()
      showToast.success('Order deleted.')
      if (adminOrders.length === 1 && page > 1) setPage(page - 1)
      else dispatch(fetchAllOrders({ page, status, limit: 10 }))
    } catch (error) {
      showToast.error(typeof error === 'string' ? error : 'Could not delete the order.')
    }
  }

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">Fulfilment</span>
          <h1>Order management</h1>
          <p>Advance order statuses, review customer details and delete test orders.</p>
        </div>
        <button
          type="button"
          className="btn btn-outline-brand"
          onClick={() => dispatch(fetchAllOrders({ page, status, limit: 10 }))}
          disabled={adminStatus === 'loading'}
        >
          <FiRefreshCw aria-hidden="true" /> Refresh
        </button>
      </div>

      <div className="status-tabs">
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

      {adminError && (
        <Message variant="danger" title="Could not load orders">
          {adminError}
        </Message>
      )}
      {actionError && (
        <Message variant="warning" title="Last action failed" onClose={() => dispatch(clearOrderError())}>
          {actionError}
        </Message>
      )}

      <div className="admin-card">
        <div className="admin-card-head">
          <div>
            <h2>All orders</h2>
            <p>{adminTotal} order(s) recorded.</p>
          </div>
          <span className="admin-note">Cancelling an order restocks its products automatically.</span>
        </div>

        {adminStatus === 'loading' ? (
          <TableSkeleton rows={6} />
        ) : adminOrders.length === 0 ? (
          <p className="admin-empty">No orders match this filter.</p>
        ) : (
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Placed</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {adminOrders.map((order) => {
                  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
                  return (
                    <tr key={order._id}>
                      <td>
                        <Link to={`/orders/${order._id}`} className="order-link">
                          #{shortId(order._id)}
                        </Link>
                      </td>
                      <td>
                        <div className="admin-customer">
                          <strong>{order.user?.name || 'Deleted user'}</strong>
                          <span>{order.user?.email || '—'}</span>
                        </div>
                      </td>
                      <td>{formatDate(order.createdAt)}</td>
                      <td>{itemCount}</td>
                      <td>{formatCurrency(order.totalPrice)}</td>
                      <td>{order.paymentMethod}</td>
                      <td>
                        <select
                          className="status-select"
                          value={order.status}
                          onChange={(event) => handleStatusChange(order, event.target.value)}
                          disabled={actionStatus === 'loading'}
                          aria-label={`Status for order ${shortId(order._id)}`}
                        >
                          {ORDER_STATUSES.map((option) => (
                            <option value={option} key={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                        <StatusBadge status={order.status} />
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <Link
                            to={`/orders/${order._id}`}
                            className="btn btn-icon btn-outline-brand"
                            aria-label={`View order ${shortId(order._id)}`}
                            title="View"
                          >
                            <FiEye aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            className="btn btn-icon btn-ghost-danger"
                            onClick={() => handleDelete(order)}
                            aria-label={`Delete order ${shortId(order._id)}`}
                            title="Delete"
                          >
                            <FiTrash2 aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination page={page} pages={adminPages} onChange={setPage} disabled={adminStatus === 'loading'} />
      </div>
    </div>
  )
}
