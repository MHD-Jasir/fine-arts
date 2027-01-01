import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertTriangle, MinusCircle, Pencil, RotateCcw } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'
import { useAdminDepartments } from '../../features/admin/departments/queries'
import {
  useAdminPenalties,
  useCreatePenalty,
  useReversePenalty,
  useUpdatePenalty,
} from '../../features/admin/penalties/queries'
import {
  penaltyFormSchema,
  type PenaltyFormValues,
} from '../../features/admin/penalties/schemas'
import type { DepartmentPenalty } from '../../features/admin/penalties/types'
import { formatDateTime } from '../../lib/utils'

export function AdminPenaltiesPage() {
  const { hasPermission } = useAdminAuth()
  const canWrite = hasPermission('penalties:write') || hasPermission('departments:write')

  const departmentsQuery = useAdminDepartments()
  const penaltiesQuery = useAdminPenalties()
  const createMutation = useCreatePenalty()
  const updateMutation = useUpdatePenalty()
  const reverseMutation = useReversePenalty()

  const [editingPenalty, setEditingPenalty] = useState<DepartmentPenalty | null>(
    null,
  )
  const [pendingSubmit, setPendingSubmit] = useState<PenaltyFormValues | null>(
    null,
  )
  const [reverseTarget, setReverseTarget] = useState<DepartmentPenalty | null>(
    null,
  )
  const [reverseReason, setReverseReason] = useState('')
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<PenaltyFormValues>({
    resolver: zodResolver(penaltyFormSchema),
    defaultValues: { departmentId: '', deductionAmount: 1, remarks: '' },
  })

  const onFormSubmit = (values: PenaltyFormValues) => {
    setFeedback(null)
    setPendingSubmit(values)
  }

  const handleConfirmPenalty = async () => {
    if (!pendingSubmit) return
    try {
      if (editingPenalty) {
        await updateMutation.mutateAsync({
          penaltyId: editingPenalty.penaltyId,
          payload: pendingSubmit,
        })
        setEditingPenalty(null)
        setFeedback({
          type: 'success',
          message: 'Department penalty updated.',
        })
      } else {
        await createMutation.mutateAsync(pendingSubmit)
        setFeedback({
          type: 'success',
          message: 'Department penalty applied.',
        })
      }
      setPendingSubmit(null)
      reset({ departmentId: '', deductionAmount: 1, remarks: '' })
    } catch (err) {
      setPendingSubmit(null)
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to save penalty.',
      })
    }
  }

  const handleConfirmReverse = async () => {
    if (!reverseTarget || reverseReason.trim().length < 5) return
    setFeedback(null)
    try {
      await reverseMutation.mutateAsync({
        penaltyId: reverseTarget.penaltyId,
        payload: { reason: reverseReason.trim() },
      })
      setReverseTarget(null)
      setReverseReason('')
      setFeedback({
        type: 'success',
        message: 'Penalty reversed and original record preserved.',
      })
    } catch (err) {
      setReverseTarget(null)
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to reverse penalty.',
      })
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        as="h1"
        eyebrow="Standings Adjustments"
        title="Department Penalties"
        subtitle="Apply positive deduction amounts with mandatory remarks, or reverse an existing penalty with a correction reason."
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-amber/35 bg-amber/10 p-3.5 text-xs text-ink">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber" aria-hidden="true" />
        <p>
          Department penalties directly reduce the department&apos;s final score
          on the public leaderboard. Enter a <strong>positive</strong>{' '}
          deduction amount; the backend applies the subtraction. Remarks and
          admin identity remain private.
        </p>
      </div>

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
            Add Department Penalty
          </h2>
          <form
            onSubmit={handleSubmit(onFormSubmit)}
            className="grid gap-4 sm:grid-cols-3"
            noValidate
          >
            <div>
              <label
                htmlFor="penalty-dept"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Department *
              </label>
              <select
                id="penalty-dept"
                {...register('departmentId')}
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
              {errors.departmentId ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.departmentId.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="penalty-amount"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Deduction Amount (Positive) *
              </label>
              <input
                id="penalty-amount"
                type="number"
                min={1}
                step="any"
                {...register('deductionAmount', { valueAsNumber: true })}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
              />
              {errors.deductionAmount ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.deductionAmount.message}
                </p>
              ) : null}
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="penalty-remarks"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Mandatory Remarks / Justification *
              </label>
              <textarea
                id="penalty-remarks"
                rows={2}
                {...register('remarks')}
                placeholder="Reason for deduction (private admin record)..."
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
              />
              {errors.remarks ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.remarks.message}
                </p>
              ) : null}
            </div>

            <div className="flex justify-end sm:col-span-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-danger px-4 py-2.5 text-sm font-semibold text-cream hover:bg-danger/90"
              >
                <MinusCircle className="h-4 w-4" aria-hidden="true" />
                Review & Apply Penalty
              </button>
            </div>
          </form>
        </Card>
      ) : null}

      {penaltiesQuery.isLoading ? (
        <LoadingSkeleton lines={5} label="Loading penalties" />
      ) : penaltiesQuery.isError ? (
        <ErrorState
          error={penaltiesQuery.error}
          onRetry={() => void penaltiesQuery.refetch()}
        />
      ) : !penaltiesQuery.data || penaltiesQuery.data.length === 0 ? (
        <EmptyState
          title="No department penalties recorded"
          description="Applied deductions and reversals will appear here."
        />
      ) : (
        <div className="space-y-3">
          {penaltiesQuery.data.map((pen) => (
            <Card
              key={pen.penaltyId}
              className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-bold text-ink">
                    {pen.departmentName}
                  </span>
                  <Badge variant={pen.reversed ? 'neutral' : 'danger'}>
                    {pen.reversed ? 'Reversed' : `-${pen.deductionAmount} pts`}
                  </Badge>
                </div>
                <p className="text-sm text-ink-soft">{pen.remarks}</p>
                <p className="text-xs text-ink-soft">
                  By {pen.adminName} · {formatDateTime(pen.createdAt)}
                  {pen.reversed && pen.reversalReason
                    ? ` · Reversal reason: ${pen.reversalReason}`
                    : ''}
                </p>
              </div>

              {canWrite && !pen.reversed ? (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPenalty(pen)
                      reset({
                        departmentId: pen.departmentId,
                        deductionAmount: pen.deductionAmount,
                        remarks: pen.remarks,
                      })
                    }}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-line bg-paper px-3.5 py-2 text-xs font-semibold text-ink hover:bg-cream"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReverseTarget(pen)
                      setReverseReason('')
                    }}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-line bg-cream px-3.5 py-2 text-xs font-semibold text-ink hover:bg-line/50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Cancel Penalty
                  </button>
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingSubmit)}
        title={
          editingPenalty
            ? 'Confirm Penalty Update'
            : 'Confirm Department Penalty'
        }
        description={
          pendingSubmit
            ? `${editingPenalty ? 'Update' : 'Apply'} a deduction of ${pendingSubmit.deductionAmount} points? This will immediately affect the department leaderboard.`
            : ''
        }
        confirmLabel={editingPenalty ? 'Update Penalty' : 'Apply Penalty'}
        isPending={createMutation.isPending || updateMutation.isPending}
        onConfirm={() => void handleConfirmPenalty()}
        onCancel={() => setPendingSubmit(null)}
      />

      {reverseTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reverse-penalty-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-line bg-paper p-6 shadow-xl">
            <h2
              id="reverse-penalty-title"
              className="font-display text-lg font-bold text-ink"
            >
              Reverse Department Penalty
            </h2>
            <p className="mt-1 text-xs text-ink-soft">
              {reverseTarget.departmentName} · -{reverseTarget.deductionAmount}{' '}
              pts · Original record will be preserved.
            </p>
            <div className="mt-4">
              <label
                htmlFor="reverse-reason"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Correction Reason *
              </label>
              <textarea
                id="reverse-reason"
                rows={3}
                value={reverseReason}
                onChange={(e) => setReverseReason(e.target.value)}
                placeholder="Explain why this penalty is being reversed..."
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReverseTarget(null)}
                className="rounded-xl border border-line bg-paper px-4 py-2 text-sm font-semibold text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  reverseReason.trim().length < 5 || reverseMutation.isPending
                }
                onClick={() => void handleConfirmReverse()}
                className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-cream disabled:opacity-50"
              >
                {reverseMutation.isPending ? 'Reversing...' : 'Confirm Reversal'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
