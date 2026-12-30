import { useEffect, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import {
  RECALL_REASONS,
  type RecallReason,
} from '../../features/admin/results/types'

interface RecallDialogProps {
  open: boolean
  title: string
  eventName: string
  revisionNumber: number
  currentStatus: string
  scopeSummary: string
  isPending?: boolean
  onConfirm: (payload: { reason: RecallReason; justification: string }) => void
  onCancel: () => void
}

export function RecallDialog({
  open,
  title,
  eventName,
  revisionNumber,
  currentStatus,
  scopeSummary,
  isPending = false,
  onConfirm,
  onCancel,
}: RecallDialogProps) {
  const [reason, setReason] = useState<RecallReason>(RECALL_REASONS[0])
  const [justification, setJustification] = useState('')
  const [confirmed, setConfirmed] = useState(false)

  useEffect(() => {
    if (!open) {
      setReason(RECALL_REASONS[0])
      setJustification('')
      setConfirmed(false)
    }
  }, [open])

  if (!open) return null

  const isValid =
    Boolean(reason) && justification.trim().length >= 5 && confirmed

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="recall-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-2xl border border-line bg-paper p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-danger/15 text-danger">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2
              id="recall-dialog-title"
              className="font-display text-lg font-bold text-ink"
            >
              {title}
            </h2>
            <p className="text-xs text-ink-soft">
              {eventName} · Revision #{revisionNumber} · Status: {currentStatus}
            </p>
            <p className="text-sm text-ink">{scopeSummary}</p>
          </div>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="recall-reason"
              className="mb-1.5 block text-xs font-semibold text-ink-soft"
            >
              Recall Reason *
            </label>
            <select
              id="recall-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value as RecallReason)}
              className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
            >
              {RECALL_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="recall-justification"
              className="mb-1.5 block text-xs font-semibold text-ink-soft"
            >
              Mandatory Justification (Admin-Only Audit Record) *
            </label>
            <textarea
              id="recall-justification"
              rows={3}
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              placeholder="Explain why this published result/winner is being recalled..."
              className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-ink">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-0.5 rounded border-line"
            />
            <span>
              I confirm this recall will immediately update public results and
              leaderboards once applied by the backend.
            </span>
          </label>
        </div>

        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            disabled={isPending}
            onClick={onCancel}
            className="rounded-xl border border-line bg-paper px-4 py-2 text-sm font-semibold text-ink hover:bg-cream disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!isValid || isPending}
            onClick={() =>
              onConfirm({ reason, justification: justification.trim() })
            }
            className="rounded-xl bg-danger px-4 py-2 text-sm font-semibold text-cream hover:bg-danger/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? 'Recalling...' : 'Confirm Recall'}
          </button>
        </div>
      </div>
    </div>
  )
}
