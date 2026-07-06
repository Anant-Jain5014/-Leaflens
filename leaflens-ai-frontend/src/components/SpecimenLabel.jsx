import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { useAppData } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'

export default function SpecimenLabel({ plant, rawLabel, confidence }) {
  const { isFavorite, toggleFavorite } = useAppData()
  const { user } = useAuth()
  const pct = Math.round(confidence * 100)
  const isFav = plant ? isFavorite(plant.id) : false

  return (
    <motion.div
      initial={{ y: 12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="glass w-full max-w-md rounded-xl border border-bark/25 p-5 font-mono shadow-lg dark:border-mist/20"
    >
      <div className="flex items-center justify-between border-b border-dashed border-bark/30 pb-3 dark:border-mist/20">
        <span className="text-[10px] uppercase tracking-widest text-bark dark:text-mist/50">
          Field Label
        </span>
        <span className="text-[10px] uppercase tracking-widest text-bark dark:text-mist/50">
          {plant ? `No. ${plant.specimenNo}` : 'Unregistered'}
        </span>
      </div>

      <div className="py-3">
        <p className="font-display text-xl font-semibold text-moss dark:text-parchment">
          {plant ? plant.commonName : rawLabel}
        </p>
        {plant && (
          <p className="text-sm italic text-fern-700 dark:text-chlorophyll">{plant.scientificName}</p>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between text-xs text-bark dark:text-mist/50">
          <span>Confidence</span>
          <span>{pct}%</span>
        </div>
        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-bark/10 dark:bg-mist/10">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full rounded-full bg-chlorophyll"
          />
        </div>
      </div>

      {!plant && (
        <p className="mt-3 text-xs text-bark/80 dark:text-mist/50">
          This specimen isn't yet in the LeafLens catalogue. The model's closest guess was "{rawLabel}"
          — try another angle or lighting for a clearer match.
        </p>
      )}

      {plant && (
        <div className="mt-3 flex gap-2 border-t border-dashed border-bark/30 pt-3 dark:border-mist/20">
          <Link
            to={`/plant/${plant.id}`}
            className="focus-ring flex-1 rounded-full bg-fern-600 py-2 text-center text-xs font-semibold text-parchment hover:bg-fern-700"
          >
            View specimen sheet
          </Link>
          {user && (
            <button
              onClick={() => toggleFavorite(plant.id)}
              className="focus-ring rounded-full border border-fern-600/40 px-3 text-xs text-fern-700 hover:bg-fern-50 dark:text-chlorophyll dark:hover:bg-moss"
            >
              <Heart size={13} fill={isFav ? '#4C7A46' : 'none'} />
            </button>
          )}
        </div>
      )}
    </motion.div>
  )
}
