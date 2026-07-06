import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!EMAIL_RE.test(form.email)) {
      setError('Please enter a valid email address.')
      return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      await register(form)
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-5 py-12">
      <span className="text-center font-mono text-xs uppercase tracking-[0.2em] text-spore">Join the field</span>
      <h1 className="mt-2 text-center font-display text-3xl font-semibold text-moss dark:text-parchment">
        Create your account
      </h1>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        {error && <p className="rounded-lg bg-spore/10 px-3 py-2 text-sm text-spore">{error}</p>}
        <div>
          <label className="text-xs font-medium uppercase tracking-wide text-bark dark:text-mist/50">Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="focus-ring mt-1 w-full rounded-lg border border-bark/25 bg-white/70 px-4 py-2.5 text-sm dark:border-mist/20 dark:bg-moss-soft/70 dark:text-parchment"
          />
        </div>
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
        <div>
          <label className="text-xs font-medium uppercase tracking-wide text-bark dark:text-mist/50">Confirm password</label>
          <input
            required
            type="password"
            value={form.confirm}
            onChange={(e) => setForm({ ...form, confirm: e.target.value })}
            className="focus-ring mt-1 w-full rounded-lg border border-bark/25 bg-white/70 px-4 py-2.5 text-sm dark:border-mist/20 dark:bg-moss-soft/70 dark:text-parchment"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="focus-ring w-full rounded-full bg-fern-600 py-2.5 text-sm font-semibold text-parchment hover:bg-fern-700 disabled:opacity-60"
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-moss/60 dark:text-mist/55">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-fern-700 hover:underline dark:text-chlorophyll">
          Sign in
        </Link>
      </p>
    </div>
  )
}
