import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from './AuthContext'

const AppDataContext = createContext(null)

export function AppDataProvider({ children }) {
  const { user } = useAuth()
  const [favorites, setFavorites] = useState([]) // array of plant objects
  const [history, setHistory] = useState([])
  const [loadingFavorites, setLoadingFavorites] = useState(false)
  const [loadingHistory, setLoadingHistory] = useState(false)

  const refreshFavorites = useCallback(async () => {
    if (!user) {
      setFavorites([])
      return
    }
    setLoadingFavorites(true)
    try {
      const data = await api.get('/api/users/favorites')
      setFavorites(data.favorites.map((f) => f.plant))
    } finally {
      setLoadingFavorites(false)
    }
  }, [user])

  const refreshHistory = useCallback(async () => {
    if (!user) {
      setHistory([])
      return
    }
    setLoadingHistory(true)
    try {
      const data = await api.get('/api/users/history')
      setHistory(data.history)
    } finally {
      setLoadingHistory(false)
    }
  }, [user])

  useEffect(() => {
    refreshFavorites()
    refreshHistory()
  }, [refreshFavorites, refreshHistory])

  async function toggleFavorite(plantId) {
    if (!user) return
    const isFav = favorites.some((p) => p.id === plantId)
    if (isFav) {
      await api.del(`/api/users/favorites/${plantId}`)
    } else {
      await api.post('/api/users/favorites', { plantId })
    }
    refreshFavorites()
  }

  function isFavorite(plantId) {
    return favorites.some((p) => p.id === plantId)
  }

  async function removeHistoryEntry(id) {
    await api.del(`/api/users/history/${id}`)
    refreshHistory()
  }

  async function clearHistory() {
    await api.del('/api/users/history')
    refreshHistory()
  }

  return (
    <AppDataContext.Provider
      value={{
        favorites,
        favoriteIds: favorites.map((p) => p.id),
        isFavorite,
        toggleFavorite,
        loadingFavorites,
        history,
        loadingHistory,
        removeHistoryEntry,
        clearHistory,
        refreshHistory,
      }}
    >
      {children}
    </AppDataContext.Provider>
  )
}

export function useAppData() {
  const ctx = useContext(AppDataContext)
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider')
  return ctx
}
