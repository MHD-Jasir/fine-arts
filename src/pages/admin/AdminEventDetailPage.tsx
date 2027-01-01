import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Power, Save, Users, X } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'
import {
  useAdminEventDetail,
  useEventEntries,
  useSetEventStatus,
  useUpdateAdminEvent,
} from '../../features/admin/events/queries'

export function AdminEventDetailPage() {
  const { eventId = '' } = useParams()
  const { hasPermission } = useAdminAuth()
  const canWrite = hasPermission('events:write')

  const eventQuery = useAdminEventDetail(eventId)
  const entriesQuery = useEventEntries(eventId)
  const statusMutation = useSetEventStatus(eventId)
  const updateMutation = useUpdateAdminEvent(eventId)

  const [confirmToggle, setConfirmToggle] = useState(false)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [venue, setVenue] = useState('')
  const [description, setDescription] = useState('')
  const [instructions, setInstructions] = useState('')
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const event = eventQuery.data

  useEffect(() => {
    if (event) {
      setName(event.name)
      setCode(event.code ?? '')
      setDate(event.date ?? '')
      setStartTime(event.startTime ?? '')
      setEndTime(event.endTime ?? '')
      setVenue(event.venue ?? '')
      setDescription(event.description ?? '')
      setInstructions(event.instructions ?? '')
    }
  }, [event])

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setFeedback({ type: 'error', message: 'Program name is required.' })
      return
    }
    setFeedback(null)
    try {
      await updateMutation.mutateAsync({
        name: name.trim(),
        code: code.trim() || undefined,
        date: date.trim() || undefined,
        startTime: startTime.trim() || undefined,
        endTime: endTime.trim() || undefined,
        venue: venue.trim() || undefined,
        description: description.trim() || undefined,
        instructions: instructions.trim() || undefined,
      })
      setEditing(false)
      setFeedback({ type: 'success', message: 'Program details updated.' })
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to update program.',
      })
    }
  }

  const handleToggleStatus = async () => {
    if (!event) return
    setFeedback(null)
    try {
      await statusMutation.mutateAsync(!event.active)
      setConfirmToggle(false)
      setFeedback({
        type: 'success',
        message: `Program ${event.active ? 'deactivated' : 'activated'}.`,
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to update program status.',
      })
      setConfirmToggle(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/admin/events"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to events
      </Link>

      {eventQuery.isLoading ? (
        <LoadingSkeleton lines={5} label="Loading event details" />
      ) : eventQuery.isError ? (
        <ErrorState
          error={eventQuery.error}
          onRetry={() => void eventQuery.refetch()}
        />
      ) : !event ? null : (
        <div className="space-y-6">
          <Card className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={event.active ? 'pine' : 'neutral'}>
                  {event.active ? 'Active' : 'Inactive'}
                </Badge>
                <Badge variant="mask">
                  {event.participationType === 'group' ? 'Group' : 'Individual'}
                </Badge>
                <Badge variant="neutral">{event.stageType}</Badge>
                <Badge variant="violet">{event.source}</Badge>
              </div>
              <h1 className="font-display text-2xl font-bold text-ink">
                {event.name}
              </h1>
              {event.description ? (
                <p className="text-sm text-ink-soft">{event.description}</p>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                to={`/admin/events/${encodeURIComponent(eventId)}/entries`}
                className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-cream transition hover:bg-ink/90"
              >
                <Users className="h-4 w-4" aria-hidden="true" />
                Manage Entries
              </Link>
              <Link
                to={`/admin/events/${encodeURIComponent(eventId)}/results`}
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-cream px-4 py-2 text-sm font-semibold text-ink transition hover:bg-line/50"
              >
                Results & Revisions
              </Link>
              {canWrite ? (
                <button
                  type="button"
                  onClick={() => setEditing((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper px-3.5 py-2 text-sm font-semibold text-ink hover:bg-cream"
                >
                  {editing ? (
                    <>
                      <X className="h-4 w-4" aria-hidden="true" />
                      Cancel Edit
                    </>
                  ) : (
                    <>
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      Edit Program
                    </>
                  )}
                </button>
              ) : null}
              {canWrite ? (
                <button
                  type="button"
                  onClick={() => setConfirmToggle(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper px-3.5 py-2 text-sm font-semibold text-ink hover:bg-cream"
                >
                  <Power className="h-4 w-4" aria-hidden="true" />
                  {event.active ? 'Deactivate' : 'Activate'}
                </button>
              ) : null}
            </div>
          </Card>

          {feedback ? (
            <div
              role={feedback.type === 'error' ? 'alert' : 'status'}
              className={
                feedback.type === 'error'
                  ? 'rounded-xl border border-danger/25 bg-danger/10 p-3 text-sm text-danger'
                  : 'rounded-xl border border-pine/30 bg-pine/10 p-3 text-sm text-pine'
              }
            >
              {feedback.message}
            </div>
          ) : null}

          {editing ? (
            <Card>
              <form onSubmit={(e) => void handleSaveEdit(e)} className="space-y-4">
                <h2 className="font-display text-lg font-bold text-ink">
                  Edit Program Details
                </h2>
                <p className="text-xs text-ink-soft">
                  Category ({event.stageType === 'onstage' ? 'On-Stage' : 'Off-Stage'}) and Type (
                  {event.participationType === 'group' ? 'Group' : 'Individual'}) are locked to prevent accidental score or entry mismatches.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="edit-prog-name"
                      className="mb-1 block text-xs font-semibold text-ink-soft"
                    >
                      Program Name *
                    </label>
                    <input
                      id="edit-prog-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-prog-code"
                      className="mb-1 block text-xs font-semibold text-ink-soft"
                    >
                      Code
                    </label>
                    <input
                      id="edit-prog-code"
                      type="text"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-prog-date"
                      className="mb-1 block text-xs font-semibold text-ink-soft"
                    >
                      Date
                    </label>
                    <input
                      id="edit-prog-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-prog-venue"
                      className="mb-1 block text-xs font-semibold text-ink-soft"
                    >
                      Venue
                    </label>
                    <input
                      id="edit-prog-venue"
                      type="text"
                      value={venue}
                      onChange={(e) => setVenue(e.target.value)}
                      className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-prog-start"
                      className="mb-1 block text-xs font-semibold text-ink-soft"
                    >
                      Start Time
                    </label>
                    <input
                      id="edit-prog-start"
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-prog-end"
                      className="mb-1 block text-xs font-semibold text-ink-soft"
                    >
                      End Time
                    </label>
                    <input
                      id="edit-prog-end"
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="edit-prog-desc"
                    className="mb-1 block text-xs font-semibold text-ink-soft"
                  >
                    Description
                  </label>
                  <textarea
                    id="edit-prog-desc"
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-prog-inst"
                    className="mb-1 block text-xs font-semibold text-ink-soft"
                  >
                    Instructions
                  </label>
                  <textarea
                    id="edit-prog-inst"
                    rows={2}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="rounded-xl border border-line bg-paper px-4 py-2 text-sm font-semibold text-ink"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updateMutation.isPending}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-cream disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </Card>
          ) : null}

          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink">
                Registered Entries
              </h2>
              <Link
                to={`/admin/events/${encodeURIComponent(eventId)}/entries`}
                className="text-sm font-semibold text-coral hover:underline"
              >
                Open entry manager
              </Link>
            </div>

            {entriesQuery.isLoading ? (
              <LoadingSkeleton lines={3} label="Loading entries" />
            ) : entriesQuery.isError ? (
              <ErrorState
                error={entriesQuery.error}
                onRetry={() => void entriesQuery.refetch()}
              />
            ) : !entriesQuery.data || entriesQuery.data.length === 0 ? (
              <p className="text-sm text-ink-soft">
                No participant entries added yet. Add entries before entering
                results.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {entriesQuery.data.map((entry) => (
                  <li key={entry.entryId} className="py-3 text-sm">
                    <p className="font-semibold text-ink">
                      {entry.participationType === 'group'
                        ? `Department: ${entry.departmentName}`
                        : entry.members[0]?.fullName ?? 'Participant'}
                    </p>
                    <p className="text-xs text-ink-soft">
                      {entry.members.map((m) => m.fullName).join(', ')}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}

      <ConfirmDialog
        open={confirmToggle}
        title={event?.active ? 'Deactivate Event' : 'Activate Event'}
        description={
          event?.active
            ? 'Deactivate this event? Existing entries and published results are preserved.'
            : 'Activate this event?'
        }
        confirmLabel={event?.active ? 'Deactivate' : 'Activate'}
        variant={event?.active ? 'danger' : 'primary'}
        isPending={statusMutation.isPending}
        onConfirm={() => void handleToggleStatus()}
        onCancel={() => setConfirmToggle(false)}
      />
    </div>
  )
}
