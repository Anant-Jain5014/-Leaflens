import { useEffect, useState } from 'react'
import { SearchIcon, Mic } from 'lucide-react'
import { api } from '../lib/api'
import PlantCard from '../components/PlantCard'
import Breadcrumbs from '../components/Breadcrumbs'
import { SkeletonGrid } from '../components/Skeleton'

const FAMILIES = [
  'All', 'Asteraceae', 'Rosaceae', 'Asphodelaceae', 'Lamiaceae', 'Liliaceae', 'Poaceae', 'Rutaceae',
]

export default function Search() {
  const [query, setQuery] = useState('')
  const [family, setFamily] = useState('All')
  const [listening, setListening] = useState(false)
  const [loading, setLoading] = useState(true)
  const [results, setResults] = useState([])
  const [errorMsg, setErrorMsg] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setErrorMsg(null)
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (family !== 'All') params.set('family', family)

    const t = setTimeout(() => {
      api
        .get(`/api/plants/search?${params.toString()}`)
        .then((data) => {
          if (!cancelled) setResults(data.results)
        })
        .catch(() => {
          if (!cancelled) setErrorMsg('Could not reach the backend. Is it running?')
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    }, 250)

    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [query, family])

  function handleVoiceSearch() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('Voice search is not supported in this browser.')
      return
    }
    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    setListening(true)
    recognition.onresult = (e) => setQuery(e.results[0][0].transcript)
    recognition.onend = () => setListening(false)
    recognition.onerror = () => setListening(false)
    recognition.start()
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
      <Breadcrumbs items={[{ label: 'Search' }]} />
      <span className="font-mono text-xs uppercase tracking-[0.2em] text-spore">Catalogue</span>
      <h1 className="mt-2 font-display text-3xl font-semibold text-moss dark:text-parchment">
        Search Specimens
      </h1>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <SearchIcon size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-bark/60 dark:text-mist/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, scientific name, or family…"
            className="focus-ring w-full rounded-full border border-bark/25 bg-white/70 py-2.5 pl-10 pr-11 text-sm text-moss placeholder:text-moss/40 dark:border-mist/20 dark:bg-moss-soft/70 dark:text-parchment"
          />
          <button
            onClick={handleVoiceSearch}
            aria-label="Voice search"
            className={`focus-ring absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 ${
              listening ? 'animate-pulse text-spore' : 'text-bark hover:text-fern-700 dark:text-mist/60'
            }`}
          >
            <Mic size={15} />
          </button>
        </div>
        <select
          value={family}
          onChange={(e) => setFamily(e.target.value)}
          className="focus-ring rounded-full border border-bark/25 bg-white/70 px-4 py-2.5 text-sm text-moss dark:border-mist/20 dark:bg-moss-soft/70 dark:text-parchment"
        >
          {FAMILIES.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>

      {!loading && !errorMsg && (
        <p className="mt-4 text-sm text-moss/60 dark:text-mist/50">
          {results.length} specimen{results.length !== 1 ? 's' : ''} found
        </p>
      )}

      {loading ? (
        <div className="mt-6">
          <SkeletonGrid count={4} />
        </div>
      ) : errorMsg ? (
        <div className="mt-16 text-center">
          <SearchIcon size={28} className="mx-auto text-bark/50 dark:text-mist/30" />
          <p className="mt-3 font-display text-lg font-medium text-moss dark:text-parchment">{errorMsg}</p>
        </div>
      ) : results.length > 0 ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((p) => (
            <PlantCard key={p.id} plant={p} />
          ))}
        </div>
      ) : (
        <div className="mt-16 text-center">
          <SearchIcon size={28} className="mx-auto text-bark/50 dark:text-mist/30" />
          <p className="mt-3 font-display text-lg font-medium text-moss dark:text-parchment">
            No specimens match "{query}"
          </p>
          <p className="mt-1 text-sm text-moss/60 dark:text-mist/50">
            Try a different name, or browse by family instead.
          </p>
        </div>
      )}
    </div>
  )
}
