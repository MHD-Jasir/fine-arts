import { Settings } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'
import { useAdminSystemSettings } from '../../features/admin/system/queries'

export function AdminSettingsPage() {
  const { me } = useAdminAuth()
  const settingsQuery = useAdminSystemSettings()

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <SectionHeading
        as="h1"
        eyebrow="Configuration"
        title="Admin Profile & System Settings"
        subtitle="Read-only view of your administrator profile and backend-exposed edition settings."
      />

      {me ? (
        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-coral" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-ink">
              Signed-In Profile
            </h2>
          </div>
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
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
        <LoadingSkeleton lines={4} label="Loading system settings" />
      ) : settingsQuery.isError ? (
        <ErrorState
          error={settingsQuery.error}
          onRetry={() => void settingsQuery.refetch()}
        />
      ) : settingsQuery.data ? (
        <Card className="space-y-3">
          <h2 className="font-display text-lg font-bold text-ink">
            Active Edition Settings
          </h2>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-ink-soft">Institution</dt>
              <dd className="font-semibold text-ink">
                {settingsQuery.data.institutionName}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-soft">Edition</dt>
              <dd className="font-semibold text-ink">
                {settingsQuery.data.editionName} ({settingsQuery.data.editionYear})
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-soft">Public Results</dt>
              <dd>
                <Badge
                  variant={
                    settingsQuery.data.publicResultsEnabled ? 'pine' : 'neutral'
                  }
                >
                  {settingsQuery.data.publicResultsEnabled
                    ? 'Enabled'
                    : 'Disabled'}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-soft">Realtime Notifications</dt>
              <dd>
                <Badge
                  variant={
                    settingsQuery.data.realtimeEnabled ? 'pine' : 'neutral'
                  }
                >
                  {settingsQuery.data.realtimeEnabled ? 'Enabled' : 'Disabled'}
                </Badge>
              </dd>
            </div>
          </dl>
        </Card>
      ) : null}
    </div>
  )
}
