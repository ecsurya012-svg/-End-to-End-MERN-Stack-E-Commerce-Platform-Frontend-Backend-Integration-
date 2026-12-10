import { createAsyncThunk } from '@reduxjs/toolkit'
import api, { getErrorMessage } from '@/api/axiosInstance'
import { TOKEN_KEY, USER_KEY } from '@/utils/constants'

const persistSession = ({ token, user }) => {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
}

const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export const loginUser = createAsyncThunk('auth/loginUser', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', credentials)
    persistSession(data)
    return data
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const registerUser = createAsyncThunk('auth/registerUser', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', payload)
    persistSession(data)
    return data
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const loadMe = createAsyncThunk('auth/loadMe', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/auth/me')
    if (data.user) localStorage.setItem(USER_KEY, JSON.stringify(data.user))
    return data.user
  } catch (error) {
    return rejectWithValue({ message: getErrorMessage(error), status: error.response?.status })
  }
})

export const updateProfile = createAsyncThunk('auth/updateProfile', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.put('/users/profile/me', payload)
    persistSession(data)
    return data
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  try {
    await api.post('/auth/logout')
  } catch {
    // Stateless JWT — logging out client-side always succeeds even if the API is unreachable.
  } finally {
    clearSession()
  }
  return true
})

export { clearSession }
