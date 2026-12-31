import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { ColumnDef } from '@tanstack/react-table'
import { Plus, UserX } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { DataTable } from '../../components/data-display/DataTable'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { FilterSelect } from '../../components/navigation/FilterBar'
import { Pagination } from '../../components/navigation/Pagination'
import { SearchInput } from '../../components/navigation/SearchInput'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'
import { useAdminDepartments } from '../../features/admin/departments/queries'
import {
  useAdminStudents,
  useDeactivateStudent,
} from '../../features/admin/students/queries'
import type {
  AdminStudent,
  StudentGender,
  StudentYear,
} from '../../features/admin/students/types'

const YEAR_OPTIONS = [
  { value: '', label: 'All years' },
  { value: '1', label: 'Year 1' },
  { value: '2', label: 'Year 2' },
  { value: '3', label: 'Year 3' },
  { value: 'PG1', label: 'PG1' },
  { value: 'PG2', label: 'PG2' },
] as const

const GENDER_OPTIONS = [
  { value: '', label: 'All genders' },
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'other', label: 'Other' },
] as const

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'true', label: 'Active' },
  { value: 'false', label: 'Inactive' },
] as const

export function AdminStudentsPage() {
  const { hasPermission } = useAdminAuth()
  const canWrite = hasPermission('students:write')

  const [search, setSearch] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [year, setYear] = useState<StudentYear | ''>('')
  const [gender, setGender] = useState<StudentGender | ''>('')
  const [active, setActive] = useState<'true' | 'false' | ''>('')
  const [page, setPage] = useState(1)
  const [studentToDeactivate, setStudentToDeactivate] =
    useState<AdminStudent | null>(null)
  const [mutationError, setMutationError] = useState<string | null>(null)

  const departmentsQuery = useAdminDepartments()
  const studentsQuery = useAdminStudents({
    search: search.trim() || undefined,
    departmentId: departmentId || undefined,
    year,
    gender,
    active,
    page,
    pageSize: 20,
  })
  const deactivateMutation = useDeactivateStudent()

  const departmentOptions = useMemo(
    () => [
      { value: '', label: 'All departments' },
      ...(departmentsQuery.data ?? []).map((dept) => ({
        value: dept.departmentId,
        label: dept.name,
      })),
    ],
    [departmentsQuery.data],
  )

  const columns = useMemo<ColumnDef<AdminStudent, unknown>[]>(
    () => [
      {
        accessorKey: 'fullName',
        header: 'Student',
        cell: ({ row }) => (
          <div>
            <Link
              to={`/admin/students/${encodeURIComponent(row.original.studentId)}`}
              className="font-semibold text-ink hover:text-coral hover:underline"
            >
              {row.original.fullName}
            </Link>
            {row.original.studentCode ? (
              <p className="text-xs text-ink-soft">{row.original.studentCode}</p>
            ) : null}
          </div>
        ),
      },
      {
        accessorKey: 'departmentName',
        header: 'Department',
      },
      {
        accessorKey: 'year',
        header: 'Year',
      },
      {
        accessorKey: 'gender',
        header: 'Gender',
        cell: ({ row }) => (
          <span className="capitalize">{row.original.gender}</span>
        ),
      },
      {
        accessorKey: 'active',
        header: 'Status',
        cell: ({ row }) =>
          row.original.active ? (
            <Badge variant="pine">Active</Badge>
          ) : (
            <Badge variant="neutral">Inactive</Badge>
          ),
      },
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Link
              to={`/admin/students/${encodeURIComponent(row.original.studentId)}`}
              className="rounded-lg border border-line bg-cream px-2.5 py-1 text-xs font-semibold text-ink hover:bg-line/50"
            >
              View / Edit
            </Link>
            {canWrite && row.original.active ? (
              <button
                type="button"
                onClick={() => {
                  setMutationError(null)
                  setStudentToDeactivate(row.original)
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-danger/25 px-2.5 py-1 text-xs font-semibold text-danger hover:bg-danger/10"
              >
                <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                Deactivate
              </button>
            ) : null}
          </div>
        ),
      },
    ],
    [canWrite],
  )

  const handleConfirmDeactivate = async () => {
    if (!studentToDeactivate) return
    setMutationError(null)
    try {
      await deactivateMutation.mutateAsync(studentToDeactivate.studentId)
      setStudentToDeactivate(null)
    } catch (err) {
      setMutationError(
        err instanceof Error ? err.message : 'Unable to deactivate student.',
      )
      setStudentToDeactivate(null)
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        as="h1"
        eyebrow="Records"
        title="Student Management"
        subtitle="Search, review, edit, and deactivate student profiles."
        action={
          canWrite ? (
            <Link
              to="/admin/students/new"
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink/90"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Student
            </Link>
          ) : undefined
        }
      />

      <Card className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <SearchInput
            id="admin-students-search"
            label="Name or Student Code"
            value={search}
            onChange={(val) => {
              setSearch(val)
              setPage(1)
            }}
            placeholder="Search student..."
            className="lg:col-span-2"
          />
          <FilterSelect
            id="admin-students-dept"
            label="Department"
            value={departmentId}
            onChange={(val) => {
              setDepartmentId(val)
              setPage(1)
            }}
            options={departmentOptions}
          />
          <FilterSelect
            id="admin-students-year"
            label="Year"
            value={year}
            onChange={(val) => {
              setYear(val as StudentYear | '')
              setPage(1)
            }}
            options={YEAR_OPTIONS}
          />
          <FilterSelect
            id="admin-students-gender"
            label="Gender"
            value={gender}
            onChange={(val) => {
              setGender(val as StudentGender | '')
              setPage(1)
            }}
            options={GENDER_OPTIONS}
          />
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <FilterSelect
            id="admin-students-status"
            label="Active Status"
            value={active}
            onChange={(val) => {
              setActive(val as 'true' | 'false' | '')
              setPage(1)
            }}
            options={STATUS_OPTIONS}
          />
        </div>
      </Card>

      {mutationError ? (
        <div
          role="alert"
          className="rounded-xl border border-danger/25 bg-danger/10 p-3.5 text-sm text-danger"
        >
          {mutationError}
        </div>
      ) : null}

      {studentsQuery.isLoading ? (
        <LoadingSkeleton lines={6} label="Loading students" />
      ) : studentsQuery.isError ? (
        <ErrorState
          error={studentsQuery.error}
          onRetry={() => void studentsQuery.refetch()}
        />
      ) : !studentsQuery.data || studentsQuery.data.items.length === 0 ? (
        <EmptyState
          title="No students found"
          description="No student profiles match your current filters."
        />
      ) : (
        <div className="space-y-4">
          <DataTable
            data={studentsQuery.data.items}
            columns={columns}
            getRowId={(row) => row.studentId}
          />
          <Pagination
            page={studentsQuery.data.page}
            totalPages={studentsQuery.data.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(studentToDeactivate)}
        title="Deactivate Student Profile"
        description={
          studentToDeactivate
            ? `Deactivate ${studentToDeactivate.fullName}? Historical achievements will be preserved, and the student will no longer appear for new entries.`
            : ''
        }
        confirmLabel="Deactivate Student"
        isPending={deactivateMutation.isPending}
        onConfirm={() => void handleConfirmDeactivate()}
        onCancel={() => setStudentToDeactivate(null)}
      />
    </div>
  )
}
