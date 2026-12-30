import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Award, Medal, Users } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { usePublicStudentProfile } from '../../features/public/students/hooks'

function positionLabel(pos: 1 | 2 | 3): string {
  if (pos === 1) return '1st Place'
  if (pos === 2) return '2nd Place'
  return '3rd Place'
}

export function StudentProfilePage() {
  const { studentId = '' } = useParams()
  const query = usePublicStudentProfile(studentId)
  const student = query.data

  return (
    <div className="space-y-6">
      <Link
        to="/leaderboard/students"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to leaderboard
      </Link>

      {query.isLoading ? (
        <LoadingSkeleton lines={5} label="Loading student profile" />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : !student ? (
        <EmptyState
          title="Student profile not found"
          description="No public profile was found for this student."
        />
      ) : (
        <div className="space-y-6">
          <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="mask">{student.departmentName}</Badge>
                <Badge variant="neutral">{student.year}</Badge>
              </div>
              <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                {student.name}
              </h1>
            </div>

            <div className="rounded-2xl border border-gold/40 bg-gold/15 px-5 py-3 text-left sm:text-right">
              <p className="text-xs font-semibold tracking-wide text-ink-soft uppercase">
                Total Individual Points
              </p>
              <p className="font-display text-2xl font-bold text-ink">
                {student.totalPoints}
              </p>
            </div>
          </Card>

          <section className="space-y-4">
            <SectionHeading
              title="Published Achievements"
              subtitle="Active published results earned by this participant."
            />

            {student.achievements.length === 0 ? (
              <EmptyState
                title="No published achievements yet"
                description="Active published results for this student will appear here."
                icon={<Award className="h-5 w-5" />}
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {student.achievements.map((item) => (
                  <Card
                    key={`${item.eventId}-${item.position}`}
                    as="article"
                    className="space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="gold" icon={<Medal className="h-3.5 w-3.5" />}>
                        {positionLabel(item.position)}
                      </Badge>
                      <span className="text-sm font-bold text-coral">
                        +{item.pointsEarned} pts
                      </span>
                    </div>

                    <div>
                      <Link
                        to={`/results/${encodeURIComponent(item.eventId)}`}
                        className="font-display text-lg font-bold text-ink hover:text-coral hover:underline"
                      >
                        {item.eventName}
                      </Link>
                      <div className="mt-1 flex flex-wrap gap-2 text-xs text-ink-soft">
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {item.stageType === 'onstage' ? 'Onstage' : 'Offstage'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {item.classification === 'group'
                            ? 'Group'
                            : 'Individual'}
                        </span>
                      </div>
                    </div>

                    {item.departmentLabel ? (
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-soft">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        Team: {item.departmentLabel}
                      </p>
                    ) : null}

                    {item.groupMembers && item.groupMembers.length > 0 ? (
                      <div className="border-t border-line pt-2.5 text-xs text-ink-soft">
                        <span className="font-semibold text-ink">
                          Group members:{' '}
                        </span>
                        {item.groupMembers.map((member, idx) => (
                          <span key={member.studentId}>
                            {idx > 0 ? ', ' : ''}
                            <Link
                              to={`/students/${encodeURIComponent(member.studentId)}`}
                              className="font-medium text-ink hover:text-coral hover:underline"
                            >
                              {member.name}
                            </Link>
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
