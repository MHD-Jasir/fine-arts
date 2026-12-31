import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { ColumnDef } from '@tanstack/react-table'
import { Plus, Users } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { DataTable } from '../../components/data-display/DataTable'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { FilterSelect } from '../../components/navigation/FilterBar'
import { SearchInput } from '../../components/navigation/SearchInput'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'
import { useAdminEvents } from '../../features/admin/events/queries'
import type {
  AdminEvent,
  EventParticipationType,
  EventStageType,
} from '../../features/admin/events/types'

const STAGE_OPTIONS = [
  { value: '', label: 'All stages' },
  { value: 'onstage', label: 'Onstage' },
  { value: 'offstage', label: 'Offstage' },
] as const

const PARTICIPATION_OPTIONS = [
  { value: '', label: 'Individual & Group' },
  { value: 'individual', label: 'Individual' },
  { value: 'group', label: 'Group' },
] as const

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'true', label: 'Active' },
  { value: 'false', label: 'Inactive' },
] as const

export function AdminEventsPage() {
  const { hasPermission } = useAdminAuth()
  const canWrite = hasPermission('events:write')

  const [search, setSearch] = useState('')
  const [stageType, setStageType] = useState<EventStageType | ''>('')
  const [participationType, setParticipationType] = useState<
    EventParticipationType | ''
  >('')
  const [active, setActive] = useState<'true' | 'false' | ''>('')

  const eventsQuery = useAdminEvents({
    search: search.trim() || undefined,
    stageType,
    participationType,
    active,
  })

  const columns = useMemo<ColumnDef<AdminEvent, unknown>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Event / Program',
        cell: ({ row }) => (
          <div>
            <Link
              to={`/admin/events/${encodeURIComponent(row.original.eventId)}`}
              className="font-semibold text-ink hover:text-coral hover:underline"
            >
              {row.original.name}
            </Link>
            {row.original.code ? (
              <p className="text-xs text-ink-soft">{row.original.code}</p>
            ) : null}
          </div>
        ),
      },
      {
        accessorKey: 'participationType',
        header: 'Type',
        cell: ({ row }) => (
          <Badge variant="mask">
            {row.original.participationType === 'group' ? 'Group' : 'Individual'}
          </Badge>
        ),
      },
      {
        accessorKey: 'stageType',
        header: 'Stage',
        cell: ({ row }) => (
          <span className="capitalize">{row.original.stageType}</span>
        ),
      },
      {
        accessorKey: 'source',
        header: 'Source',
        cell: ({ row }) => (
          <Badge variant="neutral">{row.original.source}</Badge>
        ),
      },
      {
        accessorKey: 'active',
        header: 'Status',
        cell: ({ row }) =>
          row.original.active ? (
            <Badge variant="pine">Active</Badge>
          ) : (
            <Badge variant="neutral">Inactive</Badge>
          ),
      },
      {
        accessorKey: 'publishedResultStatus',
        header: 'Result',
        cell: ({ row }) =>
          row.original.publishedResultStatus ? (
            <Badge variant="violet">{row.original.publishedResultStatus}</Badge>
          ) : (
            <span className="text-xs text-ink-soft">—</span>
          ),
      },
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Link
              to={`/admin/events/${encodeURIComponent(row.original.eventId)}`}
              className="rounded-lg border border-line bg-cream px-2.5 py-1 text-xs font-semibold text-ink hover:bg-line/50"
            >
              Details
            </Link>
            <Link
              to={`/admin/events/${encodeURIComponent(row.original.eventId)}/entries`}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2.5 py-1 text-xs font-semibold text-coral hover:bg-cream"
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Entries
            </Link>
            <Link
              to={`/admin/events/${encodeURIComponent(row.original.eventId)}/results`}
              className="rounded-lg border border-line bg-paper px-2.5 py-1 text-xs font-semibold text-ink hover:bg-cream"
            >
              Results
            </Link>
          </div>
        ),
      },
    ],
    [],
  )

  return (
    <div className="space-y-6">
      <SectionHeading
        as="h1"
        eyebrow="Programs"
        title="Event Management"
        subtitle="Manage onstage events, view JSON-imported offstage items, and open participant entries."
        action={
          canWrite ? (
            <div className="flex flex-wrap gap-2">
              <Link
                to="/admin/imports"
                className="rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm font-semibold text-ink transition hover:bg-cream"
              >
                Import Offstage JSON
              </Link>
              <Link
                to="/admin/events/new"
                className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink/90"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create Onstage Event
              </Link>
            </div>
          ) : undefined
        }
      />

      <Card className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SearchInput
          id="admin-events-search"
          label="Event Name"
          value={search}
          onChange={setSearch}
          placeholder="Search events..."
        />
        <FilterSelect
          id="admin-events-stage"
          label="Stage Type"
          value={stageType}
          onChange={(val) => setStageType(val as EventStageType | '')}
          options={STAGE_OPTIONS}
        />
        <FilterSelect
          id="admin-events-participation"
          label="Participation"
          value={participationType}
          onChange={(val) =>
            setParticipationType(val as EventParticipationType | '')
          }
          options={PARTICIPATION_OPTIONS}
        />
        <FilterSelect
          id="admin-events-status"
          label="Status"
          value={active}
          onChange={(val) => setActive(val as 'true' | 'false' | '')}
          options={STATUS_OPTIONS}
        />
      </Card>

      {eventsQuery.isLoading ? (
        <LoadingSkeleton lines={6} label="Loading events" />
      ) : eventsQuery.isError ? (
        <ErrorState
          error={eventsQuery.error}
          onRetry={() => void eventsQuery.refetch()}
        />
      ) : !eventsQuery.data || eventsQuery.data.length === 0 ? (
        <EmptyState
          title="No events found"
          description="Create an onstage event or import offstage events via JSON Import."
        />
      ) : (
        <DataTable
          data={eventsQuery.data}
          columns={columns}
          getRowId={(row) => row.eventId}
        />
      )}
    </div>
  )
}
