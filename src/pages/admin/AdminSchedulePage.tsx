import { useMemo, useState, type ChangeEvent } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Calendar, CheckCircle2, Pencil, Plus, Upload } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { FilterSelect } from '../../components/navigation/FilterBar'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'
import { useAdminEvents } from '../../features/admin/events/queries'
import {
  useConfirmJsonImport,
  useValidateJsonImport,
} from '../../features/admin/imports/queries'
import type { ImportValidationReport } from '../../features/admin/imports/types'
import {
  useAdminSchedule,
  useCreateScheduleItem,
  useUpdateScheduleItem,
} from '../../features/admin/schedule/queries'
import {
  scheduleFormSchema,
  scheduleStatusValues,
  type ScheduleFormValues,
} from '../../features/admin/schedule/schemas'
import type { AdminScheduleItem } from '../../features/admin/schedule/types'
import { formatDateTime } from '../../lib/utils'

export function AdminSchedulePage() {
  const { hasPermission } = useAdminAuth()
  const canWrite = hasPermission('schedule:write') || hasPermission('events:write')

  const scheduleQuery = useAdminSchedule()
  const eventsQuery = useAdminEvents()
  const createMutation = useCreateScheduleItem()
  const updateMutation = useUpdateScheduleItem()
  const validateImport = useValidateJsonImport()
  const confirmImport = useConfirmJsonImport()

  const [editingItem, setEditingItem] = useState<AdminScheduleItem | null>(null)
  const [dateFilter, setDateFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [importFile, setImportFile] = useState<File | null>(null)
  const [importReport, setImportReport] =
    useState<ImportValidationReport | null>(null)
  const [confirmImportOpen, setConfirmImportOpen] = useState(false)
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleFormSchema),
    defaultValues: {
      eventId: '',
      title: '',
      date: '',
      startTime: '',
      endTime: '',
      venue: '',
      status: 'Scheduled',
      adminNote: '',
    },
  })

  const filteredItems = useMemo(() => {
    return (scheduleQuery.data ?? []).filter((item) => {
      if (dateFilter && item.date !== dateFilter) return false
      if (statusFilter && item.status !== statusFilter) return false
      return true
    })
  }, [scheduleQuery.data, dateFilter, statusFilter])

  const dateOptions = useMemo(() => {
    const dates = Array.from(
      new Set((scheduleQuery.data ?? []).map((i) => i.date).filter(Boolean)),
    ).sort()
    return [
      { value: '', label: 'All dates' },
      ...dates.map((d) => ({ value: d, label: d })),
    ]
  }, [scheduleQuery.data])

  const startEdit = (item: AdminScheduleItem) => {
    setEditingItem(item)
    reset({
      eventId: item.eventId ?? '',
      title: item.title,
      date: item.date,
      startTime: item.startTime ?? '',
      endTime: item.endTime ?? '',
      venue: item.venue,
      status: item.status,
      adminNote: item.adminNote ?? '',
    })
  }

  const onSubmit = async (values: ScheduleFormValues) => {
    setFeedback(null)
    try {
      const payload = {
        ...values,
        eventId: values.eventId || undefined,
        startTime: values.startTime || undefined,
        endTime: values.endTime || undefined,
        adminNote: values.adminNote || undefined,
      }
      if (editingItem) {
        await updateMutation.mutateAsync({
          scheduleId: editingItem.scheduleId,
          payload,
        })
        setEditingItem(null)
        setFeedback({ type: 'success', message: 'Schedule item updated.' })
      } else {
        await createMutation.mutateAsync(payload)
        setFeedback({ type: 'success', message: 'Schedule item created.' })
      }
      reset({
        eventId: '',
        title: '',
        date: '',
        startTime: '',
        endTime: '',
        venue: '',
        status: 'Scheduled',
        adminNote: '',
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to save schedule item.',
      })
    }
  }

  const handleValidateImport = async () => {
    if (!importFile) return
    setFeedback(null)
    try {
      const report = await validateImport.mutateAsync({
        file: importFile,
        kind: 'schedule',
      })
      setImportReport(report)
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to validate schedule JSON.',
      })
    }
  }

  const handleConfirmImport = async () => {
    if (!importReport) return
    try {
      await confirmImport.mutateAsync(importReport.validationId)
      setConfirmImportOpen(false)
      setImportReport(null)
      setImportFile(null)
      setFeedback({ type: 'success', message: 'Schedule JSON imported.' })
    } catch (err) {
      setConfirmImportOpen(false)
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to apply schedule import.',
      })
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        as="h1"
        eyebrow="Operations"
        title="Schedule Management"
        subtitle="Create, edit, and import authoritative stage timings and statuses."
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
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="font-display text-lg font-bold text-ink">
              {editingItem ? `Edit: ${editingItem.title}` : 'Create Schedule Item'}
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="sch-event"
                    className="mb-1 block text-xs font-semibold text-ink-soft"
                  >
                    Linked Event (Optional)
                  </label>
                  <select
                    id="sch-event"
                    {...register('eventId')}
                    className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                  >
                    <option value="">None</option>
                    {(eventsQuery.data ?? []).map((ev) => (
                      <option key={ev.eventId} value={ev.eventId}>
                        {ev.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="sch-status"
                    className="mb-1 block text-xs font-semibold text-ink-soft"
                  >
                    Status *
                  </label>
                  <select
                    id="sch-status"
                    {...register('status')}
                    className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                  >
                    {scheduleStatusValues.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="sch-title"
                  className="mb-1 block text-xs font-semibold text-ink-soft"
                >
                  Title *
                </label>
                <input
                  id="sch-title"
                  type="text"
                  {...register('title')}
                  className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                />
                {errors.title ? (
                  <p className="mt-1 text-xs text-danger">
                    {errors.title.message}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="sch-date"
                    className="mb-1 block text-xs font-semibold text-ink-soft"
                  >
                    Date *
                  </label>
                  <input
                    id="sch-date"
                    type="date"
                    {...register('date')}
                    className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sch-start"
                    className="mb-1 block text-xs font-semibold text-ink-soft"
                  >
                    Start Time
                  </label>
                  <input
                    id="sch-start"
                    type="time"
                    {...register('startTime')}
                    className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sch-end"
                    className="mb-1 block text-xs font-semibold text-ink-soft"
                  >
                    End Time
                  </label>
                  <input
                    id="sch-end"
                    type="time"
                    {...register('endTime')}
                    className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="sch-venue"
                  className="mb-1 block text-xs font-semibold text-ink-soft"
                >
                  Venue *
                </label>
                <input
                  id="sch-venue"
                  type="text"
                  {...register('venue')}
                  className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                />
              </div>

              <div>
                <label
                  htmlFor="sch-note"
                  className="mb-1 block text-xs font-semibold text-ink-soft"
                >
                  Admin-Only Note
                </label>
                <input
                  id="sch-note"
                  type="text"
                  {...register('adminNote')}
                  className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                {editingItem ? (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(null)
                      reset()
                    }}
                    className="rounded-xl border border-line bg-cream px-3.5 py-2 text-xs font-semibold text-ink"
                  >
                    Cancel
                  </button>
                ) : null}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-cream"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {editingItem ? 'Save Changes' : 'Add Schedule Item'}
                </button>
              </div>
            </form>
          </Card>

          <Card className="space-y-4">
            <h2 className="font-display text-lg font-bold text-ink">
              Schedule JSON Import
            </h2>
            <p className="text-xs text-ink-soft">
              Validate-preview-confirm workflow for importing schedule items.
              Manually edited records are not silently overwritten.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="file"
                accept=".json,application/json"
                aria-label="Select schedule JSON file"
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  setImportFile(e.target.files?.[0] ?? null)
                  setImportReport(null)
                }}
                className="block w-full rounded-xl border border-line bg-paper px-3 py-2 text-xs text-ink"
              />
              <button
                type="button"
                disabled={!importFile || validateImport.isPending}
                onClick={() => void handleValidateImport()}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2 text-xs font-semibold text-cream disabled:opacity-50"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Validate
              </button>
            </div>

            {importReport ? (
              <div className="space-y-3 rounded-xl border border-line bg-cream/60 p-3 text-xs">
                <p className="font-semibold text-ink">
                  New: {importReport.summary.newCount} · Updated:{' '}
                  {importReport.summary.updatedCount} · Skipped:{' '}
                  {importReport.summary.skippedCount} · Invalid:{' '}
                  {importReport.summary.invalidCount}
                </p>
                <button
                  type="button"
                  onClick={() => setConfirmImportOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-pine px-3 py-1.5 font-semibold text-cream"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Confirm Schedule Import
                </button>
              </div>
            ) : null}
          </Card>
        </div>
      ) : null}

      <Card className="flex flex-wrap gap-4">
        <FilterSelect
          id="admin-sch-date"
          label="Date"
          value={dateFilter}
          onChange={setDateFilter}
          options={dateOptions}
        />
        <FilterSelect
          id="admin-sch-status"
          label="Status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: '', label: 'All statuses' },
            ...scheduleStatusValues.map((s) => ({ value: s, label: s })),
          ]}
        />
      </Card>

      {scheduleQuery.isLoading ? (
        <LoadingSkeleton lines={5} label="Loading schedule" />
      ) : scheduleQuery.isError ? (
        <ErrorState
          error={scheduleQuery.error}
          onRetry={() => void scheduleQuery.refetch()}
        />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          title="No schedule items"
          description="Create or import schedule items to display stage timings."
          icon={<Calendar className="h-5 w-5" />}
        />
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <Card
              key={item.scheduleId}
              className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="mask">{item.status}</Badge>
                  <span className="font-display text-base font-bold text-ink">
                    {item.title}
                  </span>
                </div>
                <p className="text-xs text-ink-soft">
                  {item.date}
                  {item.startTime ? ` · ${item.startTime}` : ''}
                  {item.endTime ? `–${item.endTime}` : ''} · {item.venue}
                  {item.updatedAt
                    ? ` · Updated ${formatDateTime(item.updatedAt)}`
                    : ''}
                </p>
              </div>
              {canWrite ? (
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-line bg-cream px-3 py-1.5 text-xs font-semibold text-ink hover:bg-line/50"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </button>
              ) : null}
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirmImportOpen}
        title="Confirm Schedule Import"
        description="Apply the validated schedule JSON updates?"
        confirmLabel="Apply Import"
        variant="primary"
        isPending={confirmImport.isPending}
        onConfirm={() => void handleConfirmImport()}
        onCancel={() => setConfirmImportOpen(false)}
      />
    </div>
  )
}
