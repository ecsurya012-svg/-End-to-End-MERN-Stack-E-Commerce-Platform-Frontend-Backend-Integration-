import { createSlice } from '@reduxjs/toolkit'
import { loginUser, registerUser, loadMe, updateProfile, logoutUser } from '@/redux/thunks/authThunks'
import { TOKEN_KEY, USER_KEY } from '@/utils/constants'

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const initialState = {
  user: readStoredUser(),
  token: localStorage.getItem(TOKEN_KEY) || null,
  status: 'idle',
  error: null,
  initialized: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null
    },
    markInitialized(state) {
      state.initialized = true
    },
    clearAuth(state) {
      state.user = null
      state.token = null
      state.status = 'idle'
      state.error = null
      state.initialized = true
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload.user
        state.token = action.payload.token
        state.initialized = true
        state.error = null
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || 'Unable to sign in.'
      })
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload.user
        state.token = action.payload.token
        state.initialized = true
        state.error = null
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || 'Unable to create your account.'
      })
      .addCase(loadMe.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(loadMe.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload
        state.initialized = true
        state.error = null
      })
      .addCase(loadMe.rejected, (state, action) => {
        state.initialized = true
        state.status = 'idle'
        // 401 means the token is invalid/expired: clear the session.
        // A network error keeps the cached user so the UI stays usable.
        if (action.payload?.status === 401) {
          state.user = null
          state.token = null
          localStorage.removeItem(TOKEN_KEY)
          localStorage.removeItem(USER_KEY)
        }
      })
      .addCase(updateProfile.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload.user
        if (action.payload.token) state.token = action.payload.token
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || 'Unable to update your profile.'
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null
        state.token = null
        state.status = 'idle'
        state.error = null
        state.initialized = true
      })
  },
})

export const { clearAuthError, markInitialized, clearAuth } = authSlice.actions
export default authSlice.reducer
