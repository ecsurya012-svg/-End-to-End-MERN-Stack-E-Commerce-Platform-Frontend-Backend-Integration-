import axios from 'axios'
import { API_URL, TOKEN_KEY, USER_KEY } from '@/utils/constants'

const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
})

// Attach the JWT to every request — one place instead of every component.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Normalise errors for the UI and clear an expired/invalid session exactly once.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    if (status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      window.dispatchEvent(new CustomEvent('ecart:auth-expired'))
    }
    error.friendlyMessage = getErrorMessage(error)
    return Promise.reject(error)
  },
)

export const getErrorMessage = (error) => {
  if (error?.code === 'ECONNABORTED') return 'The request timed out. Please try again.'
  if (!error?.response) return 'Cannot reach the server. Please make sure the backend is running.'
  return error.response.data?.message || error.message || 'Something went wrong. Please try again.'
}

export default api
