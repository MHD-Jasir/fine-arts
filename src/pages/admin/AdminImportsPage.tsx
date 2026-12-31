import { useState, type ChangeEvent } from 'react'
import { CheckCircle2, FileJson, Upload } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'
import {
  useConfirmJsonImport,
  useImportHistory,
  useValidateJsonImport,
} from '../../features/admin/imports/queries'
import type {
  ImportCommitResult,
  ImportValidationReport,
} from '../../features/admin/imports/types'
import { formatDateTime } from '../../lib/utils'

export function AdminImportsPage() {
  const { hasPermission } = useAdminAuth()
  const canWrite = hasPermission('imports:write')

  const historyQuery = useImportHistory()
  const validateMutation = useValidateJsonImport()
  const confirmMutation = useConfirmJsonImport()

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [validationReport, setValidationReport] =
    useState<ImportValidationReport | null>(null)
  const [commitResult, setCommitResult] = useState<ImportCommitResult | null>(
    null,
  )
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    setSelectedFile(file)
    setValidationReport(null)
    setCommitResult(null)
    setErrorMessage(null)
  }

  const handleValidate = async () => {
    if (!selectedFile) return
    setErrorMessage(null)
    setCommitResult(null)
    try {
      const report = await validateMutation.mutateAsync({
        file: selectedFile,
        kind: 'events',
      })
      setValidationReport(report)
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to validate JSON file.',
      )
    }
  }

  const handleConfirmImport = async () => {
    if (!validationReport) return
    setErrorMessage(null)
    try {
      const result = await confirmMutation.mutateAsync(
        validationReport.validationId,
      )
      setCommitResult(result)
      setConfirmOpen(false)
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to confirm import.',
      )
      setConfirmOpen(false)
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        as="h1"
        eyebrow="Data Import"
        title="JSON Imports"
        subtitle="Validate-preview-confirm workflow for importing offstage events from the supplied JSON source."
      />

      {canWrite ? (
        <Card className="space-y-5">
          <h2 className="font-display text-lg font-bold text-ink">
            Step 1: Select & Validate JSON File
          </h2>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex-1">
              <span className="sr-only">Select JSON file</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="block w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink file:mr-3 file:rounded-lg file:border-0 file:bg-cream file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-ink"
              />
            </label>
            <button
              type="button"
              disabled={!selectedFile || validateMutation.isPending}
              onClick={() => void handleValidate()}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink/90 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              {validateMutation.isPending ? 'Validating...' : 'Validate JSON'}
            </button>
          </div>

          {errorMessage ? (
            <div
              role="alert"
              className="rounded-xl border border-danger/25 bg-danger/10 p-3 text-sm text-danger"
            >
              {errorMessage}
            </div>
          ) : null}

          {validationReport ? (
            <div className="space-y-4 border-t border-line pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-ink">
                  Step 2: Validation Preview ({validationReport.fileName})
                </h3>
                <button
                  type="button"
                  disabled={
                    confirmMutation.isPending ||
                    (validationReport.summary.newCount === 0 &&
                      validationReport.summary.updatedCount === 0)
                  }
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-pine px-4 py-2 text-sm font-semibold text-cream transition hover:bg-pine/90 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Confirm & Apply Import
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-line bg-cream/60 p-3">
                  <p className="text-xs text-ink-soft">New</p>
                  <p className="font-display text-xl font-bold text-pine">
                    {validationReport.summary.newCount}
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-cream/60 p-3">
                  <p className="text-xs text-ink-soft">Updated</p>
                  <p className="font-display text-xl font-bold text-mask">
                    {validationReport.summary.updatedCount}
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-cream/60 p-3">
                  <p className="text-xs text-ink-soft">Skipped</p>
                  <p className="font-display text-xl font-bold text-ink-soft">
                    {validationReport.summary.skippedCount}
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-cream/60 p-3">
                  <p className="text-xs text-ink-soft">Invalid</p>
                  <p className="font-display text-xl font-bold text-danger">
                    {validationReport.summary.invalidCount}
                  </p>
                </div>
              </div>

              {validationReport.errors.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-danger uppercase">
                    Row-Level Validation Errors
                  </p>
                  <ul className="divide-y divide-line rounded-xl border border-danger/25 bg-danger/5 px-3 text-xs">
                    {validationReport.errors.map((err, idx) => (
                      <li key={idx} className="py-2">
                        <span className="font-semibold text-ink">
                          Row {err.rowNumber}
                          {err.field ? ` (${err.field})` : ''}:
                        </span>{' '}
                        <span className="text-danger">{err.message}</span>
                        {err.context ? (
                          <span className="ml-2 text-ink-soft">
                            [{err.context}]
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}

          {commitResult ? (
            <div
              role="status"
              className="rounded-xl border border-pine/30 bg-pine/10 p-4 text-sm text-ink"
            >
              <p className="font-semibold text-pine">
                Import Completed ({commitResult.status})
              </p>
              <p className="mt-1 text-xs text-ink-soft">
                Created: {commitResult.createdCount} · Updated:{' '}
                {commitResult.updatedCount} · Skipped:{' '}
                {commitResult.skippedCount} · Completed:{' '}
                {formatDateTime(commitResult.completedAt)}
              </p>
            </div>
          ) : null}
        </Card>
      ) : null}

      <Card className="space-y-4">
        <h2 className="font-display text-lg font-bold text-ink">
          Import History
        </h2>

        {historyQuery.isLoading ? (
          <LoadingSkeleton lines={4} label="Loading import history" />
        ) : historyQuery.isError ? (
          <ErrorState
            error={historyQuery.error}
            onRetry={() => void historyQuery.refetch()}
          />
        ) : !historyQuery.data || historyQuery.data.length === 0 ? (
          <EmptyState
            title="No imports recorded yet"
            description="Completed JSON imports will appear here."
            icon={<FileJson className="h-5 w-5" />}
          />
        ) : (
          <ul className="divide-y divide-line">
            {historyQuery.data.map((item) => (
              <li
                key={item.importId}
                className="flex flex-col justify-between gap-2 py-3 text-sm sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-ink">
                      {item.fileName}
                    </span>
                    <Badge variant="neutral">{item.kind}</Badge>
                    <Badge variant="pine">{item.status}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    Created: {item.createdCount} · Updated: {item.updatedCount}{' '}
                    · Skipped: {item.skippedCount}
                  </p>
                </div>
                <span className="text-xs text-ink-soft">
                  {formatDateTime(item.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm JSON Import"
        description={
          validationReport
            ? `Apply ${validationReport.summary.newCount} new and ${validationReport.summary.updatedCount} updated records from ${validationReport.fileName}?`
            : ''
        }
        confirmLabel="Apply Import"
        variant="primary"
        isPending={confirmMutation.isPending}
        onConfirm={() => void handleConfirmImport()}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
