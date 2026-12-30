import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertTriangle, ArrowLeft, UserPlus } from 'lucide-react'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { ErrorState } from '../../components/feedback/ErrorState'
import { SearchInput } from '../../components/navigation/SearchInput'
import { useAdminDepartments } from '../../features/admin/departments/queries'
import {
  useCreateStudent,
  useStudentLookup,
} from '../../features/admin/students/queries'
import {
  studentFormSchema,
  studentGenderValues,
  studentYearValues,
  type StudentFormValues,
} from '../../features/admin/students/schemas'

export function AdminStudentNewPage() {
  const navigate = useNavigate()
  const departmentsQuery = useAdminDepartments()
  const createMutation = useCreateStudent()
  const [lookupQuery, setLookupQuery] = useState('')
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      year: '1',
      departmentId: '',
      gender: 'female',
      fullName: '',
      studentCode: '',
    },
  })

  const selectedYear = watch('year')
  const selectedDepartmentId = watch('departmentId')
  const selectedGender = watch('gender')
  const typedName = watch('fullName')

  // Step 4: Search existing students by name or student code
  const existingLookup = useStudentLookup(lookupQuery, {
    departmentId: selectedDepartmentId || undefined,
    year: selectedYear,
    gender: selectedGender,
  })

  // Duplicate warning check when creating a new student
  const duplicateCheck = useStudentLookup(typedName, {
    departmentId: selectedDepartmentId || undefined,
  })

  const onSubmit = async (values: StudentFormValues) => {
    setSubmitError(null)
    try {
      const created = await createMutation.mutateAsync({
        year: values.year,
        departmentId: values.departmentId,
        gender: values.gender,
        fullName: values.fullName,
        studentCode: values.studentCode || undefined,
      })
      navigate(`/admin/students/${encodeURIComponent(created.studentId)}`)
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to create student.',
      )
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/admin/students"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to students
      </Link>

      <SectionHeading
        as="h1"
        eyebrow="Students"
        title="Add Student"
        subtitle="Select year, department, and gender, check existing students to avoid duplicates, or create a new profile."
      />

      {departmentsQuery.isError ? (
        <ErrorState
          error={departmentsQuery.error}
          onRetry={() => void departmentsQuery.refetch()}
        />
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        <Card className="space-y-4">
          <h2 className="font-display text-lg font-bold text-ink">
            1–3. Academic Details
          </h2>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="student-year"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                1. Year *
              </label>
              <select
                id="student-year"
                {...register('year')}
                className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
              >
                {studentYearValues.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
              {errors.year ? (
                <p className="mt-1 text-xs text-danger">{errors.year.message}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="student-department"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                2. Department *
              </label>
              <select
                id="student-department"
                {...register('departmentId')}
                className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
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
              {errors.departmentId ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.departmentId.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="student-gender"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                3. Gender *
              </label>
              <select
                id="student-gender"
                {...register('gender')}
                className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink capitalize focus:border-coral focus:outline-none"
              >
                {studentGenderValues.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              {errors.gender ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.gender.message}
                </p>
              ) : null}
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="font-display text-lg font-bold text-ink">
            4. Check Existing Students
          </h2>
          <SearchInput
            id="existing-student-lookup"
            label="Search by Name or Student Code"
            value={lookupQuery}
            onChange={setLookupQuery}
            placeholder="Type at least 2 characters to check existing records..."
          />

          {existingLookup.data && existingLookup.data.length > 0 ? (
            <div className="space-y-2 rounded-xl border border-line bg-cream/60 p-3">
              <p className="text-xs font-semibold text-ink-soft">
                Existing matching profiles (select to open instead of creating a duplicate):
              </p>
              <ul className="divide-y divide-line">
                {existingLookup.data.map((stu) => (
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
                        {stu.studentCode ? ` · ${stu.studentCode}` : ''}
                      </span>
                    </div>
                    <Link
                      to={`/admin/students/${encodeURIComponent(stu.studentId)}`}
                      className="rounded-lg border border-line bg-paper px-2.5 py-1 text-xs font-semibold text-coral hover:bg-cream"
                    >
                      Select
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Card>

        <Card className="space-y-4">
          <h2 className="font-display text-lg font-bold text-ink">
            5. Create New Student Profile
          </h2>

          {submitError ? (
            <div
              role="alert"
              className="rounded-xl border border-danger/25 bg-danger/10 p-3 text-sm text-danger"
            >
              {submitError}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="student-fullname"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Full Name *
              </label>
              <input
                id="student-fullname"
                type="text"
                {...register('fullName')}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
                placeholder="Enter full name"
              />
              {errors.fullName ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.fullName.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="student-code"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Student Code (Optional)
              </label>
              <input
                id="student-code"
                type="text"
                {...register('studentCode')}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
                placeholder="Register / admission code if applicable"
              />
            </div>
          </div>

          {duplicateCheck.data && duplicateCheck.data.length > 0 ? (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-amber/35 bg-amber/10 p-3 text-xs text-ink"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  Possible duplicate student found ({duplicateCheck.data.length})
                </p>
                <p className="mt-0.5 text-ink-soft">
                  Verify that this is not an existing student before creating a
                  new record. Records are never merged automatically.
                </p>
              </div>
            </div>
          ) : null}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSubmitting || createMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink/90 disabled:opacity-50"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              {isSubmitting || createMutation.isPending
                ? 'Creating...'
                : 'Create Student Profile'}
            </button>
          </div>
        </Card>
      </form>
    </div>
  )
}
