import { useState } from 'react'
import { Leaf, Check } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useAppData } from '../context/AppDataContext'
import { api } from '../lib/api'
import Breadcrumbs from '../components/Breadcrumbs'

export default function Profile() {
  const { user, updateProfile } = useAuth()
  const { dark, toggle } = useTheme()
  const { favorites, history } = useAppData()
  const [name, setName] = useState(user?.name ?? '')
  const [language, setLanguage] = useState(user?.language === 'hi' ? 'हिंदी (Hindi)' : 'English')
  const [saved, setSaved] = useState(false)

  async function handleSave(e) {
    e.preventDefault()
    await updateProfile({ name })
    await api.put('/api/users/settings', { language: language.startsWith('हिंदी') ? 'hi' : 'en' })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-12 md:px-8">
      <Breadcrumbs items={[{ label: 'Profile' }]} />
      <span className="font-mono text-xs uppercase tracking-[0.2em] text-spore">Account</span>
      <h1 className="mt-2 font-display text-3xl font-semibold text-moss dark:text-parchment">Profile</h1>

      <div className="mt-8 flex items-center gap-4">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-fern-100 dark:bg-moss-soft">
          <Leaf size={24} className="text-fern-600 dark:text-chlorophyll" />
        </div>
        <div>
          <p className="font-display text-lg font-semibold text-moss dark:text-parchment">{user?.name}</p>
          <p className="text-sm text-moss/60 dark:text-mist/50">{user?.email}</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-bark/15 bg-white/50 p-4 text-center dark:border-mist/10 dark:bg-moss-soft/50">
          <p className="font-display text-2xl font-semibold text-fern-700 dark:text-chlorophyll">{favorites.length}</p>
          <p className="text-xs text-moss/60 dark:text-mist/50">Favorites saved</p>
        </div>
        <div className="rounded-xl border border-bark/15 bg-white/50 p-4 text-center dark:border-mist/10 dark:bg-moss-soft/50">
          <p className="font-display text-2xl font-semibold text-fern-700 dark:text-chlorophyll">{history.length}</p>
          <p className="text-xs text-moss/60 dark:text-mist/50">Identifications made</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="mt-10 space-y-4">
        <h2 className="font-display text-lg font-semibold text-moss dark:text-parchment">Preferences</h2>
        <div>
          <label className="text-xs font-medium uppercase tracking-wide text-bark dark:text-mist/50">Display name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="focus-ring mt-1 w-full rounded-lg border border-bark/25 bg-white/70 px-4 py-2.5 text-sm dark:border-mist/20 dark:bg-moss-soft/70 dark:text-parchment"
          />
        </div>

        <div>
          <label className="text-xs font-medium uppercase tracking-wide text-bark dark:text-mist/50">Language</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="focus-ring mt-1 w-full rounded-lg border border-bark/25 bg-white/70 px-4 py-2.5 text-sm dark:border-mist/20 dark:bg-moss-soft/70 dark:text-parchment"
          >
            <option>English</option>
            <option>हिंदी (Hindi)</option>
          </select>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-bark/15 px-4 py-3 dark:border-mist/10">
          <div>
            <p className="text-sm font-medium text-moss dark:text-parchment">Dark mode</p>
            <p className="text-xs text-moss/50 dark:text-mist/45">Toggle the app's color theme</p>
          </div>
          <button
            type="button"
            onClick={toggle}
            className={`focus-ring h-6 w-11 rounded-full transition-colors ${dark ? 'bg-fern-600' : 'bg-bark/25'}`}
          >
            <span className={`block h-5 w-5 translate-x-0.5 rounded-full bg-white transition-transform ${dark ? 'translate-x-5' : ''}`} />
          </button>
        </div>

        <button
          type="submit"
          className="focus-ring rounded-full bg-fern-600 px-5 py-2.5 text-sm font-semibold text-parchment hover:bg-fern-700"
        >
          Save changes
        </button>
        {saved && (
          <span className="ml-3 inline-flex items-center gap-1 text-sm text-fern-700 dark:text-chlorophyll">
            <Check size={14} /> Saved
          </span>
        )}
      </form>
    </div>
  )
}
