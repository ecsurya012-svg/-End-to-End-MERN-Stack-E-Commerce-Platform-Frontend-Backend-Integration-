export const BRAND = 'E-CART'

export const TOKEN_KEY = 'ecart_token'
export const USER_KEY = 'ecart_user'
export const CART_KEY = 'ecart_cart'

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '')

export const FREE_SHIPPING_THRESHOLD = 50
export const SHIPPING_FEE = 5.99

export const PRODUCT_CATEGORIES = ['Electronics', 'Fashion', 'Home & Living', 'Books', 'Sports']

export const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']

export const DEMO_ACCOUNTS = [
  {
    role: 'Admin',
    email: 'admin@ecommerce.com',
    password: 'Admin123!',
    description: 'Full access: products, orders, users & analytics',
  },
  {
    role: 'Customer',
    email: 'user@ecommerce.com',
    password: 'User123!',
    description: 'Browse, add to cart, place and track orders',
  },
  {
    role: 'Guest',
    email: 'guest@ecommerce.com',
    password: 'Guest123!',
    description: 'Browse only — orders require a customer account',
  },
]
