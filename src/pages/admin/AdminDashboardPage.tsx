import { Link } from 'react-router-dom'
import {
  Building2,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock,
  Medal,
  Megaphone,
  Plus,
  Users,
} from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'
import { useAdminDashboardSummary } from '../../features/admin/dashboard/queries'
import { formatDateTime } from '../../lib/utils'

export function AdminDashboardPage() {
  const { hasPermission } = useAdminAuth()
  const summaryQuery = useAdminDashboardSummary()
  const summary = summaryQuery.data

  return (
    <div className="space-y-8">
      <SectionHeading
        as="h1"
        eyebrow="Administration"
        title="Festival Dashboard"
        subtitle="Operational summary from the backend API and quick management actions."
      />

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        {hasPermission('students:write') ? (
          <Link
            to="/admin/students/new"
            className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink/90"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Student
          </Link>
        ) : null}
        {hasPermission('events:write') ? (
          <Link
            to="/admin/programs/new"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-cream"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Program
          </Link>
        ) : null}
        {hasPermission('results:write') || hasPermission('events:read') ? (
          <Link
            to="/admin/results"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-cream"
          >
            <Medal className="h-4 w-4 text-coral" aria-hidden="true" />
            Manage Results
          </Link>
        ) : null}
        {hasPermission('announcements:write') || hasPermission('events:write') ? (
          <Link
            to="/admin/announcements"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-cream"
          >
            <Megaphone className="h-4 w-4 text-violet" aria-hidden="true" />
            Add Announcement
          </Link>
        ) : null}
        {hasPermission('schedule:write') || hasPermission('events:write') ? (
          <Link
            to="/admin/schedule"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-cream"
          >
            <Calendar className="h-4 w-4 text-mask" aria-hidden="true" />
            Update Schedule
          </Link>
        ) : null}
      </div>

      {summaryQuery.isLoading ? (
        <LoadingSkeleton lines={6} label="Loading dashboard summary" />
      ) : summaryQuery.isError ? (
        <ErrorState
          error={summaryQuery.error}
          title="Dashboard summary unavailable"
          onRetry={() => void summaryQuery.refetch()}
        />
      ) : summary ? (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <Card className="space-y-1">
              <div className="flex items-center justify-between text-ink-soft">
                <span className="text-xs font-semibold uppercase">
                  Active Students
                </span>
                <Users className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="font-display text-3xl font-bold text-ink">
                {summary.totalActiveStudents}
              </p>
            </Card>

            <Card className="space-y-1">
              <div className="flex items-center justify-between text-ink-soft">
                <span className="text-xs font-semibold uppercase">
                  Active Departments
                </span>
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="font-display text-3xl font-bold text-ink">
                {summary.totalActiveDepartments}
              </p>
            </Card>

            <Card className="space-y-1">
              <div className="flex items-center justify-between text-ink-soft">
                <span className="text-xs font-semibold uppercase">
                  Active Events
                </span>
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="font-display text-3xl font-bold text-ink">
                {summary.totalActiveEvents}
              </p>
            </Card>

            <Card className="space-y-1">
              <div className="flex items-center justify-between text-ink-soft">
                <span className="text-xs font-semibold uppercase">
                  Published Results
                </span>
                <CheckCircle2 className="h-4 w-4 text-pine" aria-hidden="true" />
              </div>
              <p className="font-display text-3xl font-bold text-pine">
                {summary.publishedResultsCount}
              </p>
            </Card>

            {summary.draftResultsRequiringReviewCount !== undefined ? (
              <Card className="space-y-1">
                <div className="flex items-center justify-between text-ink-soft">
                  <span className="text-xs font-semibold uppercase">
                    Drafts for Review
                  </span>
                  <Clock className="h-4 w-4 text-amber" aria-hidden="true" />
                </div>
                <p className="font-display text-3xl font-bold text-ink">
                  {summary.draftResultsRequiringReviewCount}
                </p>
              </Card>
            ) : null}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="space-y-3">
              <h2 className="font-display text-lg font-bold text-ink">
                Upcoming Schedule Items
              </h2>
              {summary.upcomingScheduleItems.length === 0 ? (
                <p className="text-sm text-ink-soft">
                  No upcoming schedule items reported.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {summary.upcomingScheduleItems.map((item) => (
                    <li
                      key={item.scheduleId}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-ink">{item.title}</p>
                        <p className="text-xs text-ink-soft">
                          {item.date}
                          {item.startTime ? ` · ${item.startTime}` : ''} ·{' '}
                          {item.venue}
                        </p>
                      </div>
                      <Badge variant="mask">{item.status}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="space-y-3">
              <h2 className="font-display text-lg font-bold text-ink">
                Recent Announcements
              </h2>
              {summary.recentAnnouncements.length === 0 ? (
                <p className="text-sm text-ink-soft">
                  No recent announcements reported.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {summary.recentAnnouncements.map((ann) => (
                    <li
                      key={ann.announcementId}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm"
                    >
                      <span className="font-semibold text-ink">{ann.title}</span>
                      <span className="shrink-0 text-xs text-ink-soft">
                        {formatDateTime(ann.publishedAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {summary.recentActivity && summary.recentActivity.length > 0 ? (
            <Card className="space-y-3">
              <h2 className="font-display text-lg font-bold text-ink">
                Recent Administrative Activity
              </h2>
              <ul className="divide-y divide-line">
                {summary.recentActivity.map((act) => (
                  <li
                    key={act.id}
                    className="flex flex-col justify-between gap-1 py-2.5 text-sm sm:flex-row sm:items-center"
                  >
                    <div>
                      <span className="font-semibold text-ink">
                        {act.summary}
                      </span>
                      {act.actor ? (
                        <span className="ml-2 text-xs text-ink-soft">
                          by {act.actor}
                        </span>
                      ) : null}
                    </div>
                    <span className="text-xs text-ink-soft">
                      {formatDateTime(act.timestamp)}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
