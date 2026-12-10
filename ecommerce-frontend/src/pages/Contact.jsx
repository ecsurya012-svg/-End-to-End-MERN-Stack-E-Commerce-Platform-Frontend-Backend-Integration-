import { useState } from 'react'
import { FiCheckCircle, FiClock, FiMail, FiMapPin, FiPhone, FiSend, FiShield } from 'react-icons/fi'
import Message from '@/components/Message'
import api, { getErrorMessage } from '@/api/axiosInstance'
import { validateContact } from '@/utils/validators'
import { shortId } from '@/utils/format'

const initialForm = { name: '', email: '', subject: '', message: '', website: '' }

const contactCards = [
  { icon: FiMail, label: 'Email us', value: 'support@ecart.dev', note: 'Replies within one business day' },
  { icon: FiPhone, label: 'Call us', value: '+91 98765 43210', note: 'Mon–Fri, 9am–6pm IST' },
  { icon: FiMapPin, label: 'Visit us', value: 'Indiranagar, Bengaluru', note: 'By appointment only' },
  { icon: FiClock, label: 'Support hours', value: '9am – 6pm IST', note: 'Closed on public holidays' },
]

const faqs = [
  {
    q: 'How do I place an order?',
    a: 'Add products to your cart, sign in with a customer account, then complete checkout. The API validates stock and recalculates every price on the server.',
  },
  {
    q: 'Can I cancel an order?',
    a: 'Yes — orders that are still Pending or Processing can be cancelled from My orders. Stock is restored automatically.',
  },
  {
    q: 'How do recommendations work?',
    a: 'Each order line becomes a training interaction. The recommendation endpoint scores products on category affinity, co-purchase patterns, popularity and ratings — and can call a deployed RapidMiner scoring service when one is configured.',
  },
  {
    q: 'Which accounts can I use?',
    a: 'Use the demo customer account to shop and the demo admin account to manage products, orders, messages and analytics. Guests can browse but cannot order.',
  },
]

export default function Contact() {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [serverError, setServerError] = useState('')
  const [success, setSuccess] = useState(null)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validateContact(form)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    setStatus('loading')
    setServerError('')
    try {
      const { data } = await api.post('/contact', {
        name: form.name,
        email: form.email,
        subject: form.subject,
        message: form.message,
        website: form.website,
      })
      setSuccess(data.data)
      setForm(initialForm)
      setErrors({})
      setStatus('succeeded')
    } catch (error) {
      setStatus('failed')
      setServerError(getErrorMessage(error))
    }
  }

  return (
    <div className="page contact-page">
      <div className="container py-4 py-lg-5">
        <div className="contact-hero">
          <div>
            <span className="eyebrow">Contact</span>
            <h1>We would love to hear from you.</h1>
            <p>
              Questions about an order, a product, or the project itself? Send a message — it is validated on the
              client, re-validated on the server and stored in MongoDB for the admin inbox.
            </p>
          </div>
          <span className="contact-hero-mark">
            <FiSend aria-hidden="true" />
          </span>
        </div>

        <div className="row g-4 mt-2">
          <div className="col-lg-5">
            <div className="contact-card-grid">
              {contactCards.map(({ icon: Icon, label, value, note }) => (
                <div className="contact-card" key={label}>
                  <span className="contact-card-icon">
                    <Icon aria-hidden="true" />
                  </span>
                  <div>
                    <span>{label}</span>
                    <strong>{value}</strong>
                    <small>{note}</small>
                  </div>
                </div>
              ))}
            </div>

            <div className="contact-note">
              <FiShield aria-hidden="true" />
              <p>
                This form posts to <code>POST /api/contact</code>. Messages appear in the admin dashboard under
                Messages, where they can be marked read, archived or deleted.
              </p>
            </div>

            <div className="faq-card">
              <h2>Quick answers</h2>
              {faqs.map((faq) => (
                <details key={faq.q}>
                  <summary>{faq.q}</summary>
                  <p>{faq.a}</p>
                </details>
              ))}
            </div>
          </div>

          <div className="col-lg-7">
            <div className="form-card contact-form-card">
              {success ? (
                <div className="contact-success">
                  <span className="contact-success-icon">
                    <FiCheckCircle aria-hidden="true" />
                  </span>
                  <h2>Message received!</h2>
                  <p>
                    Thanks for reaching out. Your reference is <strong>#{shortId(success.id)}</strong>. Our team
                    will reply to your email shortly.
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline-brand"
                    onClick={() => {
                      setSuccess(null)
                      setStatus('idle')
                    }}
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <>
                  <div className="form-card-head">
                    <span className="form-card-icon">
                      <FiMail aria-hidden="true" />
                    </span>
                    <div>
                      <h2>Send a message</h2>
                      <p>All fields are required. We never share your details.</p>
                    </div>
                  </div>

                  {serverError && (
                    <Message variant="danger" title="Message not sent">
                      {serverError}
                    </Message>
                  )}

                  <form onSubmit={handleSubmit} noValidate>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label" htmlFor="name">
                          Your name
                        </label>
                        <input
                          id="name"
                          name="name"
                          className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                          value={form.name}
                          onChange={handleChange}
                          autoComplete="name"
                          placeholder="Alex Johnson"
                        />
                        {errors.name && <p className="field-error">{errors.name}</p>}
                      </div>
                      <div className="col-md-6">
                        <label className="form-label" htmlFor="email">
                          Email address
                        </label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                          value={form.email}
                          onChange={handleChange}
                          autoComplete="email"
                          placeholder="you@example.com"
                        />
                        {errors.email && <p className="field-error">{errors.email}</p>}
                      </div>
                      <div className="col-12">
                        <label className="form-label" htmlFor="subject">
                          Subject
                        </label>
                        <input
                          id="subject"
                          name="subject"
                          className={`form-control ${errors.subject ? 'is-invalid' : ''}`}
                          value={form.subject}
                          onChange={handleChange}
                          placeholder="How can we help?"
                        />
                        {errors.subject && <p className="field-error">{errors.subject}</p>}
                      </div>
                      <div className="col-12">
                        <div className="d-flex align-items-center justify-content-between">
                          <label className="form-label" htmlFor="message">
                            Message
                          </label>
                          <span className="field-hint">{form.message.length}/2000</span>
                        </div>
                        <textarea
                          id="message"
                          name="message"
                          rows="6"
                          maxLength="2000"
                          className={`form-control ${errors.message ? 'is-invalid' : ''}`}
                          value={form.message}
                          onChange={handleChange}
                          placeholder="Tell us what you need help with…"
                        />
                        {errors.message && <p className="field-error">{errors.message}</p>}
                      </div>
                      {/* Honeypot: invisible to humans, filled by bots */}
                      <input
                        type="text"
                        name="website"
                        value={form.website}
                        onChange={handleChange}
                        tabIndex="-1"
                        autoComplete="off"
                        className="contact-honeypot"
                        aria-hidden="true"
                      />
                    </div>

                    <button type="submit" className="btn btn-brand btn-lg w-100 mt-4" disabled={status === 'loading'}>
                      {status === 'loading' ? (
                        <>
                          <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Sending…
                        </>
                      ) : (
                        <>
                          <FiSend aria-hidden="true" /> Send message
                        </>
                      )}
                    </button>
                    <p className="summary-note mt-3">
                      <FiShield aria-hidden="true" /> Validated with Express middleware and stored in MongoDB.
                    </p>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
