import { cn } from '../../lib/utils'

interface LoadingSkeletonProps {
  lines?: number
  className?: string
  label?: string
}

export function LoadingSkeleton({
  lines = 3,
  className,
  label = 'Loading content',
}: LoadingSkeletonProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={cn('space-y-3 rounded-2xl border border-line bg-paper p-5', className)}
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className={cn(
            'h-4 animate-pulse rounded-md bg-line/70',
            idx === 0 && 'w-2/5',
            idx === lines - 1 && lines > 1 && 'w-3/4',
          )}
        />
      ))}
    </div>
  )
}

export function CardGridSkeleton({
  count = 6,
  label = 'Loading items',
}: {
  count?: number
  label?: string
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="h-36 animate-pulse rounded-2xl border border-line bg-paper p-5"
        >
          <div className="h-4 w-1/3 rounded bg-line/70" />
          <div className="mt-4 h-5 w-3/4 rounded bg-line/70" />
          <div className="mt-3 h-3 w-1/2 rounded bg-line/60" />
        </div>
      ))}
    </div>
  )
}
