import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { ColumnDef } from '@tanstack/react-table'
import { Pencil, Plus, Power } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { DataTable } from '../../components/data-display/DataTable'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'
import {
  useAdminDepartments,
  useCreateDepartment,
  useSetDepartmentStatus,
  useUpdateDepartment,
} from '../../features/admin/departments/queries'
import {
  departmentSchema,
  type DepartmentFormValues,
} from '../../features/admin/departments/schemas'
import type { AdminDepartment } from '../../features/admin/departments/types'

export function AdminDepartmentsPage() {
  const { hasPermission } = useAdminAuth()
  const canWrite = hasPermission('departments:write')

  const departmentsQuery = useAdminDepartments()
  const createMutation = useCreateDepartment()
  const updateMutation = useUpdateDepartment()
  const statusMutation = useSetDepartmentStatus()

  const [editingDept, setEditingDept] = useState<AdminDepartment | null>(null)
  const [statusTarget, setStatusTarget] = useState<AdminDepartment | null>(null)
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: { name: '', code: '', displayOrder: 0 },
  })

  const startEdit = (dept: AdminDepartment) => {
    setEditingDept(dept)
    setFeedback(null)
    reset({
      name: dept.name,
      code: dept.code,
      displayOrder: dept.displayOrder,
    })
  }

  const cancelEdit = () => {
    setEditingDept(null)
    reset({ name: '', code: '', displayOrder: 0 })
  }

  const onSubmit = async (values: DepartmentFormValues) => {
    setFeedback(null)
    try {
      if (editingDept) {
        await updateMutation.mutateAsync({
          departmentId: editingDept.departmentId,
          payload: values,
        })
        setFeedback({ type: 'success', message: 'Department updated.' })
        cancelEdit()
      } else {
        await createMutation.mutateAsync(values)
        setFeedback({ type: 'success', message: 'Department created.' })
        reset({ name: '', code: '', displayOrder: 0 })
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to save department.',
      })
    }
  }

  const handleToggleStatus = async () => {
    if (!statusTarget) return
    setFeedback(null)
    try {
      await statusMutation.mutateAsync({
        departmentId: statusTarget.departmentId,
        active: !statusTarget.active,
      })
      setFeedback({
        type: 'success',
        message: `Department ${statusTarget.active ? 'deactivated' : 'activated'}.`,
      })
      setStatusTarget(null)
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Unable to update department status.',
      })
      setStatusTarget(null)
    }
  }

  const columns = useMemo<ColumnDef<AdminDepartment, unknown>[]>(
    () => [
      { accessorKey: 'displayOrder', header: 'Order' },
      {
        accessorKey: 'name',
        header: 'Department Name',
        cell: ({ row }) => (
          <span className="font-semibold text-ink">{row.original.name}</span>
        ),
      },
      { accessorKey: 'code', header: 'Code' },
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
      ...(canWrite
        ? [
            {
              id: 'actions',
              header: 'Actions',
              enableSorting: false,
              cell: ({ row }: { row: { original: AdminDepartment } }) => (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(row.original)}
                    className="inline-flex items-center gap-1 rounded-lg border border-line bg-cream px-2.5 py-1 text-xs font-semibold text-ink hover:bg-line/50"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusTarget(row.original)}
                    className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2.5 py-1 text-xs font-semibold text-ink-soft hover:bg-cream hover:text-ink"
                  >
                    <Power className="h-3.5 w-3.5" aria-hidden="true" />
                    {row.original.active ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              ),
            } satisfies ColumnDef<AdminDepartment, unknown>,
          ]
        : []),
    ],
    [canWrite],
  )

  return (
    <div className="space-y-6">
      <SectionHeading
        as="h1"
        eyebrow="Records"
        title="Department Management"
        subtitle="Create, edit, and activate or deactivate participating departments."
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
            {editingDept ? `Edit ${editingDept.name}` : 'Add Department'}
          </h2>
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-4 sm:items-end" noValidate>
            <div className="sm:col-span-2">
              <label
                htmlFor="dept-name"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Department Name *
              </label>
              <input
                id="dept-name"
                type="text"
                {...register('name')}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
                placeholder="e.g. English"
              />
              {errors.name ? (
                <p className="mt-1 text-xs text-danger">{errors.name.message}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="dept-code"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Code *
              </label>
              <input
                id="dept-code"
                type="text"
                {...register('code')}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
                placeholder="e.g. ENG"
              />
              {errors.code ? (
                <p className="mt-1 text-xs text-danger">{errors.code.message}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="dept-order"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Display Order *
              </label>
              <input
                id="dept-order"
                type="number"
                {...register('displayOrder', { valueAsNumber: true })}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
              />
              {errors.displayOrder ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.displayOrder.message}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2 sm:col-span-4 sm:justify-end">
              {editingDept ? (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="rounded-xl border border-line bg-cream px-4 py-2 text-sm font-semibold text-ink"
                >
                  Cancel
                </button>
              ) : null}
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-cream transition hover:bg-ink/90 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {editingDept ? 'Save Department' : 'Create Department'}
              </button>
            </div>
          </form>
        </Card>
      ) : null}

      {departmentsQuery.isLoading ? (
        <LoadingSkeleton lines={5} label="Loading departments" />
      ) : departmentsQuery.isError ? (
        <ErrorState
          error={departmentsQuery.error}
          onRetry={() => void departmentsQuery.refetch()}
        />
      ) : !departmentsQuery.data || departmentsQuery.data.length === 0 ? (
        <EmptyState
          title="No departments configured"
          description="Create departments to organize students, group entries, and leaderboards."
        />
      ) : (
        <DataTable
          data={departmentsQuery.data}
          columns={columns}
          getRowId={(row) => row.departmentId}
        />
      )}

      <ConfirmDialog
        open={Boolean(statusTarget)}
        title={
          statusTarget?.active
            ? 'Deactivate Department'
            : 'Activate Department'
        }
        description={
          statusTarget
            ? statusTarget.active
              ? `Deactivate ${statusTarget.name}? Referenced students, results, and penalties remain preserved.`
              : `Activate ${statusTarget.name} for the current festival edition?`
            : ''
        }
        confirmLabel={statusTarget?.active ? 'Deactivate' : 'Activate'}
        variant={statusTarget?.active ? 'danger' : 'primary'}
        isPending={statusMutation.isPending}
        onConfirm={() => void handleToggleStatus()}
        onCancel={() => setStatusTarget(null)}
      />
    </div>
  )
}
