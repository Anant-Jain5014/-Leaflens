import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2, History as HistoryIcon, Clock, LogIn } from 'lucide-react'
import { useAppData } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'
import Breadcrumbs from '../components/Breadcrumbs'
import { SkeletonLine } from '../components/Skeleton'

export default function History() {
  const { history, loadingHistory, removeHistoryEntry, clearHistory } = useAppData()
  const { user } = useAuth()
  const [query, setQuery] = useState('')

  const filtered = history.filter((h) => h.label.toLowerCase().includes(query.toLowerCase()))

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <LogIn size={28} className="mx-auto text-bark/50 dark:text-mist/30" />
        <p className="mt-3 font-display text-lg font-medium text-moss dark:text-parchment">
          Sign in to see your identification history
        </p>
        <Link to="/login" className="focus-ring mt-4 inline-block rounded-full bg-fern-600 px-5 py-2.5 text-sm font-semibold text-parchment hover:bg-fern-700">
          Sign in
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-12 md:px-8">
      <Breadcrumbs items={[{ label: 'History' }]} />
      <div className="flex items-center justify-between">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-spore">Log</span>
          <h1 className="mt-2 font-display text-3xl font-semibold text-moss dark:text-parchment">
            Identification History
          </h1>
        </div>
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="focus-ring rounded-full border border-spore/40 px-4 py-2 text-sm text-spore hover:bg-spore/5"
          >
            Clear all
          </button>
        )}
      </div>

      {history.length > 0 && (
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search history…"
          className="focus-ring mt-6 w-full max-w-sm rounded-full border border-bark/25 bg-white/70 px-5 py-2.5 text-sm dark:border-mist/20 dark:bg-moss-soft/70 dark:text-parchment"
        />
      )}

      {loadingHistory ? (
        <div className="mt-6 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonLine key={i} className="h-16 w-full rounded-lg" />)}
        </div>
      ) : filtered.length > 0 ? (
        <ul className="mt-6 divide-y divide-bark/15 dark:divide-mist/10">
          {filtered.map((h) => (
            <li key={h.id} className="flex items-center gap-4 py-4">
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-fern-50 dark:bg-moss-soft">
                <Clock size={18} className="text-fern-600 dark:text-chlorophyll" />
              </div>
              <div className="flex-1">
                {h.plantId ? (
                  <Link to={`/plant/${h.plantId}`} className="font-medium text-moss hover:underline dark:text-parchment">
                    {h.label}
                  </Link>
                ) : (
                  <p className="font-medium text-moss dark:text-parchment">{h.label}</p>
                )}
                <p className="flex items-center gap-1 text-xs text-moss/50 dark:text-mist/45">
                  {new Date(h.timestamp).toLocaleString()} · {Math.round(h.confidence * 100)}% confidence
                </p>
              </div>
              <button
                onClick={() => removeHistoryEntry(h.id)}
                aria-label="Delete entry"
                className="focus-ring rounded-full p-2 text-bark hover:text-spore dark:text-mist/50"
              >
                <Trash2 size={15} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-16 text-center">
          <HistoryIcon size={28} className="mx-auto text-bark/50 dark:text-mist/30" />
          <p className="mt-3 font-display text-lg font-medium text-moss dark:text-parchment">
            {history.length === 0 ? 'No identifications yet' : 'No matches'}
          </p>
          <p className="mt-1 text-sm text-moss/60 dark:text-mist/50">
            <Link to="/recognize" className="text-fern-700 underline dark:text-chlorophyll">
              Identify a plant
            </Link>{' '}
            to start building your log.
          </p>
        </div>
      )}
    </div>
  )
}
