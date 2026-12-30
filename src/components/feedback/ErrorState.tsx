import { AlertTriangle, PlugZap, RefreshCw } from 'lucide-react'
import { normalizeApiError } from '../../lib/api-client'
import { cn } from '../../lib/utils'

interface ErrorStateProps {
  error: unknown
  title?: string
  onRetry?: () => void
  className?: string
}

export function ErrorState({
  error,
  title,
  onRetry,
  className,
}: ErrorStateProps) {
  const normalized = normalizeApiError(error)
  const isNotConfigured = normalized.kind === 'not_configured'

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-start gap-3 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between',
        isNotConfigured
          ? 'border-amber/35 bg-amber/10 text-ink'
          : 'border-danger/25 bg-danger/5 text-ink',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
            isNotConfigured
              ? 'bg-amber/20 text-ink'
              : 'bg-danger/15 text-danger',
          )}
        >
          {isNotConfigured ? (
            <PlugZap className="h-4 w-4" aria-hidden="true" />
          ) : (
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          )}
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-ink">
            {title ??
              (isNotConfigured
                ? 'Backend API not connected'
                : 'Unable to load festival data')}
          </h3>
          <p className="text-sm text-ink-soft">{normalized.message}</p>
        </div>
      </div>
      {onRetry && !isNotConfigured ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-line bg-paper px-3.5 py-2 text-sm font-medium text-ink transition hover:bg-cream"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Retry
        </button>
      ) : null}
    </div>
  )
}
