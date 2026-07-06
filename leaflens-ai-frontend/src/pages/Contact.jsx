import { useState } from 'react'
import { Sprout, Mail, AtSign, Camera } from 'lucide-react'
import { api, ApiError } from '../lib/api'
import Breadcrumbs from '../components/Breadcrumbs'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await api.post('/api/feedback', form, { auth: true })
      setSent(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send your message. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-12 md:px-8">
      <Breadcrumbs items={[{ label: 'Contact' }]} />
      <span className="font-mono text-xs uppercase tracking-[0.2em] text-spore">Get in touch</span>
      <h1 className="mt-2 font-display text-3xl font-semibold text-moss dark:text-parchment">Contact</h1>
      <p className="mt-2 text-moss/70 dark:text-mist/60">
        Questions, feedback, or a misidentified specimen to report — we'd like to hear about it.
      </p>

      {sent ? (
        <div className="glass mt-8 rounded-xl border border-fern-600/30 p-6 text-center">
          <Sprout size={26} className="mx-auto text-fern-600 dark:text-chlorophyll" />
          <p className="mt-2 font-display font-semibold text-moss dark:text-parchment">Message sent</p>
          <p className="mt-1 text-sm text-moss/60 dark:text-mist/50">We'll get back to you shortly.</p>
        </div>
      ) : (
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
            <label className="text-xs font-medium uppercase tracking-wide text-bark dark:text-mist/50">Message</label>
            <textarea
              required
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="focus-ring mt-1 w-full rounded-lg border border-bark/25 bg-white/70 px-4 py-2.5 text-sm dark:border-mist/20 dark:bg-moss-soft/70 dark:text-parchment"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="focus-ring rounded-full bg-fern-600 px-5 py-2.5 text-sm font-semibold text-parchment hover:bg-fern-700 disabled:opacity-60"
          >
            {submitting ? 'Sending…' : 'Send message'}
          </button>
        </form>
      )}

      <div className="mt-10 flex gap-5 border-t border-bark/15 pt-6 text-sm text-moss/60 dark:border-mist/10 dark:text-mist/50">
        <span className="flex items-center gap-1.5"><Mail size={14} /> hello@leaflens.app</span>
        <span className="flex items-center gap-1.5"><AtSign size={14} /> @leaflensai</span>
        <span className="flex items-center gap-1.5"><Camera size={14} /> @leaflens.ai</span>
      </div>
    </div>
  )
}
