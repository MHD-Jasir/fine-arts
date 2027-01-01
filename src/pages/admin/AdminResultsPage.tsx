import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, FileEdit, History, Medal, Plus, Send } from 'lucide-react'
import { Badge, type BadgeVariant } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'
import { useAdminEvents } from '../../features/admin/events/queries'
import { createResultDraft } from '../../features/admin/results/api'
import {
  useAllAdminRevisions,
  useBulkPublishResultRevisions,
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

export function AdminResultsPage() {
  const navigate = useNavigate()
  const { hasPermission } = useAdminAuth()
  const canWrite = hasPermission('results:write') || hasPermission('events:write')

  const revisionsQuery = useAllAdminRevisions()
  const eventsQuery = useAdminEvents()
  const bulkPublishMutation = useBulkPublishResultRevisions()

  const [selectedProgramId, setSelectedProgramId] = useState('')
  const [startingDraft, setStartingDraft] = useState(false)
  const [selectedDraftIds, setSelectedDraftIds] = useState<string[]>([])
  const [confirmBulkOpen, setConfirmBulkOpen] = useState(false)
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const revisions = revisionsQuery.data ?? []
  const draftRevisions = useMemo(
    () => revisions.filter((r) => r.status === 'Draft'),
    [revisions],
  )

  const toggleDraftSelection = (revisionId: string) => {
    setSelectedDraftIds((prev) =>
      prev.includes(revisionId)
        ? prev.filter((id) => id !== revisionId)
        : [...prev, revisionId],
    )
  }

  const selectedDraftNames = useMemo(
    () =>
      draftRevisions
        .filter((d) => selectedDraftIds.includes(d.revisionId))
        .map((d) => d.eventName),
    [draftRevisions, selectedDraftIds],
  )

  const handleBulkPublish = async () => {
    if (selectedDraftIds.length === 0) return
    setFeedback(null)
    try {
      const res = await bulkPublishMutation.mutateAsync(selectedDraftIds)
      setSelectedDraftIds([])
      setConfirmBulkOpen(false)
      setFeedback({
        type: 'success',
        message: `Successfully published ${res.publishedCount} result(s) together.`,
      })
    } catch (err) {
      setConfirmBulkOpen(false)
      setFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Bulk publication failed. No partial results were published.',
      })
    }
  }

  const handleOpenOrCreateResult = async () => {
    if (!selectedProgramId) return
    setFeedback(null)
    const existingDraft = revisions.find(
      (r) => r.eventId === selectedProgramId && r.status === 'Draft',
    )
    if (existingDraft) {
      navigate(`/admin/results/${encodeURIComponent(existingDraft.revisionId)}`)
      return
    }
    setStartingDraft(true)
    try {
      const created = await createResultDraft(selectedProgramId)
      navigate(`/admin/results/${encodeURIComponent(created.revisionId)}`)
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Unable to open result draft for this program.',
      })
    } finally {
      setStartingDraft(false)
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        as="h1"
        eyebrow="Results Management"
        title="Results Overview & Bulk Publication"
        subtitle="Select any program to enter 1st, 2nd, and 3rd positions directly, or publish validated drafts together."
      />

      {canWrite ? (
        <Card className="space-y-3">
          <h2 className="font-display text-lg font-bold text-ink">
            Enter Result for a Program
          </h2>
          <p className="text-xs text-ink-soft">
            Select a previously created Individual or Group program. You can
            search or create students directly while entering 1st, 2nd, and 3rd
            positions—no advance registration is required.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <select
              aria-label="Select program to enter result"
              value={selectedProgramId}
              onChange={(e) => setSelectedProgramId(e.target.value)}
              className="flex-1 rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink"
            >
              <option value="">Select a program...</option>
              {(eventsQuery.data ?? []).map((ev) => (
                <option key={ev.eventId} value={ev.eventId}>
                  {ev.name} ({ev.stageType === 'onstage' ? 'On-Stage' : 'Off-Stage'} ·{' '}
                  {ev.participationType === 'group' ? 'Group' : 'Individual'})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!selectedProgramId || startingDraft}
              onClick={() => void handleOpenOrCreateResult()}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink/90 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {startingDraft ? 'Opening...' : 'Enter / Edit Result'}
            </button>
          </div>
        </Card>
      ) : null}

      {feedback ? (
        <div
          role="status"
          className={
            feedback.type === 'success'
              ? 'flex items-center gap-2 rounded-xl border border-pine/30 bg-pine/10 p-3 text-sm text-pine'
              : 'rounded-xl border border-danger/25 bg-danger/10 p-3 text-sm text-danger'
          }
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : null}
          {feedback.message}
        </div>
      ) : null}

      {/* Bulk Publication Section (Spec 12.5) */}
      {canWrite && draftRevisions.length > 0 ? (
        <Card className="space-y-4 border-amber/35 bg-amber/5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">
                Bulk Publication ({draftRevisions.length} Drafts)
              </h2>
              <p className="text-xs text-ink-soft">
                Select validated draft results to publish together as one atomic
                operation.
              </p>
            </div>
            <button
              type="button"
              disabled={selectedDraftIds.length === 0 || bulkPublishMutation.isPending}
              onClick={() => setConfirmBulkOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-pine px-4 py-2 text-sm font-semibold text-cream transition hover:bg-pine/90 disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Publish Selected ({selectedDraftIds.length})
            </button>
          </div>

          <ul className="divide-y divide-line rounded-xl border border-line bg-paper">
            {draftRevisions.map((draft) => {
              const checked = selectedDraftIds.includes(draft.revisionId)
              return (
                <li
                  key={draft.revisionId}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                >
                  <label className="flex cursor-pointer items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDraftSelection(draft.revisionId)}
                      className="h-4 w-4 rounded border-line text-ink"
                    />
                    <span className="font-semibold text-ink">
                      {draft.eventName}
                    </span>
                    <Badge variant="amber">Draft · Rev {draft.revisionNumber}</Badge>
                    <span className="text-xs text-ink-soft">
                      {draft.winners.length} winner(s)
                    </span>
                  </label>
                  <Link
                    to={`/admin/results/${encodeURIComponent(draft.revisionId)}`}
                    className="text-xs font-semibold text-coral hover:underline"
                  >
                    Open Editor
                  </Link>
                </li>
              )
            })}
          </ul>
        </Card>
      ) : null}

      {/* All Result Revisions */}
      <Card className="space-y-4">
        <h2 className="font-display text-lg font-bold text-ink">
          All Result Revisions
        </h2>

        {revisionsQuery.isLoading ? (
          <LoadingSkeleton lines={5} label="Loading result revisions" />
        ) : revisionsQuery.isError ? (
          <ErrorState
            error={revisionsQuery.error}
            onRetry={() => void revisionsQuery.refetch()}
          />
        ) : revisions.length === 0 ? (
          <EmptyState
            title="No result revisions yet"
            description="Open a program below to create a result draft."
            icon={<Medal className="h-5 w-5" />}
          />
        ) : (
          <div className="space-y-3">
            {revisions.map((rev) => (
              <div
                key={rev.revisionId}
                className="flex flex-col gap-3 rounded-xl border border-line bg-cream/50 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={statusVariant(rev.status)}>
                      {rev.status}
                    </Badge>
                    {rev.withdrawnFromPublic ? (
                      <Badge variant="danger">Withdrawn from Public</Badge>
                    ) : null}
                    <Badge variant="neutral">Rev {rev.revisionNumber}</Badge>
                    <span className="font-display text-base font-bold text-ink">
                      {rev.eventName}
                    </span>
                  </div>
                  <p className="text-xs text-ink-soft">
                    {rev.stageType === 'onstage' ? 'On-Stage' : 'Off-Stage'} ·{' '}
                    {rev.participationType === 'group' ? 'Group' : 'Individual'} ·{' '}
                    {rev.winners.length} winner(s)
                    {rev.updatedAt
                      ? ` · Updated ${formatDateTime(rev.updatedAt)}`
                      : ''}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/admin/results/${encodeURIComponent(rev.revisionId)}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2 text-xs font-semibold text-cream"
                  >
                    <FileEdit className="h-3.5 w-3.5" aria-hidden="true" />
                    {rev.status === 'Draft' ? 'Edit Draft' : 'Manage Result'}
                  </Link>
                  <Link
                    to={`/admin/results/${encodeURIComponent(rev.revisionId)}/history`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper px-3.5 py-2 text-xs font-semibold text-ink hover:bg-cream"
                  >
                    <History className="h-3.5 w-3.5" aria-hidden="true" />
                    History
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Programs Quick Links to Start New Drafts */}
      {eventsQuery.data && eventsQuery.data.length > 0 ? (
        <Card className="space-y-3">
          <h2 className="font-display text-lg font-bold text-ink">
            Programs — Open Result Revisions
          </h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {eventsQuery.data.map((ev) => (
              <Link
                key={ev.eventId}
                to={`/admin/events/${encodeURIComponent(ev.eventId)}/results`}
                className="flex items-center justify-between rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm font-semibold text-ink transition hover:bg-cream"
              >
                <span className="truncate">{ev.name}</span>
                <Badge variant="neutral">
                  {ev.stageType === 'onstage' ? 'On-Stage' : 'Off-Stage'}
                </Badge>
              </Link>
            ))}
          </div>
        </Card>
      ) : null}

      <ConfirmDialog
        open={confirmBulkOpen}
        title="Confirm Bulk Publication"
        description={`Publish ${selectedDraftIds.length} result(s) together: ${selectedDraftNames.join(', ')}. They will immediately appear on public pages and update leaderboards.`}
        confirmLabel="Publish All Selected"
        variant="primary"
        isPending={bulkPublishMutation.isPending}
        onConfirm={() => void handleBulkPublish()}
        onCancel={() => setConfirmBulkOpen(false)}
      />
    </div>
  )
}
