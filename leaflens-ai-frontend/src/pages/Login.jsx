import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const user = await login(form)
      navigate(user.role === 'admin' ? '/admin' : '/')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-5 py-12">
      <span className="text-center font-mono text-xs uppercase tracking-[0.2em] text-spore">Welcome back</span>
      <h1 className="mt-2 text-center font-display text-3xl font-semibold text-moss dark:text-parchment">
        Sign in to LeafLens
      </h1>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        {error && <p className="rounded-lg bg-spore/10 px-3 py-2 text-sm text-spore">{error}</p>}
        <div>
          <label className="text-xs font-medium uppercase tracking-wide text-bark dark:text-mist/50">Email</label>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="focus-ring mt-1 w-full rounded-lg border border-bark/25 bg-white/70 px-4 py-2.5 text-sm dark:border-mist/20 dark:bg-moss-soft/70 dark:text-parchment"
          />
        </div>
        <div>
          <label className="text-xs font-medium uppercase tracking-wide text-bark dark:text-mist/50">Password</label>
          <input
            required
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="focus-ring mt-1 w-full rounded-lg border border-bark/25 bg-white/70 px-4 py-2.5 text-sm dark:border-mist/20 dark:bg-moss-soft/70 dark:text-parchment"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="focus-ring w-full rounded-full bg-fern-600 py-2.5 text-sm font-semibold text-parchment hover:bg-fern-700 disabled:opacity-60"
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-moss/50 dark:text-mist/45">
        Demo admin: admin@leaflens.app / admin12345 (seeded on the backend)
      </p>

      <p className="mt-6 text-center text-sm text-moss/60 dark:text-mist/55">
        New here?{' '}
        <Link to="/register" className="font-medium text-fern-700 hover:underline dark:text-chlorophyll">
          Create an account
        </Link>
      </p>
    </div>
  )
}
