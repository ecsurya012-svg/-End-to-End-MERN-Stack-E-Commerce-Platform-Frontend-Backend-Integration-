import { createAsyncThunk } from '@reduxjs/toolkit'
import api, { getErrorMessage } from '@/api/axiosInstance'

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null),
  )

export const createOrder = createAsyncThunk('orders/createOrder', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/orders', payload)
    return data.data
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const fetchMyOrders = createAsyncThunk('orders/fetchMyOrders', async (params = {}, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/orders/my', { params: cleanParams(params) })
    return data
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const fetchOrderById = createAsyncThunk('orders/fetchOrderById', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/orders/${id}`)
    return data.data
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const cancelOrder = createAsyncThunk('orders/cancelOrder', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.patch(`/orders/${id}/cancel`)
    return data.data
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const fetchAllOrders = createAsyncThunk('orders/fetchAllOrders', async (params = {}, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/orders', { params: cleanParams(params) })
    return data
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const updateOrderStatus = createAsyncThunk(
  'orders/updateOrderStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/orders/${id}/status`, { status })
      return data.data
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const deleteOrder = createAsyncThunk('orders/deleteOrder', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/orders/${id}`)
    return id
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})
