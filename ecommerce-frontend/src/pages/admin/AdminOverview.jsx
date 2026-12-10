import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  FiAlertTriangle,
  FiArrowRight,
  FiBarChart2,
  FiBox,
  FiClipboard,
  FiDollarSign,
  FiMail,
  FiUsers,
  FiZap,
} from 'react-icons/fi'
import Message from '@/components/Message'
import StatusBadge from '@/components/StatusBadge'
import ProductImage from '@/components/ProductImage'
import { Spinner } from '@/components/Loader'
import api, { getErrorMessage } from '@/api/axiosInstance'
import { formatCurrency, formatDate, shortId } from '@/utils/format'

export default function AdminOverview() {
  const { user } = useSelector((state) => state.auth)
  const [insights, setInsights] = useState(null)
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      const [insightsResult, productsResult, ordersResult] = await Promise.allSettled([
        api.get('/analytics/insights'),
        api.get('/products', { params: { limit: 100, sort: 'name' } }),
        api.get('/orders', { params: { limit: 5 } }),
      ])
      if (!active) return
      if (insightsResult.status === 'fulfilled') setInsights(insightsResult.value.data.data)
      if (productsResult.status === 'fulfilled') setProducts(productsResult.value.data.data || [])
      if (ordersResult.status === 'fulfilled') setOrders(ordersResult.value.data.data || [])
      if ([insightsResult, productsResult, ordersResult].every((result) => result.status === 'rejected')) {
        setError(getErrorMessage(insightsResult.reason))
      }
      setLoading(false)
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const lowStock = products.filter((product) => product.stock <= 20).sort((a, b) => a.stock - b.stock).slice(0, 5)

  const stats = [
    {
      label: 'Total revenue',
      value: insights ? formatCurrency(insights.totalRevenue) : '—',
      icon: FiDollarSign,
      tone: 'emerald',
    },
    { label: 'Orders', value: insights?.totalOrders ?? '—', icon: FiClipboard, tone: 'blue' },
    { label: 'Customers', value: insights?.totalUsers ?? '—', icon: FiUsers, tone: 'violet' },
    { label: 'Products', value: insights?.totalProducts ?? '—', icon: FiBox, tone: 'amber' },
  ]

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">Admin dashboard</span>
          <h1>Welcome back, {user?.name?.split(' ')[0]}</h1>
          <p>Live store metrics, recent orders and inventory alerts from the MongoDB API.</p>
        </div>
        <Link to="/admin/products" className="btn btn-brand">
          <FiBox aria-hidden="true" /> Manage products
        </Link>
      </div>

      {error && <Message variant="danger" title="Some admin data could not load">{error}</Message>}
      {loading && <Spinner label="Loading dashboard…" />}

      <div className="admin-stats">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <div className={`admin-stat admin-stat--${tone}`} key={label}>
            <span className="admin-stat-icon">
              <Icon aria-hidden="true" />
            </span>
            <div>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          </div>
        ))}
      </div>

      {insights?.outOfStockProducts > 0 && (
        <Message variant="warning" title="Inventory alert">
          {insights.outOfStockProducts} product(s) are out of stock and hidden from recommendations.
        </Message>
      )}

      <div className="row g-4">
        <div className="col-xl-8">
          <div className="admin-card">
            <div className="admin-card-head">
              <div>
                <h2>Recent orders</h2>
                <p>Latest activity across the store.</p>
              </div>
              <Link to="/admin/orders" className="text-link">
                All orders <FiArrowRight aria-hidden="true" />
              </Link>
            </div>

            {orders.length === 0 ? (
              <p className="admin-empty">No orders yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Customer</th>
                      <th>Date</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order._id}>
                        <td>
                          <Link to={`/orders/${order._id}`}>#{shortId(order._id)}</Link>
                        </td>
                        <td>{order.user?.name || '—'}</td>
                        <td>{formatDate(order.createdAt)}</td>
                        <td>{formatCurrency(order.totalPrice)}</td>
                        <td>
                          <StatusBadge status={order.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="col-xl-4">
          <div className="admin-card h-100">
            <div className="admin-card-head">
              <div>
                <h2>Low stock</h2>
                <p>20 units or fewer.</p>
              </div>
              <FiAlertTriangle className="admin-card-warn" aria-hidden="true" />
            </div>

            {lowStock.length === 0 ? (
              <p className="admin-empty">Everything is well stocked.</p>
            ) : (
              <ul className="low-stock-list">
                {lowStock.map((product) => (
                  <li key={product._id}>
                    <div className="low-stock-media">
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        category={product.category}
                        className="product-media--thumb"
                      />
                    </div>
                    <div>
                      <strong>{product.name}</strong>
                      <span>{formatCurrency(product.price)}</span>
                    </div>
                    <span className={`stock-count ${product.stock === 0 ? 'is-out' : ''}`}>{product.stock} left</span>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/admin/products" className="btn btn-outline-brand btn-sm w-100 mt-3">
              Restock products
            </Link>
          </div>
        </div>
      </div>

      <div className="admin-quick-grid">
        <Link to="/admin/orders" className="admin-quick-card">
          <span className="admin-stat-icon">
            <FiClipboard aria-hidden="true" />
          </span>
          <div>
            <strong>Manage orders</strong>
            <span>Advance statuses, restock on cancellation, delete test orders.</span>
          </div>
          <FiArrowRight aria-hidden="true" />
        </Link>
        <Link to="/admin/messages" className="admin-quick-card">
          <span className="admin-stat-icon">
            <FiMail aria-hidden="true" />
          </span>
          <div>
            <strong>Contact inbox</strong>
            <span>Read, archive and delete messages submitted from the Contact page.</span>
          </div>
          <FiArrowRight aria-hidden="true" />
        </Link>
        <Link to="/admin/analytics" className="admin-quick-card">
          <span className="admin-stat-icon">
            <FiBarChart2 aria-hidden="true" />
          </span>
          <div>
            <strong>Analytics & RapidMiner</strong>
            <span>Revenue, category sales and the recommendation dataset export.</span>
          </div>
          <FiArrowRight aria-hidden="true" />
        </Link>
        <Link to="/products" className="admin-quick-card">
          <span className="admin-stat-icon">
            <FiZap aria-hidden="true" />
          </span>
          <div>
            <strong>Preview storefront</strong>
            <span>See the customer experience with live product and cart state.</span>
          </div>
          <FiArrowRight aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
