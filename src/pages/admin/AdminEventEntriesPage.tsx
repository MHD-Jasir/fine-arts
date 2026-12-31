import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Users } from 'lucide-react'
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
  useAdminEventDetail,
  useCreateGroupEntry,
  useCreateIndividualEntry,
  useEventEntries,
  useRemoveEventEntry,
  useRemoveGroupMember,
} from '../../features/admin/events/queries'
import { useStudentLookup } from '../../features/admin/students/queries'
import type { AdminStudent } from '../../features/admin/students/types'

export function AdminEventEntriesPage() {
  const { eventId = '' } = useParams()
  const { hasPermission } = useAdminAuth()
  const canWrite = hasPermission('entries:write')

  const eventQuery = useAdminEventDetail(eventId)
  const entriesQuery = useEventEntries(eventId)
  const departmentsQuery = useAdminDepartments()

  const createIndividualMutation = useCreateIndividualEntry(eventId)
  const createGroupMutation = useCreateGroupEntry(eventId)
  const removeEntryMutation = useRemoveEventEntry(eventId)
  const removeMemberMutation = useRemoveGroupMember(eventId)

  const [studentSearch, setStudentSearch] = useState('')
  const [selectedDepartmentId, setSelectedDepartmentId] = useState('')
  const [selectedGroupMembers, setSelectedGroupMembers] = useState<
    AdminStudent[]
  >([])
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const event = eventQuery.data
  const isGroup = event?.participationType === 'group'

  const studentLookup = useStudentLookup(
    studentSearch,
    isGroup && selectedDepartmentId
      ? { departmentId: selectedDepartmentId }
      : undefined,
  )

  const selectedDepartmentName =
    (departmentsQuery.data ?? []).find(
      (d) => d.departmentId === selectedDepartmentId,
    )?.name ?? ''

  const handleAddIndividual = async (student: AdminStudent) => {
    setFeedback(null)
    try {
      await createIndividualMutation.mutateAsync({
        studentId: student.studentId,
      })
      setStudentSearch('')
      setFeedback({
        type: 'success',
        message: `Added ${student.fullName} to ${event?.name ?? 'event'}.`,
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to add participant.',
      })
    }
  }

  const handleAddMemberToDraftGroup = (student: AdminStudent) => {
    if (
      selectedGroupMembers.some((m) => m.studentId === student.studentId)
    ) {
      return
    }
    setSelectedGroupMembers((prev) => [...prev, student])
    setStudentSearch('')
  }

  const handleRemoveDraftMember = (studentId: string) => {
    setSelectedGroupMembers((prev) =>
      prev.filter((m) => m.studentId !== studentId),
    )
  }

  const handleSaveGroupEntry = async () => {
    if (!selectedDepartmentId || selectedGroupMembers.length === 0) return
    setFeedback(null)
    try {
      await createGroupMutation.mutateAsync({
        departmentId: selectedDepartmentId,
        memberStudentIds: selectedGroupMembers.map((m) => m.studentId),
      })
      setSelectedGroupMembers([])
      setFeedback({
        type: 'success',
        message: `Group entry for ${selectedDepartmentName} saved.`,
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to save group entry.',
      })
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to={`/admin/events/${encodeURIComponent(eventId)}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to event
      </Link>

      {eventQuery.isLoading ? (
        <LoadingSkeleton lines={4} label="Loading event" />
      ) : eventQuery.isError ? (
        <ErrorState
          error={eventQuery.error}
          onRetry={() => void eventQuery.refetch()}
        />
      ) : !event ? null : (
        <>
          <SectionHeading
            as="h1"
            eyebrow={isGroup ? 'Group Entries' : 'Individual Entries'}
            title={`${event.name} · Entries`}
            subtitle={
              isGroup
                ? 'Select a department as the team name, then search and add existing student members.'
                : 'Search and add existing students as individual participants.'
            }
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
              {isGroup ? (
                <>
                  <h2 className="font-display text-lg font-bold text-ink">
                    Create Group Entry
                  </h2>
                  <div>
                    <label
                      htmlFor="group-department"
                      className="mb-1.5 block text-xs font-semibold text-ink-soft"
                    >
                      Department (Displayed Team Name) *
                    </label>
                    <select
                      id="group-department"
                      value={selectedDepartmentId}
                      onChange={(e) => {
                        setSelectedDepartmentId(e.target.value)
                        setSelectedGroupMembers([])
                      }}
                      className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
                    >
                      <option value="">Select department</option>
                      {(departmentsQuery.data ?? [])
                        .filter((d) => d.active)
                        .map((dept) => (
                          <option key={dept.departmentId} value={dept.departmentId}>
                            {dept.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  {selectedDepartmentId ? (
                    <>
                      <SearchInput
                        id="group-member-search"
                        label="Search & Add Group Members"
                        value={studentSearch}
                        onChange={setStudentSearch}
                        placeholder="Type student name or code..."
                      />

                      {studentLookup.data && studentLookup.data.length > 0 ? (
                        <ul className="divide-y divide-line rounded-xl border border-line bg-cream/60 px-3">
                          {studentLookup.data.map((stu) => (
                            <li
                              key={stu.studentId}
                              className="flex items-center justify-between gap-2 py-2 text-sm"
                            >
                              <div>
                                <span className="font-semibold text-ink">
                                  {stu.fullName}
                                </span>
                                <span className="ml-2 text-xs text-ink-soft">
                                  {stu.departmentName} · Year {stu.year}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleAddMemberToDraftGroup(stu)}
                                className="inline-flex items-center gap-1 rounded-lg bg-ink px-2.5 py-1 text-xs font-semibold text-cream"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                Add
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      {/* Group Entry Preview */}
                      <div className="rounded-xl border border-line bg-cream/50 p-4">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold tracking-wide text-ink-soft uppercase">
                            Group Entry Preview
                          </p>
                          <Badge variant="mask">
                            {selectedGroupMembers.length} members
                          </Badge>
                        </div>
                        <div className="mt-2 font-mono text-xs text-ink">
                          <p className="font-bold">{event.name}</p>
                          <p className="pl-3">
                            Department: {selectedDepartmentName}
                          </p>
                          {selectedGroupMembers.length === 0 ? (
                            <p className="pl-6 text-ink-soft">
                              No members selected yet.
                            </p>
                          ) : (
                            <ul className="mt-1 space-y-1 pl-6">
                              {selectedGroupMembers.map((m) => (
                                <li
                                  key={m.studentId}
                                  className="flex items-center justify-between"
                                >
                                  <span>- {m.fullName}</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveDraftMember(m.studentId)
                                    }
                                    className="font-sans text-xs font-semibold text-danger hover:underline"
                                  >
                                    Remove
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={
                            selectedGroupMembers.length === 0 ||
                            createGroupMutation.isPending
                          }
                          onClick={() => void handleSaveGroupEntry()}
                          className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-cream disabled:opacity-50"
                        >
                          <Users className="h-4 w-4" aria-hidden="true" />
                          {createGroupMutation.isPending
                            ? 'Saving...'
                            : 'Save Group Entry'}
                        </button>
                      </div>
                    </>
                  ) : null}
                </>
              ) : (
                <>
                  <h2 className="font-display text-lg font-bold text-ink">
                    Add Individual Participant
                  </h2>
                  <SearchInput
                    id="individual-entry-search"
                    label="Search Existing Student"
                    value={studentSearch}
                    onChange={setStudentSearch}
                    placeholder="Type student name or code..."
                  />
                  {studentLookup.data && studentLookup.data.length > 0 ? (
                    <ul className="divide-y divide-line rounded-xl border border-line bg-cream/60 px-3">
                      {studentLookup.data.map((stu) => (
                        <li
                          key={stu.studentId}
                          className="flex items-center justify-between gap-2 py-2.5 text-sm"
                        >
                          <div>
                            <span className="font-semibold text-ink">
                              {stu.fullName}
                            </span>
                            <span className="ml-2 text-xs text-ink-soft">
                              {stu.departmentName} · Year {stu.year}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={createIndividualMutation.isPending}
                            onClick={() => void handleAddIndividual(stu)}
                            className="inline-flex items-center gap-1 rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-cream disabled:opacity-50"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            Add Entry
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </>
              )}
            </Card>
          ) : null}

          <Card className="space-y-4">
            <h2 className="font-display text-lg font-bold text-ink">
              Saved Entries ({entriesQuery.data?.length ?? 0})
            </h2>

            {entriesQuery.isLoading ? (
              <LoadingSkeleton lines={4} label="Loading entries" />
            ) : entriesQuery.isError ? (
              <ErrorState
                error={entriesQuery.error}
                onRetry={() => void entriesQuery.refetch()}
              />
            ) : !entriesQuery.data || entriesQuery.data.length === 0 ? (
              <EmptyState
                title="No entries yet"
                description="Add individual or group entries above before recording results."
              />
            ) : (
              <div className="space-y-3">
                {entriesQuery.data.map((entry) => (
                  <div
                    key={entry.entryId}
                    className="rounded-xl border border-line bg-cream/50 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-ink">
                          {entry.participationType === 'group'
                            ? `Department: ${entry.departmentName}`
                            : entry.members[0]?.fullName ?? 'Participant'}
                        </p>
                        {entry.participationType === 'individual' ? (
                          <p className="text-xs text-ink-soft">
                            {entry.departmentName}
                            {entry.members[0]?.year
                              ? ` · Year ${entry.members[0].year}`
                              : ''}
                          </p>
                        ) : null}
                      </div>
                      {canWrite ? (
                        <button
                          type="button"
                          onClick={() =>
                            void removeEntryMutation.mutateAsync(entry.entryId)
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-danger/25 px-2.5 py-1 text-xs font-semibold text-danger hover:bg-danger/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Remove
                        </button>
                      ) : null}
                    </div>

                    {entry.participationType === 'group' ? (
                      <ul className="mt-2 space-y-1 border-t border-line pt-2 text-xs text-ink">
                        {entry.members.map((member) => (
                          <li
                            key={member.studentId}
                            className="flex items-center justify-between"
                          >
                            <span>
                              - {member.fullName} (Year {member.year})
                            </span>
                            {canWrite && entry.members.length > 1 ? (
                              <button
                                type="button"
                                onClick={() =>
                                  void removeMemberMutation.mutateAsync({
                                    entryId: entry.entryId,
                                    studentId: member.studentId,
                                  })
                                }
                                className="text-danger hover:underline"
                              >
                                Remove member
                              </button>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  )
}
