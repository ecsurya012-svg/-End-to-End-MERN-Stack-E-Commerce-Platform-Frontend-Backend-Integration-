import { useEffect, useState } from 'react'
import { FiArchive, FiCheck, FiMail, FiRefreshCw, FiTrash2 } from 'react-icons/fi'
import EmptyState from '@/components/EmptyState'
import Message from '@/components/Message'
import Pagination from '@/components/Pagination'
import StatusBadge from '@/components/StatusBadge'
import { Spinner } from '@/components/Loader'
import api, { getErrorMessage } from '@/api/axiosInstance'
import { formatDate, initials } from '@/utils/format'
import { showToast } from '@/utils/toast'

const FILTERS = ['', 'New', 'Read', 'Archived']

export default function AdminMessages() {
  const [messages, setMessages] = useState([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async (targetPage = page, targetStatus = status) => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/contact', {
        params: {
          page: targetPage,
          limit: 8,
          ...(targetStatus ? { status: targetStatus } : {}),
        },
      })
      setMessages(data.data || [])
      setTotal(data.total || 0)
      setPages(data.pages || 1)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(page, status)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status])

  const updateStatus = async (message, nextStatus) => {
    try {
      await api.patch(`/contact/${message._id}/status`, { status: nextStatus })
      showToast.success(`Message marked ${nextStatus.toLowerCase()}.`)
      load(page, status)
    } catch (requestError) {
      showToast.error(getErrorMessage(requestError))
    }
  }

  const remove = async (message) => {
    if (!window.confirm(`Delete the message from ${message.name}?`)) return
    try {
      await api.delete(`/contact/${message._id}`)
      showToast.success('Message deleted.')
      if (messages.length === 1 && page > 1) setPage(page - 1)
      else load(page, status)
    } catch (requestError) {
      showToast.error(getErrorMessage(requestError))
    }
  }

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">Support inbox</span>
          <h1>Contact messages</h1>
          <p>Every Contact-page submission, stored in MongoDB and manageable by admins only.</p>
        </div>
        <button type="button" className="btn btn-outline-brand" onClick={() => load(page, status)} disabled={loading}>
          <FiRefreshCw aria-hidden="true" /> Refresh
        </button>
      </div>

      <div className="status-tabs">
        {FILTERS.map((filter) => (
          <button
            type="button"
            key={filter || 'all'}
            className={status === filter ? 'is-active' : ''}
            onClick={() => {
              setStatus(filter)
              setPage(1)
            }}
          >
            {filter || 'All messages'}
          </button>
        ))}
      </div>

      {error && (
        <Message variant="danger" title="Could not load messages">
          {error}
        </Message>
      )}

      <div className="admin-card">
        <div className="admin-card-head">
          <div>
            <h2>Inbox</h2>
            <p>{total} message(s) {status ? `marked ${status.toLowerCase()}` : 'in total'}.</p>
          </div>
          <span className="admin-note">New messages appear here instantly after the Contact form submits.</span>
        </div>

        {loading ? (
          <Spinner label="Loading messages…" />
        ) : messages.length === 0 ? (
          <EmptyState
            icon={FiMail}
            title={status ? `No ${status.toLowerCase()} messages` : 'The inbox is empty'}
            text={
              status
                ? 'Try another filter to see more messages.'
                : 'Messages submitted through the Contact page will land here.'
            }
            actionLabel={status ? 'View all messages' : undefined}
            onAction={status ? () => setStatus('') : undefined}
          />
        ) : (
          <div className="message-list">
            {messages.map((message) => (
              <article className="message-card" key={message._id}>
                <header className="message-head">
                  <div className="message-sender">
                    <span className="avatar">{initials(message.name)}</span>
                    <div>
                      <strong>{message.name}</strong>
                      <a href={`mailto:${message.email}`}>{message.email}</a>
                    </div>
                  </div>
                  <div className="message-meta">
                    <StatusBadge status={message.status} />
                    <span>{formatDate(message.createdAt, true)}</span>
                  </div>
                </header>
                <h2>{message.subject}</h2>
                <p className="message-body">{message.message}</p>
                <footer className="message-actions">
                  <a href={`mailto:${message.email}?subject=Re: ${encodeURIComponent(message.subject)}`} className="btn btn-outline-brand btn-sm">
                    <FiMail aria-hidden="true" /> Reply by email
                  </a>
                  {message.status !== 'Read' && (
                    <button type="button" className="btn btn-light btn-sm" onClick={() => updateStatus(message, 'Read')}>
                      <FiCheck aria-hidden="true" /> Mark read
                    </button>
                  )}
                  {message.status !== 'Archived' && (
                    <button type="button" className="btn btn-light btn-sm" onClick={() => updateStatus(message, 'Archived')}>
                      <FiArchive aria-hidden="true" /> Archive
                    </button>
                  )}
                  <button type="button" className="btn btn-ghost-danger btn-sm" onClick={() => remove(message)}>
                    <FiTrash2 aria-hidden="true" /> Delete
                  </button>
                </footer>
              </article>
            ))}
          </div>
        )}

        <Pagination page={page} pages={pages} onChange={setPage} disabled={loading} />
      </div>
    </div>
  )
}
