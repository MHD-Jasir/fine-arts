import { useState } from 'react'
import { ScrollText } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { Pagination } from '../../components/navigation/Pagination'
import { SearchInput } from '../../components/navigation/SearchInput'
import { useAdminAuditLogs } from '../../features/admin/system/queries'
import { formatDateTime } from '../../lib/utils'

export function AdminAuditLogsPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const query = useAdminAuditLogs({
    search: search.trim() || undefined,
    page,
    pageSize: 20,
  })

  return (
    <div className="space-y-6">
      <SectionHeading
        as="h1"
        eyebrow="Security & Audit"
        title="Audit Logs"
        subtitle="Administrative activity history exposed by the backend."
      />

      <Card>
        <SearchInput
          id="audit-log-search"
          label="Search Activity"
          value={search}
          onChange={(val) => {
            setSearch(val)
            setPage(1)
          }}
          placeholder="Search action, actor, or summary..."
          className="max-w-md"
        />
      </Card>

      {query.isLoading ? (
        <LoadingSkeleton lines={6} label="Loading audit logs" />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : !query.data || query.data.items.length === 0 ? (
        <EmptyState
          title="No audit log entries"
          description="Administrative actions will appear here when recorded by the backend."
          icon={<ScrollText className="h-5 w-5" />}
        />
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            {query.data.items.map((log) => (
              <Card key={log.logId} className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="violet">{log.action}</Badge>
                    <Badge variant="neutral">{log.entityType}</Badge>
                  </div>
                  <span className="text-xs text-ink-soft">
                    {formatDateTime(log.createdAt)}
                  </span>
                </div>
                <p className="text-sm font-semibold text-ink">{log.summary}</p>
                <p className="text-xs text-ink-soft">
                  Actor: {log.actorEmail} ({log.actorRole})
                </p>
              </Card>
            ))}
          </div>

          <Pagination
            page={query.data.page}
            totalPages={query.data.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  )
}
