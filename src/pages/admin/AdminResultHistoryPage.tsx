import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, History } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { useResultHistory } from '../../features/admin/results/queries'
import { formatDateTime } from '../../lib/utils'

export function AdminResultHistoryPage() {
  const { revisionId = '' } = useParams()
  const historyQuery = useResultHistory(revisionId)

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to={`/admin/results/${encodeURIComponent(revisionId)}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to revision
      </Link>

      <SectionHeading
        as="h1"
        eyebrow="Admin-Only Audit"
        title="Revision & Recall History"
        subtitle="Complete timeline of result drafts, publications, recalls, and justifications."
      />

      {historyQuery.isLoading ? (
        <LoadingSkeleton lines={5} label="Loading revision history" />
      ) : historyQuery.isError ? (
        <ErrorState
          error={historyQuery.error}
          onRetry={() => void historyQuery.refetch()}
        />
      ) : !historyQuery.data || historyQuery.data.length === 0 ? (
        <EmptyState
          title="No history entries recorded"
          description="Actions on this result revision will appear here."
          icon={<History className="h-5 w-5" />}
        />
      ) : (
        <div className="space-y-3">
          {historyQuery.data.map((entry) => (
            <Card key={entry.historyId} className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="mask">Rev #{entry.revisionNumber}</Badge>
                  <Badge variant="violet">{entry.action}</Badge>
                  <span className="text-xs font-medium text-ink-soft">
                    Scope: {entry.affectedScope.replace('_', ' ')}
                  </span>
                </div>
                <span className="text-xs text-ink-soft">
                  {formatDateTime(entry.timestamp)}
                </span>
              </div>

              {entry.affectedWinnerLabel ? (
                <p className="text-sm font-semibold text-ink">
                  Affected: {entry.affectedWinnerLabel}
                </p>
              ) : null}

              {entry.reason ? (
                <p className="text-xs text-ink">
                  <strong>Reason:</strong> {entry.reason}
                </p>
              ) : null}

              {entry.justification ? (
                <p className="text-xs text-ink-soft">
                  <strong>Justification:</strong> {entry.justification}
                </p>
              ) : null}

              <p className="text-xs text-ink-soft">Recorded by: {entry.actor}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
