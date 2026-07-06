// Thin REST client for the LeafLens Flask backend (SRS Chapter 9).
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

function getTokens() {
  try {
    return JSON.parse(localStorage.getItem('leaflens-tokens')) || {}
  } catch {
    return {}
  }
}

function setTokens(tokens) {
  localStorage.setItem('leaflens-tokens', JSON.stringify(tokens))
}

export function clearTokens() {
  localStorage.removeItem('leaflens-tokens')
}

class ApiError extends Error {
  constructor(message, status, code, errors) {
    super(message)
    this.status = status
    this.code = code
    this.errors = errors
  }
}

async function request(path, { method = 'GET', body, isForm = false, auth = true, retry = true } = {}) {
  const { accessToken } = getTokens()
  const headers = {}
  if (!isForm) headers['Content-Type'] = 'application/json'
  if (auth && accessToken) headers['Authorization'] = `Bearer ${accessToken}`

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  })

  let json = null
  try {
    json = await res.json()
  } catch {
    // no body
  }

  if (res.status === 401 && json?.code === 'TOKEN_EXPIRED' && retry) {
    const refreshed = await tryRefresh()
    if (refreshed) return request(path, { method, body, isForm, auth, retry: false })
  }

  if (!res.ok || json?.success === false) {
    throw new ApiError(json?.message || 'Request failed', res.status, json?.code, json?.errors)
  }
  return json?.data
}

async function tryRefresh() {
  const { refreshToken } = getTokens()
  if (!refreshToken) return false
  try {
    const res = await fetch(`${API_BASE}/api/auth/refresh`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${refreshToken}` },
    })
    const json = await res.json()
    if (!res.ok) return false
    setTokens({ ...getTokens(), accessToken: json.data.accessToken })
    return true
  } catch {
    return false
  }
}

export const api = {
  get: (path, opts) => request(path, { ...opts, method: 'GET' }),
  post: (path, body, opts) => request(path, { ...opts, method: 'POST', body }),
  put: (path, body, opts) => request(path, { ...opts, method: 'PUT', body }),
  del: (path, opts) => request(path, { ...opts, method: 'DELETE' }),
  postForm: (path, formData, opts) => request(path, { ...opts, method: 'POST', body: formData, isForm: true }),
  setTokens,
  getTokens,
  clearTokens,
}

export { ApiError }
