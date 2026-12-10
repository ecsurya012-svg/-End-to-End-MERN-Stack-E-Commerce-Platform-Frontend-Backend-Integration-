import { useEffect, useState } from 'react'
import {
  FiActivity,
  FiBarChart2,
  FiBox,
  FiClipboard,
  FiDownload,
  FiDollarSign,
  FiRefreshCw,
  FiUsers,
  FiZap,
} from 'react-icons/fi'
import Message from '@/components/Message'
import ProductImage from '@/components/ProductImage'
import StatusBadge from '@/components/StatusBadge'
import { Spinner } from '@/components/Loader'
import api, { getErrorMessage } from '@/api/axiosInstance'
import { formatCurrency } from '@/utils/format'
import { showToast } from '@/utils/toast'

export default function AdminAnalytics() {
  const [insights, setInsights] = useState(null)
  const [recommendations, setRecommendations] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [downloading, setDownloading] = useState(false)

  const load = async () => {
    setLoading(true)
    setError('')
    const [insightsResult, recsResult] = await Promise.allSettled([
      api.get('/analytics/insights'),
      api.get('/analytics/recommendations', { params: { limit: 5 } }),
    ])
    if (insightsResult.status === 'fulfilled') setInsights(insightsResult.value.data.data)
    if (recsResult.status === 'fulfilled') setRecommendations(recsResult.value.data)
    if (insightsResult.status === 'rejected') setError(getErrorMessage(insightsResult.reason))
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const downloadDataset = async () => {
    setDownloading(true)
    try {
      const response = await api.get('/analytics/dataset.csv', { responseType: 'blob' })
      const url = URL.createObjectURL(response.data)
      const link = document.createElement('a')
      link.href = url
      link.download = 'ecommerce-interactions.csv'
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      showToast.success('Interaction dataset downloaded — ready for RapidMiner Studio.')
    } catch (requestError) {
      showToast.error(getErrorMessage(requestError))
    } finally {
      setDownloading(false)
    }
  }

  const categoryEntries = Object.entries(insights?.salesByCategory || {}).sort((a, b) => b[1] - a[1])
  const maxCategory = Math.max(1, ...categoryEntries.map(([, value]) => value))
  const statusEntries = Object.entries(insights?.ordersByStatus || {})
  const maxStatus = Math.max(1, ...statusEntries.map(([, value]) => value))
  const engine = recommendations?.engine || 'local-rapidminer-style'

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">Business intelligence</span>
          <h1>Analytics & RapidMiner</h1>
          <p>Revenue, category performance and the recommendation pipeline, all from live order data.</p>
        </div>
        <button type="button" className="btn btn-outline-brand" onClick={load} disabled={loading}>
          <FiRefreshCw aria-hidden="true" /> Refresh
        </button>
      </div>

      {error && (
        <Message variant="danger" title="Could not load analytics">
          {error}
        </Message>
      )}
      {loading && <Spinner label="Crunching store data…" />}

      {insights && (
        <>
          <div className="admin-stats admin-stats--five">
            <div className="admin-stat admin-stat--emerald">
              <span className="admin-stat-icon"><FiDollarSign aria-hidden="true" /></span>
              <div><span>Revenue</span><strong>{formatCurrency(insights.totalRevenue)}</strong></div>
            </div>
            <div className="admin-stat admin-stat--blue">
              <span className="admin-stat-icon"><FiClipboard aria-hidden="true" /></span>
              <div><span>Orders</span><strong>{insights.totalOrders}</strong></div>
            </div>
            <div className="admin-stat admin-stat--violet">
              <span className="admin-stat-icon"><FiUsers aria-hidden="true" /></span>
              <div><span>Users</span><strong>{insights.totalUsers}</strong></div>
            </div>
            <div className="admin-stat admin-stat--amber">
              <span className="admin-stat-icon"><FiBox aria-hidden="true" /></span>
              <div><span>Products</span><strong>{insights.totalProducts}</strong></div>
            </div>
            <div className="admin-stat admin-stat--rose">
              <span className="admin-stat-icon"><FiActivity aria-hidden="true" /></span>
              <div><span>Out of stock</span><strong>{insights.outOfStockProducts}</strong></div>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-lg-6">
              <div className="admin-card h-100">
                <div className="admin-card-head">
                  <div>
                    <h2>Sales by category</h2>
                    <p>Revenue, excluding cancelled orders.</p>
                  </div>
                  <FiBarChart2 aria-hidden="true" />
                </div>
                <div className="bar-chart">
                  {categoryEntries.length === 0 && <p className="admin-empty">No category sales yet.</p>}
                  {categoryEntries.map(([category, value]) => (
                    <div className="bar-row" key={category}>
                      <span className="bar-label">{category}</span>
                      <div className="bar-track">
                        <span style={{ width: `${(value / maxCategory) * 100}%` }} />
                      </div>
                      <span className="bar-value">{formatCurrency(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="admin-card h-100">
                <div className="admin-card-head">
                  <div>
                    <h2>Orders by status</h2>
                    <p>Fulfilment pipeline snapshot.</p>
                  </div>
                </div>
                <div className="bar-chart">
                  {statusEntries.length === 0 && <p className="admin-empty">No orders yet.</p>}
                  {statusEntries.map(([status, value]) => (
                    <div className="bar-row" key={status}>
                      <span className="bar-label">
                        <StatusBadge status={status} />
                      </span>
                      <div className={`bar-track bar-track--${status.toLowerCase()}`}>
                        <span style={{ width: `${(value / maxStatus) * 100}%` }} />
                      </div>
                      <span className="bar-value">{value}</span>
                    </div>
                  ))}
                </div>
                <div className="top-products">
                  <h3>Top products</h3>
                  {insights.topProducts?.length === 0 && <p className="admin-empty">No units sold yet.</p>}
                  <ol>
                    {insights.topProducts?.map(({ product, unitsSold }) => (
                      <li key={product._id || product.name}>
                        <div className="low-stock-media">
                          <ProductImage
                            src={product.image}
                            alt={product.name}
                            category={product.category}
                            className="product-media--thumb"
                          />
                        </div>
                        <span>{product.name}</span>
                        <strong>{unitsSold} sold</strong>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="row g-4 mt-1">
        <div className="col-xl-7">
          <div className="admin-card rapidminer-card">
            <div className="admin-card-head">
              <div>
                <span className="eyebrow">
                  <FiZap aria-hidden="true" /> Recommendation pipeline
                </span>
                <h2>RapidMiner integration</h2>
                <p>
                  The API already scores products locally with the same signals a RapidMiner process uses. Point it at a
                  deployed scoring service to use your trained model.
                </p>
              </div>
            </div>

            <div className="engine-banner">
              <div>
                <span>Active engine</span>
                <strong>{engine === 'rapidminer' ? 'RapidMiner scoring service' : 'Local RapidMiner-style scoring'}</strong>
              </div>
              <span className={`badge rounded-pill ${engine === 'rapidminer' ? 'text-bg-success' : 'text-bg-secondary'}`}>
                {recommendations?.count ?? 0} picks
              </span>
            </div>

            <ol className="rapidminer-steps">
              <li>
                <span>1</span>
                <div>
                  <strong>Export the interaction dataset</strong>
                  <p>One row per order line: user, product, category, price, rating, quantity, status and date.</p>
                </div>
              </li>
              <li>
                <span>2</span>
                <div>
                  <strong>Train in RapidMiner Studio</strong>
                  <p>Import the CSV, build a k-NN / collaborative-filtering recommendation process and validate it.</p>
                </div>
              </li>
              <li>
                <span>3</span>
                <div>
                  <strong>Deploy as a scoring service</strong>
                  <p>Publish the process to RapidMiner AI Hub (or Server) and copy the scoring endpoint URL.</p>
                </div>
              </li>
              <li>
                <span>4</span>
                <div>
                  <strong>Connect this backend</strong>
                  <p>
                    Set <code>RAPIDMINER_API_URL</code> and <code>RAPIDMINER_API_KEY</code> in the backend <code>.env</code>,
                    then restart. The API falls back to the local engine if the service is unreachable.
                  </p>
                </div>
              </li>
            </ol>

            <div className="rapidminer-actions">
              <button type="button" className="btn btn-brand" onClick={downloadDataset} disabled={downloading}>
                {downloading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Preparing…
                  </>
                ) : (
                  <>
                    <FiDownload aria-hidden="true" /> Download dataset (CSV)
                  </>
                )}
              </button>
              <code>GET /api/analytics/dataset.csv</code>
            </div>
          </div>
        </div>

        <div className="col-xl-5">
          <div className="admin-card h-100">
            <div className="admin-card-head">
              <div>
                <h2>Live recommendations</h2>
                <p>What the engine would show this admin account right now.</p>
              </div>
              <span className="badge rounded-pill text-bg-dark">score</span>
            </div>

            {!recommendations && <p className="admin-empty">Recommendations are unavailable.</p>}
            {recommendations?.data?.length === 0 && <p className="admin-empty">No recommendation candidates yet.</p>}
            <ul className="rec-preview">
              {recommendations?.data?.map(({ product, score, reasons }) => (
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
                    <span>{reasons?.[0] || 'Recommended for you'}</span>
                  </div>
                  <em>{score.toFixed(1)}</em>
                </li>
              ))}
            </ul>

            <div className="analytics-note">
              <FiBarChart2 aria-hidden="true" />
              <p>
                Signals: category affinity ×3, shared tags ×2, co-purchase ×2.5, units sold, rating and price-band
                closeness. These weights live in <code>services/recommendationService.js</code>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
