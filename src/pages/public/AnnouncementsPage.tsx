import { Link } from 'react-router-dom'
import { ArrowRight, Megaphone } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { useAnnouncements } from '../../features/public/announcements/hooks'
import { formatDateTime } from '../../lib/utils'

export function AnnouncementsPage() {
  const query = useAnnouncements()

  return (
    <div className="space-y-6">
      <SectionHeading
        as="h1"
        eyebrow="Notice Board"
        title="Announcements"
        subtitle="Official updates, schedule changes, and notices published for participants and visitors."
      />

      {query.isLoading ? (
        <LoadingSkeleton lines={5} label="Loading announcements" />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : !query.data || query.data.length === 0 ? (
        <EmptyState
          title="No published announcements"
          description="Official festival announcements will appear here once published."
          icon={<Megaphone className="h-5 w-5" />}
        />
      ) : (
        <div className="space-y-4">
          {query.data.map((item) => (
            <Card
              key={item.announcementId}
              as="article"
              className={
                item.priority === 'high' ? 'border-coral/40 bg-paper' : undefined
              }
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={item.priority === 'high' ? 'coral' : 'violet'}
                      icon={<Megaphone className="h-3.5 w-3.5" />}
                    >
                      {item.priority === 'high' ? 'Priority' : item.type}
                    </Badge>
                    <span className="text-xs text-ink-soft">
                      {formatDateTime(item.publishedAt)}
                    </span>
                  </div>

                  <h2 className="font-display text-xl font-bold text-ink">
                    <Link
                      to={`/announcements/${encodeURIComponent(item.announcementId)}`}
                      className="hover:text-coral hover:underline"
                    >
                      {item.title}
                    </Link>
                  </h2>

                  <p className="text-sm text-ink-soft">{item.summary}</p>

                  {item.relatedEventId ? (
                    <p className="text-xs">
                      Related event:{' '}
                      <Link
                        to={`/results/${encodeURIComponent(item.relatedEventId)}`}
                        className="font-semibold text-coral hover:underline"
                      >
                        {item.relatedEventName ?? 'View event result'}
                      </Link>
                    </p>
                  ) : null}
                </div>

                <Link
                  to={`/announcements/${encodeURIComponent(item.announcementId)}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-line bg-cream px-3.5 py-2 text-sm font-semibold text-ink transition hover:bg-line/50"
                >
                  Read more
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
