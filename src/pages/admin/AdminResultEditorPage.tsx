import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  History,
  Medal,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { RecallDialog } from '../../components/feedback/RecallDialog'
import { PositionStudentPicker } from '../../components/results/PositionStudentPicker'
import { useEventEntries } from '../../features/admin/events/queries'
import {
  useCreateCorrectionRevision,
  usePublishResultRevision,
  useRecallSingleWinner,
  useRecallWholeResult,
  useRestoreRecalledWinner,
  useResultRevision,
  useSaveResultDraft,
  useValidateResultRevision,
  useWithdrawResultFromPublic,
} from '../../features/admin/results/queries'
import type {
  RecallReason,
  ResultValidationPreview,
  ResultWinnerItem,
} from '../../features/admin/results/types'

interface DraftWinnerSlot {
  entryId: string
  position: 1 | 2 | 3
}

const POSITIONS: { position: 1 | 2 | 3; heading: string; addLabel: string }[] = [
  {
    position: 1,
    heading: 'FIRST PLACE',
    addLabel: '+ Add another first-place winner',
  },
  {
    position: 2,
    heading: 'SECOND PLACE',
    addLabel: '+ Add another second-place winner',
  },
  {
    position: 3,
    heading: 'THIRD PLACE',
    addLabel: '+ Add third-place winner',
  },
]

export function AdminResultEditorPage() {
  const { revisionId = '' } = useParams()
  const navigate = useNavigate()

  const revisionQuery = useResultRevision(revisionId)
  const revision = revisionQuery.data
  const entriesQuery = useEventEntries(revision?.eventId ?? '')

  const saveMutation = useSaveResultDraft(revisionId)
  const validateMutation = useValidateResultRevision(revisionId)
  const publishMutation = usePublishResultRevision(revisionId)
  const recallWholeMutation = useRecallWholeResult(revisionId)
  const recallWinnerMutation = useRecallSingleWinner(revisionId)
  const restoreWinnerMutation = useRestoreRecalledWinner(revisionId)
  const withdrawMutation = useWithdrawResultFromPublic(revisionId)
  const correctionMutation = useCreateCorrectionRevision()

  const [draftWinners, setDraftWinners] = useState<DraftWinnerSlot[]>([])
  const [notAwardedPositions, setNotAwardedPositions] = useState<(1 | 2 | 3)[]>([])
  const [selectedEntryByPos, setSelectedEntryByPos] = useState<
    Record<1 | 2 | 3, string>
  >({ 1: '', 2: '', 3: '' })
  const [validationPreview, setValidationPreview] =
    useState<ResultValidationPreview | null>(null)
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false)
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const [recallWholeOpen, setRecallWholeOpen] = useState(false)
  const [recallWinnerTarget, setRecallWinnerTarget] =
    useState<ResultWinnerItem | null>(null)
  const [restoreWinnerTarget, setRestoreWinnerTarget] =
    useState<ResultWinnerItem | null>(null)
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  useEffect(() => {
    if (revision) {
      setDraftWinners(
        revision.winners.map((w) => ({
          entryId: w.entryId,
          position: w.position,
        })),
      )
      setNotAwardedPositions(revision.notAwardedPositions ?? [])
    }
  }, [revision])

  const entryMap = useMemo(() => {
    const map = new Map<
      string,
      NonNullable<typeof entriesQuery.data>[number]
    >()
    for (const entry of entriesQuery.data ?? []) {
      map.set(entry.entryId, entry)
    }
    return map
  }, [entriesQuery.data])

  const isDraft = revision?.status === 'Draft'
  const isPublished = revision?.status === 'Published'

  const addWinnerToPosition = (position: 1 | 2 | 3) => {
    const entryId = selectedEntryByPos[position]
    if (!entryId) return
    setDraftWinners((prev) => [...prev, { entryId, position }])
    setSelectedEntryByPos((prev) => ({ ...prev, [position]: '' }))
    setValidationPreview(null)
  }

  const assignEntryToPosition = (entryId: string, position: 1 | 2 | 3) => {
    setDraftWinners((prev) => {
      if (
        prev.some(
          (slot) => slot.entryId === entryId && slot.position === position,
        )
      ) {
        return prev
      }
      return [...prev, { entryId, position }]
    })
    setNotAwardedPositions((prev) => prev.filter((p) => p !== position))
    setValidationPreview(null)
    setFeedback({
      type: 'success',
      message: `Added winner to ${position === 1 ? '1st' : position === 2 ? '2nd' : '3rd'} place. Remember to save draft when done.`,
    })
  }

  const removeDraftWinner = (index: number) => {
    setDraftWinners((prev) => prev.filter((_, i) => i !== index))
    setValidationPreview(null)
  }

  const toggleNotAwarded = (position: 1 | 2 | 3) => {
    setNotAwardedPositions((prev) => {
      const exists = prev.includes(position)
      if (!exists) {
        setDraftWinners((w) => w.filter((slot) => slot.position !== position))
        return [...prev, position]
      }
      return prev.filter((p) => p !== position)
    })
    setValidationPreview(null)
  }

  const handleSaveDraft = async () => {
    setFeedback(null)
    try {
      await saveMutation.mutateAsync({
        winners: draftWinners,
        notAwardedPositions,
      })
      setFeedback({ type: 'success', message: 'Draft revision saved.' })
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save draft.',
      })
    }
  }

  const handleValidate = async () => {
    setFeedback(null)
    try {
      const preview = await validateMutation.mutateAsync()
      setValidationPreview(preview)
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Unable to validate result revision.',
      })
    }
  }

  const handlePublish = async () => {
    setFeedback(null)
    try {
      const updated = await publishMutation.mutateAsync()
      setConfirmPublishOpen(false)
      setFeedback({
        type: 'success',
        message: 'Result published to public results and leaderboards.',
      })
      navigate(
        `/admin/events/${encodeURIComponent(updated.eventId)}/results`,
        {
          state: {
            publishedMessage: `Revision #${updated.revisionNumber} published to public results and leaderboards.`,
          },
        },
      )
    } catch (err) {
      setConfirmPublishOpen(false)
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to publish result.',
      })
    }
  }

  const handleRecallWhole = async (payload: {
    reason: RecallReason
    justification: string
  }) => {
    setFeedback(null)
    try {
      await recallWholeMutation.mutateAsync(payload)
      setRecallWholeOpen(false)
      setFeedback({ type: 'success', message: 'Result revision recalled.' })
    } catch (err) {
      setRecallWholeOpen(false)
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to recall result.',
      })
    }
  }

  const handleRecallWinner = async (payload: {
    reason: RecallReason
    justification: string
  }) => {
    if (!recallWinnerTarget) return
    setFeedback(null)
    try {
      await recallWinnerMutation.mutateAsync({
        winnerId: recallWinnerTarget.winnerId,
        payload,
      })
      setRecallWinnerTarget(null)
      setFeedback({ type: 'success', message: 'Winner entry recalled.' })
    } catch (err) {
      setRecallWinnerTarget(null)
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to recall winner.',
      })
    }
  }

  const handleCreateCorrection = async () => {
    if (!revision) return
    setFeedback(null)
    try {
      const next = await correctionMutation.mutateAsync(revision.revisionId)
      navigate(`/admin/results/${encodeURIComponent(next.revisionId)}`)
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Unable to create correction revision.',
      })
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {revision ? (
        <Link
          to={`/admin/events/${encodeURIComponent(revision.eventId)}/results`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to event results
        </Link>
      ) : null}

      {revisionQuery.isLoading ? (
        <LoadingSkeleton lines={6} label="Loading result revision" />
      ) : revisionQuery.isError ? (
        <ErrorState
          error={revisionQuery.error}
          onRetry={() => void revisionQuery.refetch()}
        />
      ) : !revision ? null : (
        <div className="space-y-6">
          <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={
                    revision.status === 'Published'
                      ? 'pine'
                      : revision.status === 'Recalled'
                        ? 'danger'
                        : revision.status === 'Superseded'
                          ? 'neutral'
                          : 'amber'
                  }
                >
                  {revision.status}
                </Badge>
                <Badge variant="mask">Revision #{revision.revisionNumber}</Badge>
                <Badge variant="neutral">
                  {revision.participationType === 'group' ? 'Group' : 'Individual'}
                </Badge>
              </div>
              <h1 className="font-display text-2xl font-bold text-ink">
                {revision.eventName}
              </h1>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                to={`/admin/results/${encodeURIComponent(revision.revisionId)}/history`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper px-3.5 py-2 text-xs font-semibold text-ink hover:bg-cream"
              >
                <History className="h-4 w-4" aria-hidden="true" />
                History
              </Link>

              {isPublished ? (
                <>
                  <button
                    type="button"
                    onClick={() => void handleCreateCorrection()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-cream px-3.5 py-2 text-xs font-semibold text-ink hover:bg-line/50"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Create Correction
                  </button>
                  {!revision.withdrawnFromPublic ? (
                    <button
                      type="button"
                      onClick={() => setWithdrawOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber/40 bg-amber/10 px-3.5 py-2 text-xs font-semibold text-ink hover:bg-amber/20"
                    >
                      Withdraw from Public View
                    </button>
                  ) : (
                    <Badge variant="danger">Withdrawn from Public View</Badge>
                  )}
                  <button
                    type="button"
                    onClick={() => setRecallWholeOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-danger px-3.5 py-2 text-xs font-semibold text-cream hover:bg-danger/90"
                  >
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    Recall Entire Result
                  </button>
                </>
              ) : null}
            </div>
          </Card>

          {feedback ? (
            <div
              role="status"
              className={
                feedback.type === 'success'
                  ? 'rounded-xl border border-pine/30 bg-pine/10 p-3 text-sm text-pine'
                  : 'rounded-xl border border-danger/25 bg-danger/10 p-3 text-sm text-danger'
              }
            >
              {feedback.message}
            </div>
          ) : null}

          {!isDraft ? (
            <div className="rounded-xl border border-line bg-cream/70 px-4 py-3 text-xs text-ink-soft">
              Published, Recalled, and Superseded revisions are read-only. Use{' '}
              <strong>Create Correction</strong> to open a new draft revision.
            </div>
          ) : null}

          {/* Grouped Positions (1st, 2nd, 3rd) */}
          <div className="space-y-4">
            {POSITIONS.map(({ position, heading, addLabel }) => {
              const slotItems = draftWinners
                .map((slot, index) => ({ slot, index }))
                .filter(({ slot }) => slot.position === position)

              const publishedItems = revision.winners.filter(
                (w) => w.position === position,
              )

              return (
                <Card key={position} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
                    <div className="flex items-center gap-2">
                      <Medal className="h-5 w-5 text-gold" aria-hidden="true" />
                      <h2 className="font-display text-lg font-bold tracking-wide text-ink">
                        {heading}
                      </h2>
                    </div>
                    {isDraft ? (
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink-soft">
                        <input
                          type="checkbox"
                          checked={notAwardedPositions.includes(position)}
                          onChange={() => toggleNotAwarded(position)}
                          className="h-4 w-4 rounded border-line"
                        />
                        Mark Not Awarded
                      </label>
                    ) : notAwardedPositions.includes(position) ? (
                      <Badge variant="neutral">Not Awarded</Badge>
                    ) : null}
                  </div>

                  {isDraft ? (
                    <>
                      {slotItems.length === 0 ? (
                        <p className="text-sm text-ink-soft">
                          No winners assigned to {heading.toLowerCase()}.
                        </p>
                      ) : (
                        <ul className="space-y-2">
                          {slotItems.map(({ slot, index }) => {
                            const entry = entryMap.get(slot.entryId)
                            const orig = revision.winners.find(
                              (w) => w.entryId === slot.entryId,
                            )
                            const label = entry
                              ? entry.participationType === 'group'
                                ? `Department: ${entry.departmentName} (${entry.members.map((m) => m.fullName).join(', ')})`
                                : `${entry.members[0]?.fullName ?? 'Participant'} · ${entry.departmentName}`
                              : orig
                                ? orig.participationType === 'group'
                                  ? `Department: ${orig.departmentName} (${orig.members.map((m) => m.fullName).join(', ')})`
                                  : `${orig.members[0]?.fullName ?? 'Participant'} · ${orig.departmentName}`
                                : `Entry ${slot.entryId}`

                            return (
                              <li
                                key={`${slot.entryId}-${index}`}
                                className="flex items-center justify-between gap-3 rounded-xl border border-line bg-cream/60 px-4 py-3 text-sm"
                              >
                                <span className="font-semibold text-ink">
                                  {label}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeDraftWinner(index)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-danger/25 px-2.5 py-1 text-xs font-semibold text-danger hover:bg-danger/10"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  Remove
                                </button>
                              </li>
                            )
                          })}
                        </ul>
                      )}

                      {!notAwardedPositions.includes(position) ? (
                        <>
                          <PositionStudentPicker
                            eventId={revision.eventId}
                            position={position}
                            participationType={revision.participationType}
                            existingEntries={entriesQuery.data ?? []}
                            onEntryAssigned={assignEntryToPosition}
                            onError={(msg) =>
                              setFeedback({ type: 'error', message: msg })
                            }
                          />

                          {(entriesQuery.data ?? []).length > 0 ? (
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                              <select
                                aria-label={`Select entry for ${heading}`}
                                value={selectedEntryByPos[position]}
                                onChange={(e) =>
                                  setSelectedEntryByPos((prev) => ({
                                    ...prev,
                                    [position]: e.target.value,
                                  }))
                                }
                                className="flex-1 rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
                              >
                                <option value="">
                                  Or select existing pre-registered entry...
                                </option>
                                {(entriesQuery.data ?? []).map((entry) => (
                                  <option key={entry.entryId} value={entry.entryId}>
                                    {entry.participationType === 'group'
                                      ? `${entry.departmentName} (${entry.members.map((m) => m.fullName).join(', ')})`
                                      : `${entry.members[0]?.fullName ?? 'Participant'} — ${entry.departmentName}`}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                disabled={!selectedEntryByPos[position]}
                                onClick={() => addWinnerToPosition(position)}
                                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-line bg-cream px-3.5 py-2.5 text-xs font-semibold text-ink hover:bg-line/50 disabled:opacity-50"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                {addLabel}
                              </button>
                            </div>
                          ) : null}
                        </>
                      ) : (
                        <p className="text-xs font-medium text-ink-soft">
                          Position is marked Not Awarded. Uncheck &ldquo;Mark Not Awarded&rdquo; above to assign winners.
                        </p>
                      )}
                    </>
                  ) : publishedItems.length === 0 ? (
                    <p className="text-sm text-ink-soft">No winners listed.</p>
                  ) : (
                    <ul className="space-y-2">
                      {publishedItems.map((winner) => (
                        <li
                          key={winner.winnerId}
                          className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-cream/60 p-4 sm:flex-row sm:items-center"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-ink">
                                {winner.participationType === 'group'
                                  ? `Department: ${winner.departmentName}`
                                  : winner.members[0]?.fullName ?? 'Winner'}
                              </span>
                              {winner.status === 'recalled' ? (
                                <Badge variant="danger">Recalled</Badge>
                              ) : null}
                            </div>
                            <p className="text-xs text-ink-soft">
                              {winner.participationType === 'group'
                                ? winner.members.map((m) => m.fullName).join(', ')
                                : winner.departmentName}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {isPublished && winner.status !== 'recalled' ? (
                              <button
                                type="button"
                                onClick={() => setRecallWinnerTarget(winner)}
                                className="rounded-lg border border-danger/25 px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger/10"
                              >
                                Recall Winner
                              </button>
                            ) : null}
                            {winner.status === 'recalled' && winner.canRestore ? (
                              <button
                                type="button"
                                disabled={restoreWinnerMutation.isPending}
                                onClick={() => setRestoreWinnerTarget(winner)}
                                className="rounded-lg border border-pine/30 bg-pine/10 px-3 py-1.5 text-xs font-semibold text-pine"
                              >
                                Restore Winner
                              </button>
                            ) : null}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              )
            })}
          </div>

          {/* Draft Actions */}
          {isDraft ? (
            <Card className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={saveMutation.isPending}
                  onClick={() => void handleSaveDraft()}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-semibold text-ink hover:bg-cream disabled:opacity-50"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  {saveMutation.isPending ? 'Saving...' : 'Save Draft'}
                </button>
                <button
                  type="button"
                  disabled={validateMutation.isPending}
                  onClick={() => void handleValidate()}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-cream px-4 py-2.5 text-sm font-semibold text-ink hover:bg-line/50 disabled:opacity-50"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  {validateMutation.isPending
                    ? 'Validating...'
                    : 'Validate & Preview Scores'}
                </button>
              </div>

              <button
                type="button"
                disabled={
                  !validationPreview?.valid || publishMutation.isPending
                }
                onClick={() => setConfirmPublishOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-pine px-5 py-2.5 text-sm font-semibold text-cream hover:bg-pine/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Review & Publish
              </button>
            </Card>
          ) : null}

          {/* Backend Score Preview */}
          {validationPreview ? (
            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-ink">
                  Backend Score Preview
                </h2>
                <Badge variant={validationPreview.valid ? 'pine' : 'danger'}>
                  {validationPreview.valid ? 'Valid for Publication' : 'Validation Failed'}
                </Badge>
              </div>

              {validationPreview.errors.length > 0 ? (
                <ul className="space-y-1 rounded-xl border border-danger/25 bg-danger/10 p-3 text-xs text-danger">
                  {validationPreview.errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              ) : null}

              {validationPreview.warnings.length > 0 ? (
                <ul className="space-y-1 rounded-xl border border-amber/35 bg-amber/10 p-3 text-xs text-ink">
                  {validationPreview.warnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              ) : null}

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-line text-xs font-semibold text-ink-soft uppercase">
                    <tr>
                      <th className="py-2 pr-4">Pos</th>
                      <th className="py-2 pr-4">Winner / Group</th>
                      <th className="py-2 pr-4">Department</th>
                      <th className="py-2 pr-4 text-right">Individual Pts</th>
                      <th className="py-2 pr-4 text-right">Dept Pts</th>
                      <th className="py-2 text-right">Aggregate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {validationPreview.scoreRows.map((row) => (
                      <tr key={row.winnerId}>
                        <td className="py-2.5 pr-4 font-bold">#{row.position}</td>
                        <td className="py-2.5 pr-4 font-semibold">{row.label}</td>
                        <td className="py-2.5 pr-4 text-ink-soft">
                          {row.departmentName}
                        </td>
                        <td className="py-2.5 pr-4 text-right">
                          {row.individualPointsPerMember}
                        </td>
                        <td className="py-2.5 pr-4 text-right">
                          {row.departmentPoints}
                        </td>
                        <td className="py-2.5 text-right font-bold text-coral">
                          {row.aggregatePoints}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-right text-xs font-semibold text-ink-soft">
                Total Points Distributed:{' '}
                <span className="text-ink">
                  {validationPreview.totalPointsDistributed}
                </span>
              </p>
            </Card>
          ) : null}
        </div>
      )}

      <ConfirmDialog
        open={confirmPublishOpen}
        title="Publish Result to Public Portal"
        description="Publishing this revision immediately updates public results, student profiles, and department/individual leaderboards."
        confirmLabel="Confirm & Publish"
        variant="primary"
        isPending={publishMutation.isPending}
        onConfirm={() => void handlePublish()}
        onCancel={() => setConfirmPublishOpen(false)}
      />

      {revision ? (
        <RecallDialog
          open={recallWholeOpen}
          title="Recall Entire Published Result"
          eventName={revision.eventName}
          revisionNumber={revision.revisionNumber}
          currentStatus={revision.status}
          scopeSummary={`This will withdraw all ${revision.winners.length} winner entries from public view and remove their active score impact.`}
          isPending={recallWholeMutation.isPending}
          onConfirm={(payload) => void handleRecallWhole(payload)}
          onCancel={() => setRecallWholeOpen(false)}
        />
      ) : null}

      {revision && recallWinnerTarget ? (
        <RecallDialog
          open={Boolean(recallWinnerTarget)}
          title="Recall Single Winner Entry"
          eventName={revision.eventName}
          revisionNumber={revision.revisionNumber}
          currentStatus={revision.status}
          scopeSummary={`Recalling ${
            recallWinnerTarget.participationType === 'group'
              ? `Department: ${recallWinnerTarget.departmentName}`
              : recallWinnerTarget.members[0]?.fullName ?? 'selected winner'
          }. Other valid winners in this revision remain published.`}
          isPending={recallWinnerMutation.isPending}
          onConfirm={(payload) => void handleRecallWinner(payload)}
          onCancel={() => setRecallWinnerTarget(null)}
        />
      ) : null}
      <ConfirmDialog
        open={Boolean(restoreWinnerTarget)}
        title="Restore Recalled Winner"
        description="Restore this recalled winner entry to active published status?"
        confirmLabel="Restore Winner"
        variant="primary"
        isPending={restoreWinnerMutation.isPending}
        onConfirm={() => {
          if (!restoreWinnerTarget) return
          void restoreWinnerMutation
            .mutateAsync(restoreWinnerTarget.winnerId)
            .then(() => {
              setRestoreWinnerTarget(null)
              setFeedback({
                type: 'success',
                message: 'Winner entry restored.',
              })
            })
            .catch((err) => {
              setRestoreWinnerTarget(null)
              setFeedback({
                type: 'error',
                message:
                  err instanceof Error
                    ? err.message
                    : 'Unable to restore winner.',
              })
            })
        }}
        onCancel={() => setRestoreWinnerTarget(null)}
      />

      <ConfirmDialog
        open={withdrawOpen}
        title="Withdraw Result from Public View"
        description="This result will no longer be visible on public pages. Withdrawal is not deletion — the revision and audit record remain preserved."
        confirmLabel="Withdraw from Public View"
        variant="danger"
        isPending={withdrawMutation.isPending}
        onConfirm={() => {
          void withdrawMutation
            .mutateAsync()
            .then(() => {
              setWithdrawOpen(false)
              setFeedback({
                type: 'success',
                message: 'Result withdrawn from public view.',
              })
            })
            .catch((err) => {
              setWithdrawOpen(false)
              setFeedback({
                type: 'error',
                message:
                  err instanceof Error
                    ? err.message
                    : 'Unable to withdraw result.',
              })
            })
        }}
        onCancel={() => setWithdrawOpen(false)}
      />
    </div>
  )
}
