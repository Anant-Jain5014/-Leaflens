import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { useAppData } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'

export default function PlantCard({ plant }) {
  const { isFavorite, toggleFavorite } = useAppData()
  const { user } = useAuth()
  const isFav = isFavorite(plant.id)

  function handleFavoriteClick(e) {
    e.preventDefault()
    if (!user) return
    toggleFavorite(plant.id)
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="glass group relative overflow-hidden rounded-xl border border-bark/15 shadow-sm hover:shadow-md dark:border-mist/10"
    >
      {user && (
        <button
          onClick={handleFavoriteClick}
          aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
          className="focus-ring absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-parchment/90 shadow dark:bg-moss/90"
        >
          <Heart size={15} fill={isFav ? '#A85A2E' : 'none'} className={isFav ? 'text-spore' : 'text-bark dark:text-mist/60'} />
        </button>
      )}
      <Link to={`/plant/${plant.id}`}>
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={plant.image}
            alt={plant.commonName}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 rounded-full bg-moss/80 px-2 py-0.5 font-mono text-[10px] tracking-widest text-parchment">
            No. {plant.specimenNo}
          </span>
        </div>
        <div className="p-4">
          <p className="font-display text-base font-semibold text-moss dark:text-parchment">
            {plant.commonName}
          </p>
          <p className="font-mono text-xs italic text-bark dark:text-mist/60">
            {plant.scientificName}
          </p>
          <p className="mt-2 text-xs uppercase tracking-wide text-fern-600 dark:text-chlorophyll">
            {plant.family}
          </p>
        </div>
      </Link>
    </motion.div>
  )
}
