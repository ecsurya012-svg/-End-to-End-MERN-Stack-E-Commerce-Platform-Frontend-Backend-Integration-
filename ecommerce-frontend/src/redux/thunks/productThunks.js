import { createAsyncThunk } from '@reduxjs/toolkit'
import api, { getErrorMessage } from '@/api/axiosInstance'

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null),
  )

export const fetchProducts = createAsyncThunk('products/fetchProducts', async (filters = {}, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/products', { params: cleanParams({ limit: 12, ...filters }) })
    return data
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const fetchProductById = createAsyncThunk('products/fetchProductById', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/products/${id}`)
    return data.data
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const fetchRecommendations = createAsyncThunk(
  'products/fetchRecommendations',
  async ({ productId = null, limit = 4 } = {}, { rejectWithValue }) => {
    try {
      const url = productId ? `/analytics/recommendations/${productId}` : '/analytics/recommendations'
      const { data } = await api.get(url, { params: { limit } })
      return {
        items: (data.data || []).map((entry) => ({ ...entry.product, reason: entry.reasons?.[0] })),
        engine: data.engine || 'local-rapidminer-style',
        personalized: Boolean(data.personalized),
        basedOn: data.basedOn || null,
      }
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const fetchPopular = createAsyncThunk('products/fetchPopular', async (limit = 4, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/analytics/popular', { params: { limit } })
    return (data.data || []).map((entry) => ({ ...entry.product, unitsSold: entry.unitsSold }))
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})
