export function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-xl border border-bark/15 dark:border-mist/10">
      <div className="skeleton aspect-[4/3] animate-shimmer" />
      <div className="space-y-2 p-4">
        <div className="skeleton h-4 w-3/4 animate-shimmer rounded" />
        <div className="skeleton h-3 w-1/2 animate-shimmer rounded" />
        <div className="skeleton h-3 w-1/3 animate-shimmer rounded" />
      </div>
    </div>
  )
}

export function SkeletonLine({ className = '' }) {
  return <div className={`skeleton animate-shimmer rounded ${className}`} />
}

export function SkeletonGrid({ count = 4 }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}
