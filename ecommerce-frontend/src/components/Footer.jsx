import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  FiArrowRight,
  FiGithub,
  FiInstagram,
  FiLinkedin,
  FiMail,
  FiMapPin,
  FiPhone,
  FiShoppingBag,
  FiTwitter,
} from 'react-icons/fi'
import { BRAND } from '@/utils/constants'
import { showToast } from '@/utils/toast'

const YEAR = new Date().getFullYear()

export default function Footer() {
  const { user } = useSelector((state) => state.auth)
  const [email, setEmail] = useState('')

  const handleSubscribe = (event) => {
    event.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      showToast.error('Please enter a valid email address.')
      return
    }
    setEmail('')
    showToast.success('You are on the list! Watch your inbox for new drops.')
  }

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row g-5">
          <div className="col-lg-4">
            <Link className="app-brand footer-brand" to="/">
              <span className="brand-mark">
                <FiShoppingBag aria-hidden="true" />
              </span>
              <span className="brand-name">
                E-<span>CART</span>
              </span>
            </Link>
            <p className="footer-blurb">
              A full-stack MERN storefront: React + Redux Toolkit on the front, Express + MongoDB + JWT on the
              back, with a RapidMiner-style recommendation engine tying it together.
            </p>
            <div className="footer-tech">
              <span>MongoDB</span>
              <span>Express</span>
              <span>React</span>
              <span>Node.js</span>
            </div>
            <div className="footer-social">
              <a href="https://github.com" target="_blank" rel="noreferrer" aria-label="GitHub">
                <FiGithub aria-hidden="true" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
                <FiTwitter aria-hidden="true" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <FiInstagram aria-hidden="true" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <FiLinkedin aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="col-6 col-lg-2">
            <h2 className="footer-heading">Shop</h2>
            <ul className="footer-links">
              <li>
                <Link to="/products">All products</Link>
              </li>
              <li>
                <Link to="/products?category=Electronics">Electronics</Link>
              </li>
              <li>
                <Link to="/products?category=Fashion">Fashion</Link>
              </li>
              <li>
                <Link to="/products?category=Books">Books</Link>
              </li>
              <li>
                <Link to="/products?sort=rating">Top rated</Link>
              </li>
            </ul>
          </div>

          <div className="col-6 col-lg-2">
            <h2 className="footer-heading">Account</h2>
            <ul className="footer-links">
              {user ? (
                <>
                  <li>
                    <Link to="/profile">My profile</Link>
                  </li>
                  {user.role !== 'guest' && (
                    <li>
                      <Link to="/orders">My orders</Link>
                    </li>
                  )}
                  {user.role === 'admin' && (
                    <li>
                      <Link to="/admin">Admin dashboard</Link>
                    </li>
                  )}
                  <li>
                    <Link to="/cart">My cart</Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/login">Sign in</Link>
                  </li>
                  <li>
                    <Link to="/register">Create account</Link>
                  </li>
                  <li>
                    <Link to="/cart">My cart</Link>
                  </li>
                </>
              )}
              <li>
                <Link to="/contact">Support</Link>
              </li>
            </ul>
          </div>

          <div className="col-lg-4">
            <h2 className="footer-heading">Stay in the loop</h2>
            <p className="footer-blurb mb-3">New arrivals and recommendation-powered picks, once a week.</p>
            <form className="footer-newsletter" onSubmit={handleSubscribe}>
              <label className="visually-hidden" htmlFor="newsletter-email">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
              />
              <button type="submit" aria-label="Subscribe">
                <FiArrowRight aria-hidden="true" />
              </button>
            </form>
            <ul className="footer-contact">
              <li>
                <FiMail aria-hidden="true" /> support@ecart.dev
              </li>
              <li>
                <FiPhone aria-hidden="true" /> +91 98765 43210
              </li>
              <li>
                <FiMapPin aria-hidden="true" /> Bengaluru, India
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {YEAR} {BRAND}. Built for the Full Stack Development V8 · Module 5 assignment.
          </span>
          <span className="footer-bottom-links">
            <Link to="/contact">Privacy</Link>
            <Link to="/contact">Terms</Link>
            <span className="footer-status">
              <span className="status-dot" /> API-ready
            </span>
          </span>
        </div>
      </div>
    </footer>
  )
}
