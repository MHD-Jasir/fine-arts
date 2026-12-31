import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Save, UserX } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'
import { useAdminDepartments } from '../../features/admin/departments/queries'
import {
  useAdminStudentDetail,
  useDeactivateStudent,
  useUpdateStudent,
} from '../../features/admin/students/queries'
import {
  studentFormSchema,
  studentGenderValues,
  studentYearValues,
  type StudentFormValues,
} from '../../features/admin/students/schemas'
import { formatDateTime } from '../../lib/utils'

export function AdminStudentDetailPage() {
  const { studentId = '' } = useParams()
  const { hasPermission } = useAdminAuth()
  const canWrite = hasPermission('students:write')

  const studentQuery = useAdminStudentDetail(studentId)
  const departmentsQuery = useAdminDepartments()
  const updateMutation = useUpdateStudent(studentId)
  const deactivateMutation = useDeactivateStudent()

  const [confirmDeactivate, setConfirmDeactivate] = useState(false)
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
  })

  const student = studentQuery.data

  useEffect(() => {
    if (student) {
      reset({
        fullName: student.fullName,
        studentCode: student.studentCode ?? '',
        departmentId: student.departmentId,
        year: student.year,
        gender: student.gender,
      })
    }
  }, [student, reset])

  const onSubmit = async (values: StudentFormValues) => {
    setFeedback(null)
    try {
      await updateMutation.mutateAsync({
        fullName: values.fullName,
        studentCode: values.studentCode || undefined,
        departmentId: values.departmentId,
        year: values.year,
        gender: values.gender,
      })
      setFeedback({ type: 'success', message: 'Student profile updated.' })
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to update student.',
      })
    }
  }

  const handleDeactivate = async () => {
    setFeedback(null)
    try {
      await deactivateMutation.mutateAsync(studentId)
      setConfirmDeactivate(false)
      setFeedback({ type: 'success', message: 'Student profile deactivated.' })
    } catch (err) {
      setConfirmDeactivate(false)
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to deactivate student.',
      })
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/admin/students"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to students
      </Link>

      {studentQuery.isLoading ? (
        <LoadingSkeleton lines={6} label="Loading student detail" />
      ) : studentQuery.isError ? (
        <ErrorState
          error={studentQuery.error}
          onRetry={() => void studentQuery.refetch()}
        />
      ) : !student ? null : (
        <div className="space-y-6">
          <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                {student.active ? (
                  <Badge variant="pine">Active</Badge>
                ) : (
                  <Badge variant="neutral">Inactive</Badge>
                )}
                <Badge variant="mask">{student.departmentName}</Badge>
                <Badge variant="neutral">Year {student.year}</Badge>
              </div>
              <h1 className="font-display text-2xl font-bold text-ink">
                {student.fullName}
              </h1>
              <p className="text-xs text-ink-soft">
                Created: {formatDateTime(student.createdAt)} · Updated:{' '}
                {formatDateTime(student.updatedAt)}
              </p>
            </div>

            {canWrite && student.active ? (
              <button
                type="button"
                onClick={() => setConfirmDeactivate(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-danger/25 px-3.5 py-2 text-sm font-semibold text-danger hover:bg-danger/10"
              >
                <UserX className="h-4 w-4" aria-hidden="true" />
                Deactivate
              </button>
            ) : null}
          </Card>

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

          <Card className="space-y-4">
            <h2 className="font-display text-lg font-bold text-ink">
              Profile Details
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="edit-fullname"
                    className="mb-1.5 block text-xs font-semibold text-ink-soft"
                  >
                    Full Name *
                  </label>
                  <input
                    id="edit-fullname"
                    type="text"
                    disabled={!canWrite}
                    {...register('fullName')}
                    className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink disabled:opacity-60"
                  />
                  {errors.fullName ? (
                    <p className="mt-1 text-xs text-danger">
                      {errors.fullName.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="edit-code"
                    className="mb-1.5 block text-xs font-semibold text-ink-soft"
                  >
                    Student Code
                  </label>
                  <input
                    id="edit-code"
                    type="text"
                    disabled={!canWrite}
                    {...register('studentCode')}
                    className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-department"
                    className="mb-1.5 block text-xs font-semibold text-ink-soft"
                  >
                    Department *
                  </label>
                  <select
                    id="edit-department"
                    disabled={!canWrite}
                    {...register('departmentId')}
                    className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink disabled:opacity-60"
                  >
                    {(departmentsQuery.data ?? []).map((dept) => (
                      <option key={dept.departmentId} value={dept.departmentId}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="edit-year"
                      className="mb-1.5 block text-xs font-semibold text-ink-soft"
                    >
                      Year *
                    </label>
                    <select
                      id="edit-year"
                      disabled={!canWrite}
                      {...register('year')}
                      className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink disabled:opacity-60"
                    >
                      {studentYearValues.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="edit-gender"
                      className="mb-1.5 block text-xs font-semibold text-ink-soft"
                    >
                      Gender *
                    </label>
                    <select
                      id="edit-gender"
                      disabled={!canWrite}
                      {...register('gender')}
                      className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink capitalize disabled:opacity-60"
                    >
                      {studentGenderValues.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {canWrite ? (
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmitting || updateMutation.isPending}
                    className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-cream transition hover:bg-ink/90 disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              ) : null}
            </form>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="space-y-3">
              <h2 className="font-display text-lg font-bold text-ink">
                Event Participations
              </h2>
              {student.participations.length === 0 ? (
                <p className="text-sm text-ink-soft">
                  No event entries recorded yet.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {student.participations.map((part) => (
                    <li
                      key={part.entryId}
                      className="flex items-center justify-between py-2.5 text-sm"
                    >
                      <Link
                        to={`/admin/events/${encodeURIComponent(part.eventId)}`}
                        className="font-semibold text-ink hover:text-coral hover:underline"
                      >
                        {part.eventName}
                      </Link>
                      <span className="text-xs text-ink-soft capitalize">
                        {part.stageType} · {part.participationType}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="space-y-3">
              <h2 className="font-display text-lg font-bold text-ink">
                Achievements
              </h2>
              {student.achievements.length === 0 ? (
                <p className="text-sm text-ink-soft">
                  No published achievements yet.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {student.achievements.map((ach) => (
                    <li
                      key={`${ach.eventId}-${ach.position}`}
                      className="flex items-center justify-between py-2.5 text-sm"
                    >
                      <span className="font-semibold text-ink">
                        {ach.eventName}
                      </span>
                      <span className="text-xs font-bold text-coral">
                        #{ach.position} · {ach.pointsEarned} pts
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmDeactivate}
        title="Deactivate Student Profile"
        description="Are you sure you want to deactivate this student? Historical achievements will remain intact."
        confirmLabel="Deactivate"
        isPending={deactivateMutation.isPending}
        onConfirm={() => void handleDeactivate()}
        onCancel={() => setConfirmDeactivate(false)}
      />
    </div>
  )
}
