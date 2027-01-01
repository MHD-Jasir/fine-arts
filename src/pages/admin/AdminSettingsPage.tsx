import { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Save, Settings } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'
import { useAdminDepartments } from '../../features/admin/departments/queries'
import {
  DEFAULT_SCORING_RULES,
  type ScoringRulesConfig,
} from '../../features/admin/dev-store'
import {
  useAdminSystemSettings,
  useUpdateEditionSettings,
} from '../../features/admin/system/queries'

const RULE_LABELS: {
  key: keyof ScoringRulesConfig
  label: string
  category: string
}[] = [
  { key: 'individualFirst', label: 'Individual 1st — Student & Dept', category: 'Individual' },
  { key: 'individualSecond', label: 'Individual 2nd — Student & Dept', category: 'Individual' },
  { key: 'individualThird', label: 'Individual 3rd — Student & Dept', category: 'Individual' },
  { key: 'groupMemberFirst', label: 'Group 1st — Per Team Member', category: 'Group Student' },
  { key: 'groupMemberSecond', label: 'Group 2nd — Per Team Member', category: 'Group Student' },
  { key: 'groupMemberThird', label: 'Group 3rd — Per Team Member', category: 'Group Student' },
  { key: 'groupTeamFirst', label: 'Group 1st — Department (Per Team)', category: 'Group Dept' },
  { key: 'groupTeamSecond', label: 'Group 2nd — Department (Per Team)', category: 'Group Dept' },
  { key: 'groupTeamThird', label: 'Group 3rd — Department (Per Team)', category: 'Group Dept' },
]

export function AdminSettingsPage() {
  const { me } = useAdminAuth()
  const settingsQuery = useAdminSystemSettings()
  const departmentsQuery = useAdminDepartments()
  const updateMutation = useUpdateEditionSettings()

  const settings = settingsQuery.data

  const [editionName, setEditionName] = useState('')
  const [editionYear, setEditionYear] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [editionStatus, setEditionStatus] = useState<
    'Draft' | 'Active' | 'Completed'
  >('Active')
  const [rules, setRules] = useState<ScoringRulesConfig>({
    ...DEFAULT_SCORING_RULES,
  })
  const [confirmScoringOpen, setConfirmScoringOpen] = useState(false)
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  useEffect(() => {
    if (settings) {
      setEditionName(settings.editionName)
      setEditionYear(settings.editionYear)
      setStartDate(settings.startDate ?? '')
      setEndDate(settings.endDate ?? '')
      setEditionStatus(settings.editionStatus ?? 'Active')
      setRules(settings.scoringRules ?? { ...DEFAULT_SCORING_RULES })
    }
  }, [settings])

  const originalRules = settings?.scoringRules ?? DEFAULT_SCORING_RULES
  const changedRules = RULE_LABELS.filter(
    (item) => rules[item.key] !== originalRules[item.key],
  )

  const handleSave = async () => {
    setFeedback(null)
    try {
      await updateMutation.mutateAsync({
        editionName: editionName.trim() || settings?.editionName,
        editionYear: editionYear.trim() || settings?.editionYear,
        startDate,
        endDate,
        editionStatus,
        scoringRules: rules,
      })
      setConfirmScoringOpen(false)
      setFeedback({
        type: 'success',
        message: 'Edition settings and scoring rules saved.',
      })
    } catch (err) {
      setConfirmScoringOpen(false)
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to save edition settings.',
      })
    }
  }

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (changedRules.length > 0) {
      setConfirmScoringOpen(true)
    } else {
      void handleSave()
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <SectionHeading
        as="h1"
        eyebrow="Configuration"
        title="Edition Settings"
        subtitle="Configure current competition details, dates, status, participating departments, and edition-wide scoring rules."
      />

      {feedback ? (
        <div
          role="status"
          className={
            feedback.type === 'success'
              ? 'flex items-center gap-2 rounded-xl border border-pine/30 bg-pine/10 p-3 text-sm text-pine'
              : 'rounded-xl border border-danger/25 bg-danger/10 p-3 text-sm text-danger'
          }
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : null}
          {feedback.message}
        </div>
      ) : null}

      {me ? (
        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-coral" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-ink">
              Signed-In Administrator
            </h2>
          </div>
          <dl className="grid gap-2 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-ink-soft">Name</dt>
              <dd className="font-semibold text-ink">
                {me.fullName ?? 'Administrator'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-soft">Email</dt>
              <dd className="font-semibold text-ink">{me.email}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-soft">Role</dt>
              <dd>
                <Badge variant="mask">{me.role}</Badge>
              </dd>
            </div>
          </dl>
        </Card>
      ) : null}

      {settingsQuery.isLoading ? (
        <LoadingSkeleton lines={6} label="Loading edition settings" />
      ) : settingsQuery.isError ? (
        <ErrorState
          error={settingsQuery.error}
          onRetry={() => void settingsQuery.refetch()}
        />
      ) : settings ? (
        <form onSubmit={handleFormSubmit} className="space-y-6">
          <Card className="space-y-4">
            <h2 className="font-display text-lg font-bold text-ink">
              Current Edition Details
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ed-name"
                  className="mb-1 block text-xs font-semibold text-ink-soft"
                >
                  Competition Name
                </label>
                <input
                  id="ed-name"
                  type="text"
                  value={editionName}
                  onChange={(e) => setEditionName(e.target.value)}
                  className="w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label
                  htmlFor="ed-year"
                  className="mb-1 block text-xs font-semibold text-ink-soft"
                >
                  Edition Year
                </label>
                <input
                  id="ed-year"
                  type="text"
                  value={editionYear}
                  onChange={(e) => setEditionYear(e.target.value)}
                  className="w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label
                  htmlFor="ed-start"
                  className="mb-1 block text-xs font-semibold text-ink-soft"
                >
                  Start Date
                </label>
                <input
                  id="ed-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label
                  htmlFor="ed-end"
                  className="mb-1 block text-xs font-semibold text-ink-soft"
                >
                  End Date
                </label>
                <input
                  id="ed-end"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label
                  htmlFor="ed-status"
                  className="mb-1 block text-xs font-semibold text-ink-soft"
                >
                  Edition Status
                </label>
                <select
                  id="ed-status"
                  value={editionStatus}
                  onChange={(e) =>
                    setEditionStatus(
                      e.target.value as 'Draft' | 'Active' | 'Completed',
                    )
                  }
                  className="w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink"
                >
                  <option value="Draft">Draft</option>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold text-ink-soft">
                  Participating Departments
                </p>
                <p className="rounded-xl border border-line bg-cream/60 px-3.5 py-2 text-sm font-semibold text-ink">
                  {(departmentsQuery.data ?? []).filter((d) => d.active).length}{' '}
                  active of {(departmentsQuery.data ?? []).length} total
                </p>
              </div>
            </div>
          </Card>

          <Card className="space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-ink">
                Edition-Wide Scoring Rules
              </h2>
              <p className="text-xs text-ink-soft">
                Group department points are awarded <strong>per winning team</strong>{' '}
                and do not increase with team size.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-cream/70 text-xs font-semibold uppercase text-ink-soft">
                  <tr>
                    <th className="px-4 py-2.5">Rule</th>
                    <th className="px-4 py-2.5">Current</th>
                    <th className="px-4 py-2.5">Proposed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {RULE_LABELS.map((item) => {
                    const isChanged = rules[item.key] !== originalRules[item.key]
                    return (
                      <tr
                        key={item.key}
                        className={isChanged ? 'bg-amber/10' : undefined}
                      >
                        <td className="px-4 py-2.5 font-medium text-ink">
                          {item.label}
                        </td>
                        <td className="px-4 py-2.5 text-ink-soft">
                          {originalRules[item.key]}
                        </td>
                        <td className="px-4 py-2.5">
                          <input
                            type="number"
                            min={0}
                            aria-label={item.label}
                            value={rules[item.key]}
                            onChange={(e) =>
                              setRules((prev) => ({
                                ...prev,
                                [item.key]: Math.max(0, Number(e.target.value) || 0),
                              }))
                            }
                            className="w-24 rounded-lg border border-line bg-paper px-2.5 py-1 text-sm font-semibold text-ink"
                          />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {changedRules.length > 0 ? (
              <div className="rounded-xl border border-amber/35 bg-amber/10 p-3 text-xs text-ink">
                <div className="flex items-center gap-2 font-semibold">
                  <AlertTriangle className="h-4 w-4 text-amber" aria-hidden="true" />
                  {changedRules.length} scoring rule(s) modified
                </div>
                <p className="mt-1 text-ink-soft">
                  Changing scoring rules may trigger backend recalculation of
                  published results and leaderboards. You will be asked to
                  confirm before applying.
                </p>
              </div>
            ) : null}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink/90 disabled:opacity-50"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {updateMutation.isPending ? 'Saving...' : 'Save Edition Settings'}
              </button>
            </div>
          </Card>
        </form>
      ) : null}

      <ConfirmDialog
        open={confirmScoringOpen}
        title="Confirm Scoring Rule Changes"
        description={`You are modifying ${changedRules.length} scoring rule(s): ${changedRules
          .map((c) => `${c.label} (${originalRules[c.key]} -> ${rules[c.key]})`)
          .join(', ')}. Published results and rankings may be recalculated by the backend.`}
        confirmLabel="Apply Scoring Rules"
        variant="primary"
        isPending={updateMutation.isPending}
        onConfirm={() => void handleSave()}
        onCancel={() => setConfirmScoringOpen(false)}
      />
    </div>
  )
}
