import { createSlice } from '@reduxjs/toolkit'
import {
  fetchProducts,
  fetchProductById,
  fetchRecommendations,
  fetchPopular,
} from '@/redux/thunks/productThunks'

const initialState = {
  items: [],
  total: 0,
  page: 1,
  pages: 1,
  status: 'idle',
  error: null,
  currentRequestId: null,
  detail: { product: null, status: 'idle', error: null },
  recommendations: { items: [], engine: '', personalized: false, status: 'idle', error: null },
  popular: { items: [], status: 'idle', error: null },
}

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearProductError(state) {
      state.error = null
    },
    clearDetail(state) {
      state.detail = { product: null, status: 'idle', error: null }
    },
    clearRecommendations(state) {
      state.recommendations = { items: [], engine: '', personalized: false, status: 'idle', error: null }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state, action) => {
        state.status = 'loading'
        state.error = null
        state.currentRequestId = action.meta.requestId
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        // Ignore stale responses when filters change faster than the network.
        if (state.currentRequestId !== action.meta.requestId) return
        state.status = 'succeeded'
        state.items = action.payload.data || []
        state.total = action.payload.total || 0
        state.page = action.payload.page || 1
        state.pages = action.payload.pages || 1
        state.currentRequestId = null
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return
        state.status = 'failed'
        state.error = action.payload || 'Unable to load products.'
        state.currentRequestId = null
      })
      .addCase(fetchProductById.pending, (state) => {
        state.detail.status = 'loading'
        state.detail.error = null
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.detail.status = 'succeeded'
        state.detail.product = action.payload
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.detail.status = 'failed'
        state.detail.error = action.payload || 'Unable to load this product.'
      })
      .addCase(fetchRecommendations.pending, (state) => {
        state.recommendations.status = 'loading'
        state.recommendations.error = null
      })
      .addCase(fetchRecommendations.fulfilled, (state, action) => {
        state.recommendations.status = 'succeeded'
        state.recommendations.items = action.payload.items
        state.recommendations.engine = action.payload.engine
        state.recommendations.personalized = action.payload.personalized
      })
      .addCase(fetchRecommendations.rejected, (state, action) => {
        state.recommendations.status = 'failed'
        state.recommendations.error = action.payload || 'Recommendations are unavailable right now.'
      })
      .addCase(fetchPopular.pending, (state) => {
        state.popular.status = 'loading'
        state.popular.error = null
      })
      .addCase(fetchPopular.fulfilled, (state, action) => {
        state.popular.status = 'succeeded'
        state.popular.items = action.payload
      })
      .addCase(fetchPopular.rejected, (state, action) => {
        state.popular.status = 'failed'
        state.popular.error = action.payload || 'Unable to load popular products.'
      })
  },
})

export const { clearProductError, clearDetail, clearRecommendations } = productSlice.actions
export default productSlice.reducer
