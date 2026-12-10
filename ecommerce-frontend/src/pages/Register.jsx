import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  FiArrowRight,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
  FiLock,
  FiShoppingBag,
  FiShield,
  FiZap,
} from 'react-icons/fi'
import Message from '@/components/Message'
import { clearAuthError } from '@/redux/slices/authSlice'
import { registerUser } from '@/redux/thunks/authThunks'
import { validateRegister } from '@/utils/validators'
import { showToast } from '@/utils/toast'

const strengthLabel = (password) => {
  let score = 0
  if (password.length >= 6) score += 1
  if (password.length >= 10) score += 1
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1
  return Math.min(score, 4)
}

export default function Register() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, status, error } = useSelector((state) => state.auth)
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    accepted: false,
  })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)

  const from = location.state?.from
  const redirectTo = from ? `${from.pathname || ''}${from.search || ''}` : '/'

  useEffect(() => () => dispatch(clearAuthError()), [dispatch])

  if (user) return <Navigate to={redirectTo} replace />

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
    if (error) dispatch(clearAuthError())
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validateRegister(form)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    try {
      await dispatch(registerUser({ name: form.name, email: form.email, password: form.password })).unwrap()
      showToast.success('Your account is ready — welcome to E-CART!')
      navigate(redirectTo, { replace: true })
    } catch {
      // error is shown from the auth slice
    }
  }

  const strength = strengthLabel(form.password)

  return (
    <div className="auth-page">
      <div className="container">
        <div className="auth-shell">
          <aside className="auth-aside auth-aside--register">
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
                <FiZap aria-hidden="true" /> Join E-CART
              </span>
              <h1>Create an account and make the store yours.</h1>
              <p>
                A customer account unlocks checkout, order history and personalised recommendations. It takes less
                than a minute.
              </p>
              <ul className="auth-points">
                <li>
                  <FiCheckCircle aria-hidden="true" /> Secure bcryptjs password hashing
                </li>
                <li>
                  <FiCheckCircle aria-hidden="true" /> Personalised product suggestions
                </li>
                <li>
                  <FiCheckCircle aria-hidden="true" /> Track and cancel eligible orders
                </li>
              </ul>
            </div>
            <div className="auth-quote">
              <FiShield aria-hidden="true" />
              <p>Public sign-up always creates a customer account — admin access is provisioned separately.</p>
            </div>
          </aside>

          <main className="auth-main">
            <div className="auth-card">
              <div className="auth-card-head">
                <span className="eyebrow">Create account</span>
                <h2>Start shopping in seconds</h2>
                <p>Already have an account? <Link to="/login" state={{ from }}>Sign in</Link></p>
              </div>

              {error && (
                <Message variant="danger" onClose={() => dispatch(clearAuthError())}>
                  {error}
                </Message>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label className="form-label" htmlFor="name">
                    Full name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                    placeholder="Alex Johnson"
                  />
                  {errors.name && <p className="field-error">{errors.name}</p>}
                </div>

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
                  <label className="form-label" htmlFor="password">
                    Password
                  </label>
                  <div className="password-field">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                      value={form.password}
                      onChange={handleChange}
                      autoComplete="new-password"
                      placeholder="At least 6 characters"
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
                  <div className="password-strength" aria-hidden="true">
                    {[1, 2, 3, 4].map((level) => (
                      <span key={level} className={level <= strength ? `is-filled strength-${strength}` : ''} />
                    ))}
                  </div>
                  <p className="field-hint">
                    {form.password
                      ? strength >= 3
                        ? 'Strong password — nice.'
                        : 'Use 10+ characters with a capital letter, number and symbol.'
                      : 'Passwords are hashed with bcryptjs before they touch the database.'}
                  </p>
                  {errors.password && <p className="field-error">{errors.password}</p>}
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="confirmPassword">
                    Confirm password
                  </label>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                    value={form.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    placeholder="Repeat your password"
                  />
                  {errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}
                </div>

                <div className="form-check mb-3">
                  <input
                    id="accepted"
                    name="accepted"
                    type="checkbox"
                    className={`form-check-input ${errors.accepted ? 'is-invalid' : ''}`}
                    checked={form.accepted}
                    onChange={handleChange}
                  />
                  <label className="form-check-label" htmlFor="accepted">
                    I agree to the demo store&apos;s terms and privacy policy.
                  </label>
                  {errors.accepted && <p className="field-error">{errors.accepted}</p>}
                </div>

                <button type="submit" className="btn btn-brand btn-lg w-100" disabled={status === 'loading'}>
                  {status === 'loading' ? (
                    <>
                      <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Creating account…
                    </>
                  ) : (
                    <>
                      Create my account <FiArrowRight aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>

              <p className="auth-security">
                <FiLock aria-hidden="true" /> Public registration creates a customer account. Admin accounts are
                managed by an existing admin.
              </p>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
