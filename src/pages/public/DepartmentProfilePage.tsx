import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Award, Building2, Trophy } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { useDepartmentLeaderboard } from '../../features/public/leaderboards/hooks'
import { usePublicResults } from '../../features/public/results/hooks'

export function DepartmentProfilePage() {
  const { departmentId = '' } = useParams()
  const leaderboardQuery = useDepartmentLeaderboard()
  const resultsQuery = usePublicResults({
    department: departmentId,
  })

  const department = (leaderboardQuery.data ?? []).find(
    (d) =>
      d.departmentId === departmentId ||
      d.departmentName.toLowerCase() ===
        decodeURIComponent(departmentId).toLowerCase(),
  )

  const publishedResults = (resultsQuery.data ?? []).filter(
    (r) => r.status === 'published',
  )

  return (
    <div className="space-y-6">
      <Link
        to="/leaderboard/departments"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to department leaderboard
      </Link>

      {leaderboardQuery.isLoading ? (
        <LoadingSkeleton lines={5} label="Loading department performance" />
      ) : leaderboardQuery.isError ? (
        <ErrorState
          error={leaderboardQuery.error}
          onRetry={() => void leaderboardQuery.refetch()}
        />
      ) : !department ? (
        <EmptyState
          title="Department not found"
          description="No public performance record was found for this department."
          icon={<Building2 className="h-5 w-5" />}
        />
      ) : (
        <div className="space-y-6">
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="gold" icon={<Trophy className="h-3.5 w-3.5" />}>
                    Rank #{department.rank}
                  </Badge>
                </div>
                <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                  {department.departmentName}
                </h1>
              </div>
              <div className="rounded-2xl border border-line bg-cream/70 px-5 py-3 text-right">
                <p className="text-xs font-semibold uppercase text-ink-soft">
                  Final Points
                </p>
                <p className="font-display text-3xl font-bold text-ink">
                  {department.finalPoints}
                </p>
              </div>
            </div>

            <dl className="grid gap-3 border-t border-line pt-4 sm:grid-cols-3">
              <div className="rounded-xl border border-line bg-paper p-3">
                <dt className="text-xs text-ink-soft">Competition Points</dt>
                <dd className="font-display text-xl font-bold text-pine">
                  {department.earnedPoints}
                </dd>
              </div>
              <div className="rounded-xl border border-line bg-paper p-3">
                <dt className="text-xs text-ink-soft">Penalty Deductions</dt>
                <dd className="font-display text-xl font-bold text-danger">
                  {department.penaltyPoints > 0
                    ? `-${department.penaltyPoints}`
                    : '0'}
                </dd>
              </div>
              <div className="rounded-xl border border-line bg-paper p-3">
                <dt className="text-xs text-ink-soft">Current Rank</dt>
                <dd className="font-display text-xl font-bold text-ink">
                  #{department.rank}
                </dd>
              </div>
            </dl>
          </Card>

          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-coral" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-ink">
                Published Achievements
              </h2>
            </div>

            {resultsQuery.isLoading ? (
              <LoadingSkeleton lines={4} label="Loading department achievements" />
            ) : resultsQuery.isError ? (
              <ErrorState
                error={resultsQuery.error}
                onRetry={() => void resultsQuery.refetch()}
              />
            ) : publishedResults.length === 0 ? (
              <EmptyState
                title="No published achievements yet"
                description="Published program results involving this department will appear here."
              />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {publishedResults.map((item) => (
                  <Link
                    key={item.eventId}
                    to={`/results/${encodeURIComponent(item.eventId)}`}
                    className="rounded-xl border border-line bg-cream/60 p-4 transition hover:border-ink/30"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="neutral">
                        {item.stageType === 'onstage'
                          ? 'On-Stage'
                          : 'Off-Stage'}
                      </Badge>
                      <Badge variant="mask">
                        {item.classification === 'group'
                          ? 'Group'
                          : 'Individual'}
                      </Badge>
                    </div>
                    <p className="mt-2 font-display text-base font-bold text-ink">
                      {item.eventName}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}
