import { Link } from 'react-router-dom'
import { Leaf } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-5 text-center">
      <Leaf size={36} className="text-bark/50 dark:text-mist/30" />
      <h1 className="mt-4 font-display text-2xl font-semibold text-moss dark:text-parchment">
        This specimen has fallen off the sheet
      </h1>
      <p className="mt-2 text-sm text-moss/60 dark:text-mist/50">
        The page you're looking for doesn't exist.
      </p>
      <Link to="/" className="focus-ring mt-6 rounded-full bg-fern-600 px-5 py-2.5 text-sm font-semibold text-parchment hover:bg-fern-700">
        Back to Home
      </Link>
    </div>
  )
}
