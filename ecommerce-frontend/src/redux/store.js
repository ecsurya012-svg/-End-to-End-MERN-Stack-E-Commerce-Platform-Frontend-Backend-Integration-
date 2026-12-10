import { configureStore } from '@reduxjs/toolkit'
import authReducer from '@/redux/slices/authSlice'
import productReducer from '@/redux/slices/productSlice'
import cartReducer from '@/redux/slices/cartSlice'
import orderReducer from '@/redux/slices/orderSlice'
import { CART_KEY } from '@/utils/constants'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    cart: cartReducer,
    orders: orderReducer,
  },
})

// Persist the cart (and only the cart) so it survives refreshes.
let lastCart = store.getState().cart.items
store.subscribe(() => {
  const cart = store.getState().cart.items
  if (cart !== lastCart) {
    lastCart = cart
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      // storage full / disabled — the in-memory cart still works
    }
  }
})

export default store
