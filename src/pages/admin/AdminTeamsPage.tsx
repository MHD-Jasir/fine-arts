import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Trash2, Users } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { SearchInput } from '../../components/navigation/SearchInput'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'
import { useAdminDepartments } from '../../features/admin/departments/queries'
import {
  useAdminEvents,
  useCreateGroupEntry,
} from '../../features/admin/events/queries'
import { useStudentLookup } from '../../features/admin/students/queries'
import type { AdminStudent } from '../../features/admin/students/types'
import {
  loadDevStore,
  makeDevId,
  updateDevStore,
  type DevTeamRecord,
} from '../../features/admin/dev-store'
import { isApiConfigured } from '../../config/env'
import { isDevPreviewSessionActive } from '../../features/admin/auth/dev-preview'

export function AdminTeamsPage() {
  const { hasPermission } = useAdminAuth()
  const canWrite = hasPermission('entries:write') || hasPermission('events:write')

  const eventsQuery = useAdminEvents({ participationType: 'group' })
  const departmentsQuery = useAdminDepartments()

  const [selectedEventId, setSelectedEventId] = useState('')
  const [selectedDepartmentId, setSelectedDepartmentId] = useState('')
  const [teamName, setTeamName] = useState('')
  const [studentSearch, setStudentSearch] = useState('')
  const [members, setMembers] = useState<AdminStudent[]>([])
  const [teams, setTeams] = useState<DevTeamRecord[]>(() =>
    !isApiConfigured && isDevPreviewSessionActive() ? loadDevStore().teams : [],
  )
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const createGroupEntry = useCreateGroupEntry(selectedEventId)

  const studentLookup = useStudentLookup(
    studentSearch,
    selectedDepartmentId ? { departmentId: selectedDepartmentId } : undefined,
  )

  const groupEvents = useMemo(
    () => (eventsQuery.data ?? []).filter((e) => e.participationType === 'group'),
    [eventsQuery.data],
  )

  const activeDepartments = useMemo(
    () => (departmentsQuery.data ?? []).filter((d) => d.active),
    [departmentsQuery.data],
  )

  const handleAddMember = (student: AdminStudent) => {
    if (student.departmentId !== selectedDepartmentId) {
      setFeedback({
        type: 'error',
        message: 'All team members must belong to the same department.',
      })
      return
    }
    if (members.some((m) => m.studentId === student.studentId)) {
      setFeedback({
        type: 'error',
        message: 'A student cannot be added to the same team more than once.',
      })
      return
    }
    setFeedback(null)
    setMembers((prev) => [...prev, student])
    setStudentSearch('')
  }

  const handleSaveTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    setFeedback(null)
    if (!selectedEventId) {
      setFeedback({ type: 'error', message: 'Select a group program.' })
      return
    }
    if (!selectedDepartmentId) {
      setFeedback({ type: 'error', message: 'Select a department.' })
      return
    }
    if (members.length < 2) {
      setFeedback({
        type: 'error',
        message: 'A group team must have at least 2 members.',
      })
      return
    }

    try {
      await createGroupEntry.mutateAsync({
        departmentId: selectedDepartmentId,
        teamName: teamName.trim() || undefined,
        memberStudentIds: members.map((m) => m.studentId),
      })

      if (!isApiConfigured && isDevPreviewSessionActive()) {
        const ev = groupEvents.find((g) => g.eventId === selectedEventId)
        const dept = activeDepartments.find(
          (d) => d.departmentId === selectedDepartmentId,
        )
        const newTeam: DevTeamRecord = {
          teamId: makeDevId('team'),
          teamName:
            teamName.trim() || `${dept?.name ?? 'Department'} Team`,
          eventId: selectedEventId,
          eventName: ev?.name ?? selectedEventId,
          departmentId: selectedDepartmentId,
          departmentName: dept?.name ?? selectedDepartmentId,
          members: members.map((m) => ({
            studentId: m.studentId,
            fullName: m.fullName,
            year: m.year,
          })),
          createdAt: new Date().toISOString(),
        }
        const next = updateDevStore((prev) => ({
          ...prev,
          teams: [newTeam, ...prev.teams],
        }))
        setTeams(next.teams)
      }

      setTeamName('')
      setMembers([])
      setFeedback({
        type: 'success',
        message: 'Group team created and registered for the program.',
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to save group team.',
      })
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        as="h1"
        eyebrow="Participants"
        title="Group Teams"
        subtitle="Create and manage teams for group programs using existing student records."
      />

      {feedback ? (
        <div
          role="status"
          className={
            feedback.type === 'success'
              ? 'rounded-xl border border-pine/30 bg-pine/10 p-3 text-sm text-pine'
              : 'rounded-xl border border-danger/25 bg-danger/10 p-3 text-sm text-danger'
          }
        >
          {feedback.message}
        </div>
      ) : null}

      {canWrite ? (
        <Card className="space-y-4">
          <h2 className="font-display text-lg font-bold text-ink">
            Create Group Team
          </h2>
          <p className="text-xs text-ink-soft">
            Team rules: minimum 2 members, all members must belong to the same
            department (different study years are allowed), and no student can
            be added twice.
          </p>

          <form onSubmit={(e) => void handleSaveTeam(e)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="team-event"
                  className="mb-1 block text-xs font-semibold text-ink-soft"
                >
                  Group Program *
                </label>
                <select
                  id="team-event"
                  value={selectedEventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                >
                  <option value="">Select group program...</option>
                  {groupEvents.map((ev) => (
                    <option key={ev.eventId} value={ev.eventId}>
                      {ev.name} ({ev.stageType})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="team-dept"
                  className="mb-1 block text-xs font-semibold text-ink-soft"
                >
                  Department *
                </label>
                <select
                  id="team-dept"
                  value={selectedDepartmentId}
                  onChange={(e) => {
                    setSelectedDepartmentId(e.target.value)
                    setMembers([])
                  }}
                  className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                >
                  <option value="">Select department...</option>
                  {activeDepartments.map((d) => (
                    <option key={d.departmentId} value={d.departmentId}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="team-name"
                  className="mb-1 block text-xs font-semibold text-ink-soft"
                >
                  Team Name (Optional)
                </label>
                <input
                  id="team-name"
                  type="text"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. English Oppana Team A"
                  className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                />
              </div>
            </div>

            {selectedDepartmentId ? (
              <div className="space-y-3 rounded-xl border border-line bg-cream/50 p-4">
                <SearchInput
                  id="team-member-search"
                  label="Add Team Members (Same Department)"
                  value={studentSearch}
                  onChange={setStudentSearch}
                  placeholder="Search students in selected department..."
                />

                {studentLookup.data && studentLookup.data.length > 0 ? (
                  <ul className="max-h-48 divide-y divide-line overflow-y-auto rounded-xl border border-line bg-paper">
                    {studentLookup.data.map((stu) => {
                      const alreadyAdded = members.some(
                        (m) => m.studentId === stu.studentId,
                      )
                      return (
                        <li
                          key={stu.studentId}
                          className="flex items-center justify-between px-3 py-2 text-sm"
                        >
                          <div>
                            <span className="font-semibold text-ink">
                              {stu.fullName}
                            </span>
                            <span className="ml-2 text-xs text-ink-soft">
                              Year {stu.year}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={alreadyAdded}
                            onClick={() => handleAddMember(stu)}
                            className="inline-flex items-center gap-1 rounded-lg border border-line bg-cream px-2.5 py-1 text-xs font-semibold text-ink hover:bg-line/50 disabled:opacity-50"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            {alreadyAdded ? 'Added' : 'Add'}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                ) : null}

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-ink-soft">
                    Selected Members ({members.length})
                  </p>
                  {members.length === 0 ? (
                    <p className="text-xs text-ink-soft">
                      Select at least 2 students from the department.
                    </p>
                  ) : (
                    <ul className="flex flex-wrap gap-2">
                      {members.map((m) => (
                        <li
                          key={m.studentId}
                          className="inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink"
                        >
                          <span>
                            {m.fullName} (Yr {m.year})
                          </span>
                          <button
                            type="button"
                            aria-label={`Remove ${m.fullName}`}
                            onClick={() =>
                              setMembers((prev) =>
                                prev.filter((x) => x.studentId !== m.studentId),
                              )
                            }
                            className="text-danger hover:text-danger/80"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ) : null}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={createGroupEntry.isPending}
                className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink/90 disabled:opacity-50"
              >
                <Users className="h-4 w-4" aria-hidden="true" />
                {createGroupEntry.isPending ? 'Saving...' : 'Save Group Team'}
              </button>
            </div>
          </form>
        </Card>
      ) : null}

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink">
            Registered Group Teams
          </h2>
          <Link
            to="/admin/programs"
            className="text-xs font-semibold text-coral hover:underline"
          >
            Manage entries per program
          </Link>
        </div>

        {eventsQuery.isLoading ? (
          <LoadingSkeleton lines={4} label="Loading group teams" />
        ) : eventsQuery.isError ? (
          <ErrorState
            error={eventsQuery.error}
            onRetry={() => void eventsQuery.refetch()}
          />
        ) : teams.length === 0 ? (
          <EmptyState
            title="No group teams created yet"
            description="Create a team above or open any group program's Entries manager."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {teams.map((team) => (
              <div
                key={team.teamId}
                className="rounded-xl border border-line bg-cream/60 p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="mask">{team.departmentName}</Badge>
                  <span className="text-xs text-ink-soft">{team.eventName}</span>
                </div>
                <p className="font-display text-base font-bold text-ink">
                  {team.teamName}
                </p>
                <p className="text-xs text-ink-soft">
                  Members ({team.members.length}):{' '}
                  {team.members.map((m) => m.fullName).join(', ')}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
