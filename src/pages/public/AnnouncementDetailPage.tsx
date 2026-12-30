import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Megaphone } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { useAnnouncementDetail } from '../../features/public/announcements/hooks'
import { formatDateTime } from '../../lib/utils'

export function AnnouncementDetailPage() {
  const { announcementId = '' } = useParams()
  const query = useAnnouncementDetail(announcementId)
  const item = query.data

  return (
    <div className="space-y-6">
      <Link
        to="/announcements"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to announcements
      </Link>

      {query.isLoading ? (
        <LoadingSkeleton lines={6} label="Loading announcement" />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : !item ? (
        <EmptyState
          title="Announcement not found"
          description="This announcement may have been removed or is not published."
        />
      ) : (
        <Card as="article" className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={item.priority === 'high' ? 'coral' : 'violet'}
              icon={<Megaphone className="h-3.5 w-3.5" />}
            >
              {item.priority === 'high' ? 'Priority Notice' : item.type}
            </Badge>
            <span className="text-xs text-ink-soft">
              Published {formatDateTime(item.publishedAt)}
            </span>
          </div>

          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
            {item.title}
          </h1>

          <div className="whitespace-pre-line text-base leading-relaxed text-ink-soft">
            {item.body || item.summary}
          </div>

          {item.relatedEventId ? (
            <div className="border-t border-line pt-4">
              <Link
                to={`/results/${encodeURIComponent(item.relatedEventId)}`}
                className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-cream transition hover:bg-ink/90"
              >
                View {item.relatedEventName ?? 'Related Event'}
              </Link>
            </div>
          ) : null}
        </Card>
      )}
    </div>
  )
}
