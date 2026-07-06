import { createContext, useContext, useEffect, useState } from 'react'
import { api, ApiError } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const { accessToken } = api.getTokens()
    if (!accessToken) {
      setLoading(false)
      return
    }
    api
      .get('/api/users/profile')
      .then((data) => setUser(data.user))
      .catch(() => api.clearTokens())
      .finally(() => setLoading(false))
  }, [])

  async function register({ name, email, password }) {
    try {
      const data = await api.post('/api/auth/register', { name, email, password }, { auth: false })
      api.setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken })
      setUser(data.user)
      return data.user
    } catch (err) {
      throw new Error(err instanceof ApiError ? err.message : 'Registration failed.')
    }
  }

  async function login({ email, password }) {
    try {
      const data = await api.post('/api/auth/login', { email, password }, { auth: false })
      api.setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken })
      setUser(data.user)
      return data.user
    } catch (err) {
      throw new Error(err instanceof ApiError ? err.message : 'Login failed.')
    }
  }

  async function loginWithGoogle(googleIdToken) {
    // Requires a real Google ID token from a Google Sign-In button/SDK on the client,
    // and GOOGLE_CLIENT_ID configured on the backend. See backend README for setup.
    try {
      const data = await api.post('/api/auth/google-login', { token: googleIdToken }, { auth: false })
      api.setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken })
      setUser(data.user)
      return data.user
    } catch (err) {
      throw new Error(err instanceof ApiError ? err.message : 'Google sign-in failed.')
    }
  }

  async function logout() {
    try {
      await api.post('/api/auth/logout')
    } catch {
      // best-effort; clear local session regardless
    }
    api.clearTokens()
    setUser(null)
  }

  async function updateProfile(patch) {
    const data = await api.put('/api/users/profile', patch)
    setUser(data.user)
    return data.user
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, register, login, loginWithGoogle, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
