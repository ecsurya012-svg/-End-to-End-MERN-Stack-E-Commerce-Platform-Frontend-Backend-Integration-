import { createAsyncThunk } from '@reduxjs/toolkit'
import api, { getErrorMessage } from '@/api/axiosInstance'

/**
 * Re-validates the cart against the server so prices/stock are never stale.
 * One GET per cart line is intentional: it keeps the check exact and lets a
 * product deleted by an admin be marked unavailable instead of silently kept.
 */
export const validateCartStock = createAsyncThunk('cart/validateCartStock', async (items, { rejectWithValue }) => {
  try {
    const synced = await Promise.all(
      items.map(async (item) => {
        try {
          const { data } = await api.get(`/products/${item._id}`)
          const product = data.data
          return {
            ...item,
            name: product.name,
            price: product.price,
            image: product.image,
            category: product.category,
            stock: product.stock,
            unavailable: false,
          }
        } catch {
          return { ...item, stock: 0, unavailable: true }
        }
      }),
    )
    return synced
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})
