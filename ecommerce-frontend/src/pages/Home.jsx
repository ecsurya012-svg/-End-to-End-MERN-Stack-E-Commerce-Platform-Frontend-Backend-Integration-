import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  FiActivity,
  FiArrowRight,
  FiAward,
  FiBookOpen,
  FiCheckCircle,
  FiHeadphones,
  FiHome,
  FiRefreshCw,
  FiShield,
  FiShoppingBag,
  FiTruck,
  FiZap,
} from 'react-icons/fi'
import ProductCard from '@/components/ProductCard'
import ProductImage from '@/components/ProductImage'
import { fetchPopular, fetchRecommendations } from '@/redux/thunks/productThunks'
import { formatCurrency } from '@/utils/format'

const categories = [
  { name: 'Electronics', icon: FiHeadphones, blurb: 'Audio, wearables & desk gear' },
  { name: 'Fashion', icon: FiShoppingBag, blurb: 'Everyday fits that last' },
  { name: 'Home & Living', icon: FiHome, blurb: 'Make your space work harder' },
  { name: 'Books', icon: FiBookOpen, blurb: 'Level up your shelf' },
  { name: 'Sports', icon: FiActivity, blurb: 'Move better, recover smarter' },
]

const features = [
  { icon: FiTruck, title: 'Free shipping over $50', text: 'Fast, tracked delivery on every qualifying order.' },
  { icon: FiShield, title: 'JWT-secured checkout', text: 'Passwords hashed with bcrypt, tokens verified on every call.' },
  { icon: FiRefreshCw, title: 'Easy order tracking', text: 'Follow every order from Pending to Delivered.' },
  { icon: FiAward, title: 'Smart recommendations', text: 'RapidMiner-style product picks powered by real order data.' },
]

export default function Home() {
  const dispatch = useDispatch()
  const { recommendations, popular } = useSelector((state) => state.products)
  const { user } = useSelector((state) => state.auth)
  const heroProducts = popular.items.slice(0, 2)
  const engineLabel =
    recommendations.engine === 'rapidminer' ? 'RapidMiner scoring service' : 'RapidMiner-style engine'

  useEffect(() => {
    dispatch(fetchRecommendations({ limit: 4 }))
    dispatch(fetchPopular(6))
  }, [dispatch, user?._id])

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="container">
          <div className="hero-panel">
            <div className="hero-copy">
              <span className="hero-eyebrow">
                <FiZap aria-hidden="true" /> Full-stack MERN storefront
              </span>
              <h1>
                Everyday essentials,
                <span> intelligently picked.</span>
              </h1>
              <p>
                Browse a curated catalogue, filter it your way, and check out through a secure JWT API. Sign in
                and the recommendation engine learns from your orders.
              </p>
              <div className="hero-actions">
                <Link to="/products" className="btn btn-accent btn-lg">
                  Shop the collection <FiArrowRight aria-hidden="true" />
                </Link>
                {!user && (
                  <Link to="/register" className="btn btn-hero-ghost btn-lg">
                    Create an account
                  </Link>
                )}
              </div>
              <div className="hero-trust">
                <span>
                  <FiCheckCircle aria-hidden="true" /> Secure authentication
                </span>
                <span>
                  <FiCheckCircle aria-hidden="true" /> Role-based access
                </span>
                <span>
                  <FiCheckCircle aria-hidden="true" /> Live order tracking
                </span>
              </div>
            </div>

            <div className="hero-visual" aria-hidden="true">
              <div className="hero-glow" />
              {heroProducts[0] ? (
                <div className="hero-product hero-product--main">
                  <ProductImage src={heroProducts[0].image} alt={heroProducts[0].name} category={heroProducts[0].category} />
                  <div className="hero-product-meta">
                    <span>{heroProducts[0].category}</span>
                    <strong>{heroProducts[0].name}</strong>
                    <em>{formatCurrency(heroProducts[0].price)}</em>
                  </div>
                </div>
              ) : (
                <div className="hero-product hero-product--main hero-product--ghost">
                  <span className="hero-ghost-icon">
                    <FiShoppingBag />
                  </span>
                </div>
              )}
              {heroProducts[1] ? (
                <div className="hero-product hero-product--mini">
                  <ProductImage src={heroProducts[1].image} alt={heroProducts[1].name} category={heroProducts[1].category} />
                  <div className="hero-product-meta">
                    <span>Also trending</span>
                    <strong>{heroProducts[1].name}</strong>
                  </div>
                </div>
              ) : (
                <div className="hero-product hero-product--mini hero-product--ghost">
                  <FiZap />
                </div>
              )}
              <div className="hero-float hero-float--rating">
                <FiAward aria-hidden="true" />
                <div>
                  <strong>4.8 / 5</strong>
                  <span>Average rating</span>
                </div>
              </div>
              <div className="hero-float hero-float--ship">
                <FiTruck aria-hidden="true" />
                <div>
                  <strong>Free shipping</strong>
                  <span>on orders over $50</span>
                </div>
              </div>
            </div>
          </div>

          <div className="hero-stats">
            <div>
              <strong>10+</strong>
              <span>Curated products</span>
            </div>
            <div>
              <strong>5</strong>
              <span>Shop categories</span>
            </div>
            <div>
              <strong>JWT</strong>
              <span>Secure sessions</span>
            </div>
            <div>
              <strong>RapidMiner</strong>
              <span>Recommendation engine</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Browse by category</span>
              <h2>Find your next favourite thing</h2>
            </div>
            <Link to="/products" className="text-link">
              See everything <FiArrowRight aria-hidden="true" />
            </Link>
          </div>
          <div className="category-grid">
            {categories.map(({ name, icon: Icon, blurb }) => (
              <Link key={name} to={`/products?category=${encodeURIComponent(name)}`} className="category-tile">
                <span className="category-tile-icon">
                  <Icon aria-hidden="true" />
                </span>
                <span>
                  <strong>{name}</strong>
                  <small>{blurb}</small>
                </span>
                <FiArrowRight className="category-tile-arrow" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad recommendation-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                <FiZap aria-hidden="true" /> {engineLabel}
              </span>
              <h2>{recommendations.personalized && user ? `Picked for you, ${user.name.split(' ')[0]}` : 'Recommended right now'}</h2>
              <p className="section-subtext">
                Scores combine category affinity, co-purchase history, ratings and popularity — the same features a
                RapidMiner process would use.
              </p>
            </div>
            <Link to="/products" className="text-link">
              Browse all <FiArrowRight aria-hidden="true" />
            </Link>
          </div>

          {recommendations.status === 'failed' ? (
            <div className="inline-note">
              Recommendations are taking a break. <Link to="/products">Shop all products</Link> instead.
            </div>
          ) : (
            <div className="row g-4">
              {recommendations.status === 'loading'
                ? Array.from({ length: 4 }).map((_, index) => (
                    <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={index}>
                      <div className="skeleton-card">
                        <div className="skeleton skeleton-media" />
                        <div className="skeleton-card-body">
                          <div className="skeleton skeleton-line skeleton-line--sm" />
                          <div className="skeleton skeleton-line" />
                          <div className="skeleton skeleton-line skeleton-line--lg" />
                        </div>
                      </div>
                    </div>
                  ))
                : recommendations.items.map((product) => (
                    <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={product._id}>
                      <ProductCard product={product} reason={product.reason} />
                    </div>
                  ))}
            </div>
          )}
        </div>
      </section>

      <section className="section-pad pt-0">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Trending now</span>
              <h2>Most popular this week</h2>
            </div>
            <Link to="/products?sort=rating" className="text-link">
              Top rated <FiArrowRight aria-hidden="true" />
            </Link>
          </div>
          <div className="row g-4">
            {popular.status === 'loading'
              ? Array.from({ length: 4 }).map((_, index) => (
                  <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={index}>
                    <div className="skeleton-card">
                      <div className="skeleton skeleton-media" />
                      <div className="skeleton-card-body">
                        <div className="skeleton skeleton-line skeleton-line--sm" />
                        <div className="skeleton skeleton-line" />
                        <div className="skeleton skeleton-line skeleton-line--lg" />
                      </div>
                    </div>
                  </div>
                ))
              : popular.items.slice(0, 4).map((product) => (
                  <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={product._id}>
                    <ProductCard
                      product={product}
                      reason={product.unitsSold > 0 ? `${product.unitsSold} sold in the store` : undefined}
                    />
                  </div>
                ))}
          </div>
        </div>
      </section>

      <section className="section-pad pt-0">
        <div className="container">
          <div className="feature-strip">
            {features.map(({ icon: Icon, title, text }) => (
              <div className="feature-item" key={title}>
                <span className="feature-icon">
                  <Icon aria-hidden="true" />
                </span>
                <div>
                  <strong>{title}</strong>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad pt-0">
        <div className="container">
          <div className="cta-panel">
            <div>
              <span className="eyebrow">Need a hand?</span>
              <h2>Questions, bulk orders or partnership ideas?</h2>
              <p>Our support inbox is backed by the same Express API as the rest of the store.</p>
            </div>
            <Link to="/contact" className="btn btn-accent btn-lg">
              Talk to us <FiArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
