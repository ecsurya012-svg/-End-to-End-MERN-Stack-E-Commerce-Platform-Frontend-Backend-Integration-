import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiGrid,
  FiLock,
  FiLogOut,
  FiMapPin,
  FiPackage,
  FiSave,
  FiShield,
  FiUser,
} from 'react-icons/fi'
import Message from '@/components/Message'
import { clearAuthError } from '@/redux/slices/authSlice'
import { logoutUser, updateProfile } from '@/redux/thunks/authThunks'
import { formatDate, initials } from '@/utils/format'
import { isEmail } from '@/utils/validators'
import { showToast } from '@/utils/toast'

const emptyForm = (user) => ({
  name: user?.name || '',
  email: user?.email || '',
  phone: user?.phone || '',
  street: user?.address?.street || '',
  city: user?.address?.city || '',
  state: user?.address?.state || '',
  postalCode: user?.address?.postalCode || '',
  country: user?.address?.country || 'India',
  password: '',
  confirmPassword: '',
})

export default function Profile() {
  const dispatch = useDispatch()
  const { user, status, error } = useSelector((state) => state.auth)
  const [form, setForm] = useState(() => emptyForm(user))
  const [errors, setErrors] = useState({})

  useEffect(() => {
    setForm((current) => ({
      ...current,
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      street: user?.address?.street || '',
      city: user?.address?.city || '',
      state: user?.address?.state || '',
      postalCode: user?.address?.postalCode || '',
      country: user?.address?.country || 'India',
    }))
  }, [user])

  useEffect(() => () => dispatch(clearAuthError()), [dispatch])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.name.trim() || form.name.trim().length < 2) nextErrors.name = 'Please enter your name.'
    if (!isEmail(form.email)) nextErrors.email = 'Please enter a valid email address.'
    if (form.password && form.password.length < 6) nextErrors.password = 'Password must be at least 6 characters.'
    if (form.password !== form.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.'
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    try {
      await dispatch(
        updateProfile({
          name: form.name,
          email: form.email,
          phone: form.phone,
          address: {
            street: form.street,
            city: form.city,
            state: form.state,
            postalCode: form.postalCode,
            country: form.country,
          },
          ...(form.password ? { password: form.password } : {}),
        }),
      ).unwrap()
      setForm((current) => ({ ...current, password: '', confirmPassword: '' }))
      showToast.success('Profile updated. Your new token has been saved.')
    } catch {
      // error is shown from the auth slice
    }
  }

  const handleLogout = async () => {
    await dispatch(logoutUser())
    showToast.info('You have been signed out.')
  }

  if (!user) return null

  return (
    <div className="page profile-page">
      <div className="container py-4 py-lg-5">
        <div className="page-heading">
          <span className="eyebrow">Account</span>
          <h1>My profile</h1>
          <p>Update your details, shipping address and password. Changes are saved through the protected API.</p>
        </div>

        <div className="row g-4 mt-1">
          <div className="col-lg-4">
            <div className="profile-card">
              <span className="profile-avatar">{initials(user.name)}</span>
              <h2>{user.name}</h2>
              <p>{user.email}</p>
              <span className={`role-pill role-pill--${user.role}`}>
                <FiShield aria-hidden="true" /> {user.role} account
              </span>
              <dl className="profile-meta">
                <div>
                  <dt>
                    <FiCalendar aria-hidden="true" /> Member since
                  </dt>
                  <dd>{formatDate(user.createdAt)}</dd>
                </div>
                <div>
                  <dt>
                    <FiUser aria-hidden="true" /> Account ID
                  </dt>
                  <dd>{String(user.id || '').slice(-8).toUpperCase()}</dd>
                </div>
                <div>
                  <dt>
                    <FiMapPin aria-hidden="true" /> Location
                  </dt>
                  <dd>{[user.address?.city, user.address?.country].filter(Boolean).join(', ') || 'Not set'}</dd>
                </div>
              </dl>

              <div className="profile-links">
                {user.role !== 'guest' && (
                  <Link to="/orders">
                    <FiPackage aria-hidden="true" /> My orders <FiArrowRight aria-hidden="true" />
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link to="/admin">
                    <FiGrid aria-hidden="true" /> Admin dashboard <FiArrowRight aria-hidden="true" />
                  </Link>
                )}
                <Link to="/products">
                  <FiCheckCircle aria-hidden="true" /> Continue shopping <FiArrowRight aria-hidden="true" />
                </Link>
              </div>

              <button type="button" className="btn btn-outline-danger w-100 mt-3" onClick={handleLogout}>
                <FiLogOut aria-hidden="true" /> Sign out
              </button>
            </div>

            <div className="profile-note">
              <FiLock aria-hidden="true" />
              <p>
                JWT sessions expire after 7 days. Updating your profile issues a fresh token, so you stay signed in.
              </p>
            </div>
          </div>

          <div className="col-lg-8">
            {error && (
              <Message variant="danger" onClose={() => dispatch(clearAuthError())}>
                {error}
              </Message>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <section className="form-card">
                <div className="form-card-head">
                  <span className="form-card-icon">
                    <FiUser aria-hidden="true" />
                  </span>
                  <div>
                    <h2>Personal details</h2>
                    <p>Used for your account and order notifications.</p>
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="name">
                      Full name
                    </label>
                    <input
                      id="name"
                      name="name"
                      className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                      value={form.name}
                      onChange={handleChange}
                      autoComplete="name"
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
                    />
                    {errors.email && <p className="field-error">{errors.email}</p>}
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="phone">
                      Phone
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      className="form-control"
                      value={form.phone}
                      onChange={handleChange}
                      autoComplete="tel"
                    />
                  </div>
                </div>
              </section>

              <section className="form-card">
                <div className="form-card-head">
                  <span className="form-card-icon">
                    <FiMapPin aria-hidden="true" />
                  </span>
                  <div>
                    <h2>Shipping address</h2>
                    <p>Pre-filled automatically when you check out.</p>
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label" htmlFor="street">
                      Street address
                    </label>
                    <input
                      id="street"
                      name="street"
                      className="form-control"
                      value={form.street}
                      onChange={handleChange}
                      autoComplete="street-address"
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label" htmlFor="city">
                      City
                    </label>
                    <input
                      id="city"
                      name="city"
                      className="form-control"
                      value={form.city}
                      onChange={handleChange}
                      autoComplete="address-level2"
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label" htmlFor="state">
                      State / province
                    </label>
                    <input
                      id="state"
                      name="state"
                      className="form-control"
                      value={form.state}
                      onChange={handleChange}
                      autoComplete="address-level1"
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label" htmlFor="postalCode">
                      Postal code
                    </label>
                    <input
                      id="postalCode"
                      name="postalCode"
                      className="form-control"
                      value={form.postalCode}
                      onChange={handleChange}
                      autoComplete="postal-code"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="country">
                      Country
                    </label>
                    <input
                      id="country"
                      name="country"
                      className="form-control"
                      value={form.country}
                      onChange={handleChange}
                      autoComplete="country-name"
                    />
                  </div>
                </div>
              </section>

              <section className="form-card">
                <div className="form-card-head">
                  <span className="form-card-icon">
                    <FiLock aria-hidden="true" />
                  </span>
                  <div>
                    <h2>Change password</h2>
                    <p>Leave blank to keep your current password.</p>
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="password">
                      New password
                    </label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                      value={form.password}
                      onChange={handleChange}
                      autoComplete="new-password"
                      placeholder="At least 6 characters"
                    />
                    {errors.password && <p className="field-error">{errors.password}</p>}
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="confirmPassword">
                      Confirm new password
                    </label>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                      value={form.confirmPassword}
                      onChange={handleChange}
                      autoComplete="new-password"
                    />
                    {errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}
                  </div>
                </div>
              </section>

              <div className="profile-save">
                <button type="submit" className="btn btn-brand btn-lg" disabled={status === 'loading'}>
                  {status === 'loading' ? (
                    <>
                      <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Saving…
                    </>
                  ) : (
                    <>
                      <FiSave aria-hidden="true" /> Save changes
                    </>
                  )}
                </button>
                <span>Your details are validated on the server before saving.</span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
