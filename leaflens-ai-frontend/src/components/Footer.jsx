import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-bark/15 bg-parchment-dark/40 dark:border-mist/10 dark:bg-moss-soft/40">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-4 md:px-8">
        <div>
          <p className="font-display text-lg font-semibold text-fern-700 dark:text-chlorophyll">
            LeafLens AI
          </p>
          <p className="mt-2 max-w-xs text-sm text-moss/70 dark:text-mist/60">
            A field guide reimagined — identify, learn, and care for plants with AI-assisted
            recognition.
          </p>
        </div>

        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-bark dark:text-mist/50">
            Explore
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-fern-700 dark:hover:text-chlorophyll" to="/recognize">Plant Recognition</Link></li>
            <li><Link className="hover:text-fern-700 dark:hover:text-chlorophyll" to="/search">Search</Link></li>
            <li><Link className="hover:text-fern-700 dark:hover:text-chlorophyll" to="/favorites">Favorites</Link></li>
          </ul>
        </div>

        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-bark dark:text-mist/50">
            Project
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-fern-700 dark:hover:text-chlorophyll" to="/contact">Contact</Link></li>
            <li><span className="text-moss/50 dark:text-mist/40">About (coming soon)</span></li>
          </ul>
        </div>

        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-bark dark:text-mist/50">
            Disclaimer
          </p>
          <p className="mt-3 text-sm text-moss/60 dark:text-mist/50">
            Medicinal information is educational only and not medical advice.
          </p>
        </div>
      </div>
      <div className="border-t border-bark/10 px-5 py-4 text-center font-mono text-xs text-moss/50 dark:border-mist/10 dark:text-mist/40">
        © {new Date().getFullYear()} LeafLens AI — Specimen catalogue for learning purposes.
      </div>
    </footer>
  )
}
