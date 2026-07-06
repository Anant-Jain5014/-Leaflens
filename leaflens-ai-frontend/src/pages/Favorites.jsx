import { useState } from 'react'
import { HeartOff, LogIn } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppData } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'
import PlantCard from '../components/PlantCard'
import Breadcrumbs from '../components/Breadcrumbs'
import { SkeletonGrid } from '../components/Skeleton'

export default function Favorites() {
  const { favorites, loadingFavorites } = useAppData()
  const { user } = useAuth()
  const [query, setQuery] = useState('')

  const filtered = favorites.filter((p) => p.commonName.toLowerCase().includes(query.toLowerCase()))

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <LogIn size={28} className="mx-auto text-bark/50 dark:text-mist/30" />
        <p className="mt-3 font-display text-lg font-medium text-moss dark:text-parchment">
          Sign in to see your favorites
        </p>
        <Link to="/login" className="focus-ring mt-4 inline-block rounded-full bg-fern-600 px-5 py-2.5 text-sm font-semibold text-parchment hover:bg-fern-700">
          Sign in
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
      <Breadcrumbs items={[{ label: 'Favorites' }]} />
      <span className="font-mono text-xs uppercase tracking-[0.2em] text-spore">Your Collection</span>
      <h1 className="mt-2 font-display text-3xl font-semibold text-moss dark:text-parchment">
        Favorites
      </h1>

      {favorites.length > 0 && (
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your favorites…"
          className="focus-ring mt-6 w-full max-w-sm rounded-full border border-bark/25 bg-white/70 px-5 py-2.5 text-sm dark:border-mist/20 dark:bg-moss-soft/70 dark:text-parchment"
        />
      )}

      {loadingFavorites ? (
        <div className="mt-6"><SkeletonGrid count={4} /></div>
      ) : filtered.length > 0 ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((p) => <PlantCard key={p.id} plant={p} />)}
        </div>
      ) : (
        <div className="mt-16 text-center">
          <HeartOff size={28} className="mx-auto text-bark/50 dark:text-mist/30" />
          <p className="mt-3 font-display text-lg font-medium text-moss dark:text-parchment">
            {favorites.length === 0 ? 'No favorites yet' : 'No matches'}
          </p>
          <p className="mt-1 text-sm text-moss/60 dark:text-mist/50">
            Tap the heart on any specimen to save it here.
          </p>
        </div>
      )}
    </div>
  )
}
