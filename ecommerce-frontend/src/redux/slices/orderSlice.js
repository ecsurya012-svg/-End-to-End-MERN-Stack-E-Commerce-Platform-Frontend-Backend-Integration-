import { createSlice } from '@reduxjs/toolkit'
import {
  createOrder,
  fetchMyOrders,
  fetchOrderById,
  cancelOrder,
  fetchAllOrders,
  updateOrderStatus,
  deleteOrder,
} from '@/redux/thunks/orderThunks'

const initialState = {
  myOrders: [],
  myTotal: 0,
  myPage: 1,
  myPages: 1,
  myStatus: 'idle',
  myError: null,
  adminOrders: [],
  adminTotal: 0,
  adminPage: 1,
  adminPages: 1,
  adminStatus: 'idle',
  adminError: null,
  current: null,
  currentStatus: 'idle',
  currentError: null,
  actionStatus: 'idle',
  actionError: null,
}

const replaceOrder = (list, order) =>
  list.map((entry) => (entry._id === order._id ? { ...entry, ...order } : entry))

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearOrderError(state) {
      state.actionError = null
      state.myError = null
      state.adminError = null
    },
    clearCurrentOrder(state) {
      state.current = null
      state.currentStatus = 'idle'
      state.currentError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.actionStatus = 'loading'
        state.actionError = null
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded'
        state.current = action.payload
        state.myOrders = [action.payload, ...state.myOrders]
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.actionStatus = 'failed'
        state.actionError = action.payload || 'Unable to place your order.'
      })
      .addCase(fetchMyOrders.pending, (state) => {
        state.myStatus = 'loading'
        state.myError = null
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.myStatus = 'succeeded'
        state.myOrders = action.payload.data || []
        state.myTotal = action.payload.total || 0
        state.myPage = action.payload.page || 1
        state.myPages = action.payload.pages || 1
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.myStatus = 'failed'
        state.myError = action.payload || 'Unable to load your orders.'
      })
      .addCase(fetchAllOrders.pending, (state) => {
        state.adminStatus = 'loading'
        state.adminError = null
      })
      .addCase(fetchAllOrders.fulfilled, (state, action) => {
        state.adminStatus = 'succeeded'
        state.adminOrders = action.payload.data || []
        state.adminTotal = action.payload.total || 0
        state.adminPage = action.payload.page || 1
        state.adminPages = action.payload.pages || 1
      })
      .addCase(fetchAllOrders.rejected, (state, action) => {
        state.adminStatus = 'failed'
        state.adminError = action.payload || 'Unable to load orders.'
      })
      .addCase(fetchOrderById.pending, (state) => {
        state.currentStatus = 'loading'
        state.currentError = null
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.currentStatus = 'succeeded'
        state.current = action.payload
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.currentStatus = 'failed'
        state.currentError = action.payload || 'Unable to load this order.'
      })
      .addCase(cancelOrder.pending, (state) => {
        state.actionStatus = 'loading'
        state.actionError = null
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded'
        state.current = state.current?._id === action.payload._id ? { ...state.current, ...action.payload } : state.current
        state.myOrders = replaceOrder(state.myOrders, action.payload)
        state.adminOrders = replaceOrder(state.adminOrders, action.payload)
      })
      .addCase(cancelOrder.rejected, (state, action) => {
        state.actionStatus = 'failed'
        state.actionError = action.payload || 'Unable to cancel this order.'
      })
      .addCase(updateOrderStatus.pending, (state) => {
        state.actionStatus = 'loading'
        state.actionError = null
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded'
        state.adminOrders = replaceOrder(state.adminOrders, action.payload)
        state.myOrders = replaceOrder(state.myOrders, action.payload)
        if (state.current?._id === action.payload._id) state.current = action.payload
      })
      .addCase(updateOrderStatus.rejected, (state, action) => {
        state.actionStatus = 'failed'
        state.actionError = action.payload || 'Unable to update the order status.'
      })
      .addCase(deleteOrder.pending, (state) => {
        state.actionStatus = 'loading'
        state.actionError = null
      })
      .addCase(deleteOrder.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded'
        state.adminOrders = state.adminOrders.filter((order) => order._id !== action.payload)
        state.adminTotal = Math.max(0, state.adminTotal - 1)
      })
      .addCase(deleteOrder.rejected, (state, action) => {
        state.actionStatus = 'failed'
        state.actionError = action.payload || 'Unable to delete this order.'
      })
  },
})

export const { clearOrderError, clearCurrentOrder } = orderSlice.actions
export default orderSlice.reducer
