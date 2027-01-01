import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, FileEdit, History, Plus, RotateCcw } from 'lucide-react'
import { Badge, type BadgeVariant } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'
import { useAdminEventDetail } from '../../features/admin/events/queries'
import {
  useCreateCorrectionRevision,
  useCreateResultDraft,
  useEventResultRevisions,
} from '../../features/admin/results/queries'
import type { ResultRevisionStatus } from '../../features/admin/results/types'
import { formatDateTime } from '../../lib/utils'

function statusVariant(status: ResultRevisionStatus): BadgeVariant {
  switch (status) {
    case 'Published':
      return 'pine'
    case 'Recalled':
      return 'danger'
    case 'Superseded':
      return 'neutral'
    case 'Draft':
    default:
      return 'amber'
  }
}

export function AdminEventResultsPage() {
  const { eventId = '' } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const publishedMessage = (
    location.state as { publishedMessage?: string } | null
  )?.publishedMessage
  const { hasPermission } = useAdminAuth()
  const canWrite = hasPermission('results:write') || hasPermission('events:write')

  const eventQuery = useAdminEventDetail(eventId)
  const revisionsQuery = useEventResultRevisions(eventId)
  const createDraftMutation = useCreateResultDraft(eventId)
  const createCorrectionMutation = useCreateCorrectionRevision()
  const [actionError, setActionError] = useState<string | null>(null)

  const handleCreateDraft = async () => {
    setActionError(null)
    try {
      const draft = await createDraftMutation.mutateAsync()
      navigate(`/admin/results/${encodeURIComponent(draft.revisionId)}`)
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to create result draft.',
      )
    }
  }

  const handleCreateCorrection = async (revisionId: string) => {
    setActionError(null)
    try {
      const correction = await createCorrectionMutation.mutateAsync(revisionId)
      navigate(`/admin/results/${encodeURIComponent(correction.revisionId)}`)
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to create correction revision.',
      )
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to={`/admin/events/${encodeURIComponent(eventId)}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to event
      </Link>

      <SectionHeading
        as="h1"
        eyebrow="Result Revisions"
        title={eventQuery.data ? `${eventQuery.data.name} · Results` : 'Event Results'}
        subtitle="Manage result drafts, published revisions, corrections, and recall history."
        action={
          canWrite ? (
            <button
              type="button"
              disabled={createDraftMutation.isPending}
              onClick={() => void handleCreateDraft()}
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-cream hover:bg-ink/90 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {createDraftMutation.isPending ? 'Creating...' : 'Create Result Draft'}
            </button>
          ) : undefined
        }
      />

      {publishedMessage ? (
        <div
          role="status"
          className="rounded-xl border border-pine/30 bg-pine/10 p-3 text-sm text-pine"
        >
          {publishedMessage}
        </div>
      ) : null}

      {actionError ? (
        <div
          role="alert"
          className="rounded-xl border border-danger/25 bg-danger/10 p-3 text-sm text-danger"
        >
          {actionError}
        </div>
      ) : null}

      {revisionsQuery.isLoading ? (
        <LoadingSkeleton lines={5} label="Loading result revisions" />
      ) : revisionsQuery.isError ? (
        <ErrorState
          error={revisionsQuery.error}
          onRetry={() => void revisionsQuery.refetch()}
        />
      ) : !revisionsQuery.data || revisionsQuery.data.length === 0 ? (
        <EmptyState
          title="No result revisions yet"
          description="Create a result draft to enter winners, validate scores, and publish."
        />
      ) : (
        <div className="space-y-3">
          {revisionsQuery.data.map((rev) => (
            <Card
              key={rev.revisionId}
              className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={statusVariant(rev.status)}>{rev.status}</Badge>
                  <span className="text-xs font-semibold text-ink">
                    Revision #{rev.revisionNumber}
                  </span>
                  <span className="text-xs text-ink-soft">
                    {rev.winners.length} winner{rev.winners.length === 1 ? '' : 's'}
                  </span>
                </div>
                <p className="text-xs text-ink-soft">
                  {rev.createdBy ? `Created by ${rev.createdBy} · ` : ''}
                  Updated {formatDateTime(rev.updatedAt)}
                  {rev.publishedAt
                    ? ` · Published ${formatDateTime(rev.publishedAt)}`
                    : ''}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/admin/results/${encodeURIComponent(rev.revisionId)}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2 text-xs font-semibold text-cream hover:bg-ink/90"
                >
                  <FileEdit className="h-3.5 w-3.5" aria-hidden="true" />
                  {rev.status === 'Draft' ? 'Edit / Validate' : 'Review / Recall'}
                </Link>

                {canWrite &&
                (rev.status === 'Published' || rev.status === 'Recalled') ? (
                  <button
                    type="button"
                    disabled={createCorrectionMutation.isPending}
                    onClick={() => void handleCreateCorrection(rev.revisionId)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-cream px-3.5 py-2 text-xs font-semibold text-ink hover:bg-line/50 disabled:opacity-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Create Correction
                  </button>
                ) : null}

                <Link
                  to={`/admin/results/${encodeURIComponent(rev.revisionId)}/history`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink-soft hover:bg-cream hover:text-ink"
                >
                  <History className="h-3.5 w-3.5" aria-hidden="true" />
                  History
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
