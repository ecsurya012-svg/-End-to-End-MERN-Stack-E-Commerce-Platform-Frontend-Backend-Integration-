import { createSlice } from '@reduxjs/toolkit'
import { validateCartStock } from '@/redux/thunks/cartThunks'
import { CART_KEY } from '@/utils/constants'

const readCart = () => {
  try {
    const raw = localStorage.getItem(CART_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((item) => item && item._id) : []
  } catch {
    return []
  }
}

const initialState = {
  items: readCart(),
  validationStatus: 'idle',
  error: null,
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const { product, quantity = 1 } = action.payload
      if (!product || product.stock <= 0) return
      const existing = state.items.find((item) => item._id === product._id)
      if (existing) {
        existing.quantity = Math.min(existing.quantity + quantity, product.stock)
        existing.stock = product.stock
        existing.price = product.price
      } else {
        state.items.push({
          _id: product._id,
          name: product.name,
          price: product.price,
          image: product.image || '',
          category: product.category,
          stock: product.stock,
          quantity: Math.min(quantity, product.stock),
        })
      }
    },
    updateQuantity(state, action) {
      const { id, quantity } = action.payload
      const item = state.items.find((entry) => entry._id === id)
      if (!item) return
      if (quantity <= 0) {
        state.items = state.items.filter((entry) => entry._id !== id)
        return
      }
      item.quantity = Math.min(quantity, Math.max(1, item.stock || quantity))
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((item) => item._id !== action.payload)
    },
    clearCart(state) {
      state.items = []
      state.validationStatus = 'idle'
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(validateCartStock.pending, (state) => {
        state.validationStatus = 'loading'
        state.error = null
      })
      .addCase(validateCartStock.fulfilled, (state, action) => {
        state.validationStatus = 'succeeded'
        const quantities = new Map(state.items.map((item) => [item._id, item.quantity]))
        state.items = action.payload.map((item) => ({
          ...item,
          quantity:
            item.stock > 0
              ? Math.min(quantities.get(item._id) || item.quantity, item.stock)
              : quantities.get(item._id) || item.quantity,
        }))
      })
      .addCase(validateCartStock.rejected, (state, action) => {
        state.validationStatus = 'failed'
        state.error = action.payload || 'Unable to refresh your cart.'
      })
  },
})

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions

export const selectCartItems = (state) => state.cart.items
export const selectCartCount = (state) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0)
export const selectCartSubtotal = (state) =>
  state.cart.items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0)

export default cartSlice.reducer
