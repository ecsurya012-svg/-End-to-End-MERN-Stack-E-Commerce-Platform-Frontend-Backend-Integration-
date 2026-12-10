import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  FiArrowRight,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
  FiLock,
  FiShield,
  FiShoppingBag,
  FiUser,
  FiZap,
} from 'react-icons/fi'
import Message from '@/components/Message'
import { clearAuthError } from '@/redux/slices/authSlice'
import { loginUser } from '@/redux/thunks/authThunks'
import { DEMO_ACCOUNTS } from '@/utils/constants'
import { validateLogin } from '@/utils/validators'
import { showToast } from '@/utils/toast'

export default function Login() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, status, error } = useSelector((state) => state.auth)
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)

  const from = location.state?.from
  const redirectTo = from ? `${from.pathname || ''}${from.search || ''}` : user?.role === 'admin' ? '/admin' : '/'

  useEffect(() => () => dispatch(clearAuthError()), [dispatch])

  if (user) return <Navigate to={redirectTo} replace />

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
    if (error) dispatch(clearAuthError())
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validateLogin(form)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    try {
      const loggedIn = await dispatch(loginUser(form)).unwrap()
      showToast.success('Welcome back! You are signed in.')
      // Use the fresh user from the API — state/user closures are pre-login here.
      const target = from ? `${from.pathname || ''}${from.search || ''}` : loggedIn.user?.role === 'admin' ? '/admin' : '/'
      navigate(target, { replace: true })
    } catch {
      // error is shown from the auth slice
    }
  }

  return (
    <div className="auth-page">
      <div className="container">
        <div className="auth-shell">
          <aside className="auth-aside">
            <Link to="/" className="app-brand auth-brand">
              <span className="brand-mark">
                <FiShoppingBag aria-hidden="true" />
              </span>
              <span className="brand-name">
                E-<span>CART</span>
              </span>
            </Link>
            <div>
              <span className="auth-eyebrow">
                <FiZap aria-hidden="true" /> Welcome back
              </span>
              <h1>Your cart, orders and recommendations are waiting.</h1>
              <p>
                Sign in with a JWT-secured session. Your token is attached to every API call and validated again on
                the server.
              </p>
              <ul className="auth-points">
                <li>
                  <FiCheckCircle aria-hidden="true" /> Personalised RapidMiner-style picks
                </li>
                <li>
                  <FiCheckCircle aria-hidden="true" /> Live order tracking and cancellation
                </li>
                <li>
                  <FiCheckCircle aria-hidden="true" /> Role-based access for admins
                </li>
              </ul>
            </div>
            <div className="auth-quote">
              <FiShield aria-hidden="true" />
              <p>Passwords are hashed with bcryptjs. Tokens are signed with JWT and never stored in the URL.</p>
            </div>
          </aside>

          <main className="auth-main">
            <div className="auth-card">
              <div className="auth-card-head">
                <span className="eyebrow">Sign in</span>
                <h2>Welcome back to E-CART</h2>
                <p>New here? <Link to="/register" state={{ from }}>Create a free account</Link></p>
              </div>

              {error && (
                <Message variant="danger" onClose={() => dispatch(clearAuthError())}>
                  {error}
                </Message>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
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

                <div className="mb-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <label className="form-label" htmlFor="password">
                      Password
                    </label>
                    <button
                      type="button"
                      className="link-button"
                      onClick={() => showToast.info('Password resets are not part of this demo — use a demo account.')}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="password-field">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                      value={form.password}
                      onChange={handleChange}
                      autoComplete="current-password"
                      placeholder="Your password"
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
                    </button>
                  </div>
                  {errors.password && <p className="field-error">{errors.password}</p>}
                </div>

                <button type="submit" className="btn btn-brand btn-lg w-100" disabled={status === 'loading'}>
                  {status === 'loading' ? (
                    <>
                      <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Signing in…
                    </>
                  ) : (
                    <>
                      Sign in securely <FiArrowRight aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>

              <div className="demo-accounts">
                <div className="demo-accounts-head">
                  <FiUser aria-hidden="true" />
                  <span>Try a demo account</span>
                </div>
                <div className="demo-account-grid">
                  {DEMO_ACCOUNTS.map((account) => (
                    <button
                      type="button"
                      className="demo-account"
                      key={account.email}
                      onClick={() => {
                        setForm({ email: account.email, password: account.password })
                        setErrors({})
                        if (error) dispatch(clearAuthError())
                      }}
                    >
                      <strong>{account.role}</strong>
                      <span>{account.email}</span>
                      <small>{account.description}</small>
                    </button>
                  ))}
                </div>
                <p className="demo-hint">
                  Click a card to fill the form. Existing demo accounts are seeded by the backend on first boot.
                </p>
              </div>

              <p className="auth-security">
                <FiLock aria-hidden="true" /> Protected by JWT authentication and server-side role checks.
              </p>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
