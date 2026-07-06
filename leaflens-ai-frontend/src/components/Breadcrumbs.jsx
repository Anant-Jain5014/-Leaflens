import { ChevronRight, Home } from 'lucide-react'
import { Link } from 'react-router-dom'

// items: [{ label, to }] — last item renders as plain text (current page)
export default function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs text-moss/55 dark:text-mist/50">
      <Link to="/" className="focus-ring flex items-center gap-1 rounded hover:text-fern-700 dark:hover:text-chlorophyll">
        <Home size={13} />
      </Link>
      {items.map((item, i) => (
        <span key={item.label} className="flex items-center gap-1.5">
          <ChevronRight size={13} className="opacity-50" />
          {item.to && i !== items.length - 1 ? (
            <Link to={item.to} className="focus-ring rounded hover:text-fern-700 dark:hover:text-chlorophyll">
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-moss dark:text-parchment">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}
