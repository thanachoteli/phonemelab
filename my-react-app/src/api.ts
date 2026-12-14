// const API_URL =
//   import.meta.env.VITE_API_URL ??
//   (import.meta.env.DEV ? 'http://localhost:8000' : 'https://phonemelab.onrender.com')

const API_URL =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.DEV ? 'http://localhost:8000' : 'https://phonemelab.onrender.com')

const TOKEN_KEY = 'token'
export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (t: string) => localStorage.setItem(TOKEN_KEY, t)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
    if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    const detail = err.detail
    throw new Error(typeof detail === 'string' ? detail : 'Please check your input')
  }
  return res.status === 204 ? (undefined as T) : res.json()
}

export type User = { id: number; email: string }

export const register = (email: string, password: string) =>
  request<User>('/api/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) })

export const login = (email: string, password: string) =>
  request<{ access_token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })

export const getMe = () => request<User>('/api/auth/me')

// export const convertG2P = async (text: string) =>
//   (await request<{ phonemes: string }>('/api/convert', {
//     method: 'POST',
//     body: JSON.stringify({ text }),
//   })).phonemes

export async function convertG2P(text: string): Promise<string> {
  const res = await fetch(`${API_URL}/api/convert`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  if (!res.ok) throw new Error('Conversion failed')
  const data = await res.json()
  return data.phonemes
}