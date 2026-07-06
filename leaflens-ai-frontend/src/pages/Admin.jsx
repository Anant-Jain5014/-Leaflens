import { useEffect, useState } from 'react'
import { BarChart3, Leaf, Users, MessageSquare } from 'lucide-react'
import { api, ApiError } from '../lib/api'
import Breadcrumbs from '../components/Breadcrumbs'
import { SkeletonLine } from '../components/Skeleton'

const TABS = [
  { id: 'Analytics', icon: BarChart3 },
  { id: 'Plants', icon: Leaf },
  { id: 'Users', icon: Users },
  { id: 'Feedback', icon: MessageSquare },
]

export default function Admin() {
  const [tab, setTab] = useState('Analytics')
  const [analytics, setAnalytics] = useState(null)
  const [plants, setPlants] = useState([])
  const [users, setUsers] = useState([])
  const [feedback, setFeedback] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    const load = {
      Analytics: () => api.get('/api/admin/analytics').then(setAnalytics),
      Plants: () => api.get('/api/plants/search').then((d) => setPlants(d.results)),
      Users: () => api.get('/api/admin/users').then((d) => setUsers(d.users)),
      Feedback: () => api.get('/api/admin/feedback').then((d) => setFeedback(d.feedback)),
    }[tab]

    load()
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Could not load this section.'))
      .finally(() => setLoading(false))
  }, [tab])

  async function setUserStatus(userId, status) {
    await api.put(`/api/admin/users/${userId}/status`, { status })
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status } : u)))
  }

  async function deleteUser(userId) {
    await api.del(`/api/admin/users/${userId}`)
    setUsers((prev) => prev.filter((u) => u.id !== userId))
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 md:px-8">
      <Breadcrumbs items={[{ label: 'Admin' }]} />
      <span className="font-mono text-xs uppercase tracking-[0.2em] text-spore">Admin</span>
      <h1 className="mt-2 font-display text-3xl font-semibold text-moss dark:text-parchment">Dashboard</h1>

      <div className="mt-6 flex flex-col gap-6 md:flex-row">
        <aside className="glass flex gap-1 overflow-x-auto rounded-xl border border-bark/15 p-2 dark:border-mist/10 md:w-52 md:flex-col md:overflow-visible">
          {TABS.map(({ id, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`focus-ring flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                tab === id
                  ? 'bg-fern-600 text-parchment'
                  : 'text-moss/70 hover:bg-fern-50 dark:text-mist/60 dark:hover:bg-moss-soft'
              }`}
            >
              <Icon size={15} /> {id}
            </button>
          ))}
        </aside>

        <div className="flex-1">
          {loading && (
            <div className="space-y-3">
              <SkeletonLine className="h-20 w-full rounded-xl" />
              <SkeletonLine className="h-20 w-full rounded-xl" />
            </div>
          )}

          {!loading && error && (
            <p className="rounded-xl border border-spore/30 bg-spore/5 p-4 text-sm text-spore">{error}</p>
          )}

          {!loading && !error && tab === 'Analytics' && analytics && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total users', value: String(analytics.totalUsers) },
                { label: 'Predictions today', value: String(analytics.predictionsToday) },
                { label: 'Species catalogued', value: String(analytics.speciesCatalogued) },
              ].map((s) => (
                <div key={s.label} className="glass rounded-xl border border-bark/15 p-5 dark:border-mist/10">
                  <p className="font-display text-2xl font-semibold text-fern-700 dark:text-chlorophyll">{s.value}</p>
                  <p className="mt-1 text-xs uppercase tracking-wide text-moss/60 dark:text-mist/50">{s.label}</p>
                </div>
              ))}
              <div className="glass sm:col-span-2 lg:col-span-4 rounded-xl border border-bark/15 p-5 dark:border-mist/10">
                <p className="font-mono text-[10px] uppercase tracking-widest text-bark dark:text-mist/50">Most searched specimens</p>
                {analytics.topSpecimens.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {analytics.topSpecimens.map((s, i) => (
                      <li key={s.name} className="flex items-center justify-between text-sm">
                        <span>{i + 1}. {s.name}</span>
                        <span className="font-mono text-moss/50 dark:text-mist/40">{s.views} views</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-moss/50 dark:text-mist/45">No identifications logged yet.</p>
                )}
              </div>
            </div>
          )}

          {!loading && !error && tab === 'Plants' && (
            <div className="overflow-x-auto rounded-xl border border-bark/15 dark:border-mist/10">
              <table className="w-full text-left text-sm">
                <thead className="bg-fern-50 text-xs uppercase tracking-wide text-bark dark:bg-moss-soft dark:text-mist/50">
                  <tr>
                    <th className="px-4 py-3">Specimen</th>
                    <th className="px-4 py-3">Scientific name</th>
                    <th className="px-4 py-3">Family</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-bark/10 dark:divide-mist/10">
                  {plants.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-medium">{p.commonName}</td>
                      <td className="px-4 py-3 italic text-moss/60 dark:text-mist/50">{p.scientificName}</td>
                      <td className="px-4 py-3">{p.family}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && !error && tab === 'Users' && (
            <div className="overflow-x-auto rounded-xl border border-bark/15 dark:border-mist/10">
              <table className="w-full text-left text-sm">
                <thead className="bg-fern-50 text-xs uppercase tracking-wide text-bark dark:bg-moss-soft dark:text-mist/50">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Joined</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-bark/10 dark:divide-mist/10">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3 font-medium">{u.name}</td>
                      <td className="px-4 py-3 text-moss/60 dark:text-mist/50">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2 py-0.5 text-xs ${u.status === 'active' ? 'bg-fern-100 text-fern-700 dark:bg-moss-soft dark:text-chlorophyll' : 'bg-spore/10 text-spore'}`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-moss/60 dark:text-mist/50">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => setUserStatus(u.id, u.status === 'active' ? 'suspended' : 'active')}
                          className="text-fern-700 hover:underline dark:text-chlorophyll"
                        >
                          {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                        </button>
                        <button onClick={() => deleteUser(u.id)} className="text-spore hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && !error && tab === 'Feedback' && (
            <div className="space-y-3">
              {feedback.length > 0 ? feedback.map((f) => (
                <div key={f.id} className="glass rounded-xl border border-bark/15 p-4 dark:border-mist/10">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-moss dark:text-parchment">{f.name}</p>
                    {f.rating && (
                      <span className="text-chlorophyll">{'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)}</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-moss/70 dark:text-mist/60">{f.message}</p>
                </div>
              )) : (
                <p className="text-sm text-moss/50 dark:text-mist/45">No feedback submitted yet.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
