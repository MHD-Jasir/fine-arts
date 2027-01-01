import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  MapPin,
  PauseCircle,
  PlayCircle,
  Printer,
  XCircle,
} from 'lucide-react'
import { env, isApiConfigured } from '../../config/env'
import { Badge, type BadgeVariant } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { FilterPills } from '../../components/navigation/FilterBar'
import { useSchedule } from '../../features/public/schedule/hooks'
import type { ScheduleItemStatus } from '../../features/public/schedule/types'
import { formatDateOnly } from '../../lib/utils'

function statusMeta(status: ScheduleItemStatus): {
  variant: BadgeVariant
  icon: typeof Clock
} {
  switch (status) {
    case 'Ongoing':
      return { variant: 'coral', icon: PlayCircle }
    case 'Delayed':
      return { variant: 'amber', icon: PauseCircle }
    case 'Completed':
      return { variant: 'pine', icon: CheckCircle2 }
    case 'Cancelled':
      return { variant: 'danger', icon: XCircle }
    case 'Scheduled':
    default:
      return { variant: 'mask', icon: Clock }
  }
}

export function SchedulePage() {
  const query = useSchedule()
  const [selectedDate, setSelectedDate] = useState<string>('all')

  const dates = useMemo(() => {
    const unique = Array.from(
      new Set((query.data ?? []).map((item) => item.date).filter(Boolean)),
    ).sort()
    return [
      { value: 'all', label: 'All dates' },
      ...unique.map((d) => ({ value: d, label: formatDateOnly(d) })),
    ]
  }, [query.data])

  const filteredItems = useMemo(() => {
    const items = query.data ?? []
    if (selectedDate === 'all') return items
    return items.filter((item) => item.date === selectedDate)
  }, [query.data, selectedDate])

  return (
    <div className="space-y-6">
      <SectionHeading
        as="h1"
        eyebrow="Stage & Venue"
        title="Competition Timetable"
        subtitle="Authoritative stage timings, venues, and live program statuses."
        action={
          isApiConfigured ? (
            <a
              href={`${env.VITE_API_BASE_URL.replace(/\/+$/, '')}/downloads/timetable.pdf`}
              target="_blank"
              rel="noreferrer"
              className="no-print inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink/90"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Timetable PDF
            </a>
          ) : (
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-cream"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print / Save PDF
            </button>
          )
        }
      />

      {query.isLoading ? (
        <LoadingSkeleton lines={6} label="Loading schedule" />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : !query.data || query.data.length === 0 ? (
        <EmptyState
          title="No schedule published yet"
          description="Stage timings and venue details will appear here once published."
          icon={<Calendar className="h-5 w-5" />}
        />
      ) : (
        <div className="space-y-5">
          {dates.length > 2 ? (
            <Card>
              <FilterPills
                label="Filter by Date"
                value={selectedDate}
                onChange={setSelectedDate}
                options={dates}
              />
            </Card>
          ) : null}

          <div className="space-y-3">
            {filteredItems.map((item) => {
              const meta = statusMeta(item.status)
              const StatusIcon = meta.icon
              return (
                <Card
                  key={item.scheduleId}
                  as="article"
                  className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={meta.variant}
                        icon={<StatusIcon className="h-3.5 w-3.5" />}
                      >
                        {item.status}
                      </Badge>
                      {item.stageType ? (
                        <Badge variant="neutral">
                          {item.stageType === 'onstage' ? 'Onstage' : 'Offstage'}
                        </Badge>
                      ) : null}
                    </div>
                    <h2 className="font-display text-lg font-bold text-ink">
                      {item.eventId ? (
                        <Link
                          to={`/results/${encodeURIComponent(item.eventId)}`}
                          className="hover:text-coral hover:underline"
                        >
                          {item.title}
                        </Link>
                      ) : (
                        item.title
                      )}
                    </h2>
                  </div>

                  <div className="flex flex-col gap-1 text-sm text-ink-soft sm:items-end">
                    <p className="inline-flex items-center gap-1.5 font-medium text-ink">
                      <Clock className="h-4 w-4 text-coral" aria-hidden="true" />
                      {formatDateOnly(item.date)}
                      {item.startTime ? ` · ${item.startTime}` : ''}
                      {item.endTime ? `–${item.endTime}` : ''}
                    </p>
                    <p className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-ink-soft" aria-hidden="true" />
                      {item.venue}
                    </p>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
