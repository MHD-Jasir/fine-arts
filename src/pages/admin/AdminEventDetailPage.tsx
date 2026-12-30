import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Power, Users } from 'lucide-react'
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
} from '../../features/admin/events/queries'

export function AdminEventDetailPage() {
  const { eventId = '' } = useParams()
  const { hasPermission } = useAdminAuth()
  const canWrite = hasPermission('events:write')

  const eventQuery = useAdminEventDetail(eventId)
  const entriesQuery = useEventEntries(eventId)
  const statusMutation = useSetEventStatus(eventId)

  const [confirmToggle, setConfirmToggle] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)

  const event = eventQuery.data

  const handleToggleStatus = async () => {
    if (!event) return
    setFeedback(null)
    try {
      await statusMutation.mutateAsync(!event.active)
      setConfirmToggle(false)
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Unable to update event status.',
      )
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
              role="alert"
              className="rounded-xl border border-danger/25 bg-danger/10 p-3 text-sm text-danger"
            >
              {feedback}
            </div>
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
