import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, Download, Trophy } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { FilterPills } from '../../components/navigation/FilterBar'
import { SearchInput } from '../../components/navigation/SearchInput'
import { brandingConfig } from '../../config/branding'
import { isApiConfigured } from '../../config/env'
import { downloadIndividualLeaderboardCsv } from '../../features/public/leaderboards/api'
import {
  useDepartmentLeaderboard,
  useIndividualLeaderboard,
} from '../../features/public/leaderboards/hooks'
import type { IndividualLeaderboardFilter } from '../../features/public/leaderboards/types'
import { cn, slugifyFilename } from '../../lib/utils'

interface LeaderboardPageProps {
  defaultTab?: 'departments' | 'students'
}

const INDIVIDUAL_FILTERS: {
  value: IndividualLeaderboardFilter
  label: string
}[] = [
  { value: 'overall', label: brandingConfig.awardLabels.overall },
  { value: 'sargapradipa', label: brandingConfig.awardLabels.sargapradipa },
  { value: 'kalapratibha', label: brandingConfig.awardLabels.kalapratibha },
  { value: 'kalathilakam', label: brandingConfig.awardLabels.kalathilakam },
]

export function LeaderboardPage({
  defaultTab = 'departments',
}: LeaderboardPageProps) {
  const [filter, setFilter] = useState<IndividualLeaderboardFilter>('overall')
  const [search, setSearch] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [yearFilter, setYearFilter] = useState('')
  const [exportError, setExportError] = useState<string | null>(null)
  const [isExporting, setIsExporting] = useState(false)

  const deptQuery = useDepartmentLeaderboard()
  const individualQuery = useIndividualLeaderboard({
    filter,
    search: search.trim() || undefined,
    department: departmentFilter.trim() || undefined,
    year: yearFilter.trim() || undefined,
  })

  const activeFilterLabel =
    INDIVIDUAL_FILTERS.find((item) => item.value === filter)?.label ?? filter

  const handleExportCsv = async () => {
    setExportError(null)
    setIsExporting(true)
    try {
      const blob = await downloadIndividualLeaderboardCsv(filter)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      const editionSlug = slugifyFilename(brandingConfig.edition.name)
      const filterSlug = slugifyFilename(filter)
      a.href = url
      a.download = `${editionSlug}-${filterSlug}-leaderboard.csv`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : 'CSV export is not available until the backend endpoint is connected.',
      )
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        as="h1"
        eyebrow="Standings"
        title={
          defaultTab === 'departments'
            ? 'Department Leaderboard'
            : `Individual Leaderboard · ${activeFilterLabel}`
        }
        subtitle="Official rankings and points calculated by the festival backend."
      />

      {/* Tab Navigation */}
      <div
        role="tablist"
        aria-label="Leaderboard sections"
        className="inline-flex rounded-2xl border border-line bg-paper p-1"
      >
        <Link
          to="/leaderboard/departments"
          role="tab"
          aria-selected={defaultTab === 'departments'}
          className={cn(
            'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition',
            defaultTab === 'departments'
              ? 'bg-ink text-cream'
              : 'text-ink-soft hover:text-ink',
          )}
        >
          <Trophy className="h-4 w-4" aria-hidden="true" />
          Departments
        </Link>
        <Link
          to="/leaderboard/students"
          role="tab"
          aria-selected={defaultTab === 'students'}
          className={cn(
            'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition',
            defaultTab === 'students'
              ? 'bg-ink text-cream'
              : 'text-ink-soft hover:text-ink',
          )}
        >
          <Award className="h-4 w-4" aria-hidden="true" />
          Students
        </Link>
      </div>

      {defaultTab === 'departments' ? (
        deptQuery.isLoading ? (
          <LoadingSkeleton lines={6} label="Loading department leaderboard" />
        ) : deptQuery.isError ? (
          <ErrorState
            error={deptQuery.error}
            onRetry={() => void deptQuery.refetch()}
          />
        ) : !deptQuery.data || deptQuery.data.length === 0 ? (
          <EmptyState
            title="No department standings yet"
            description="Department rankings will appear once results are published."
            icon={<Trophy className="h-5 w-5" />}
          />
        ) : (
          <>
            {/* Desktop Table */}
            <Card className="hidden overflow-hidden p-0 md:block">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-line bg-cream/70 text-xs font-semibold tracking-wide text-ink-soft uppercase">
                    <tr>
                      <th scope="col" className="px-5 py-3.5">Rank</th>
                      <th scope="col" className="px-5 py-3.5">Department</th>
                      <th scope="col" className="px-5 py-3.5 text-right">Earned Points</th>
                      <th scope="col" className="px-5 py-3.5 text-right">Penalty Deductions</th>
                      <th scope="col" className="px-5 py-3.5 text-right">Final Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {deptQuery.data.map((row) => (
                      <tr key={row.departmentId} className="hover:bg-cream/40">
                        <td className="px-5 py-3.5 font-bold text-ink">
                          #{row.rank}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-ink">
                          <Link
                            to={`/departments/${encodeURIComponent(row.departmentId)}`}
                            className="hover:text-coral hover:underline"
                          >
                            {row.departmentName}
                          </Link>
                        </td>
                        <td className="px-5 py-3.5 text-right text-ink-soft">
                          {row.earnedPoints}
                        </td>
                        <td className="px-5 py-3.5 text-right text-danger">
                          {row.penaltyPoints > 0 ? `-${row.penaltyPoints}` : '0'}
                        </td>
                        <td className="px-5 py-3.5 text-right font-bold text-coral">
                          {row.finalPoints}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Mobile Stacked Cards */}
            <div className="space-y-3 md:hidden">
              {deptQuery.data.map((row) => (
                <Card key={row.departmentId} className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Badge variant="gold">#{row.rank}</Badge>
                      <h2 className="font-display text-base font-bold text-ink">
                        <Link
                          to={`/departments/${encodeURIComponent(row.departmentId)}`}
                          className="hover:text-coral hover:underline"
                        >
                          {row.departmentName}
                        </Link>
                      </h2>
                    </div>
                    <span className="text-base font-bold text-coral">
                      {row.finalPoints} pts
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-ink-soft">
                    <span>Earned: {row.earnedPoints}</span>
                    <span>
                      Penalty: {row.penaltyPoints > 0 ? `-${row.penaltyPoints}` : '0'}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )
      ) : (
        <div className="space-y-4">
          <Card className="space-y-4">
            <FilterPills
              label="Award Category"
              value={filter}
              onChange={setFilter}
              options={INDIVIDUAL_FILTERS}
            />

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
              <SearchInput
                id="individual-leaderboard-search"
                label="Search Student"
                value={search}
                onChange={setSearch}
                placeholder="Search by student name..."
              />
              <SearchInput
                id="individual-leaderboard-dept"
                label="Department (Optional)"
                value={departmentFilter}
                onChange={setDepartmentFilter}
                placeholder="Filter department..."
              />
              <SearchInput
                id="individual-leaderboard-year"
                label="Year (Optional)"
                value={yearFilter}
                onChange={setYearFilter}
                placeholder="e.g. 1, 2, 3, PG1..."
              />

              <button
                type="button"
                disabled={!isApiConfigured || isExporting}
                onClick={() => void handleExportCsv()}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-line bg-cream px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-line/50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {isExporting ? 'Exporting...' : `Export CSV (${activeFilterLabel})`}
              </button>
            </div>

            {exportError ? (
              <p role="alert" className="text-xs font-medium text-danger">
                {exportError}
              </p>
            ) : null}
          </Card>

          {individualQuery.isLoading ? (
            <LoadingSkeleton lines={6} label="Loading individual leaderboard" />
          ) : individualQuery.isError ? (
            <ErrorState
              error={individualQuery.error}
              onRetry={() => void individualQuery.refetch()}
            />
          ) : !individualQuery.data || individualQuery.data.length === 0 ? (
            <EmptyState
              title={
                search
                  ? 'No matching students found'
                  : `No standings for ${activeFilterLabel}`
              }
              description={
                search
                  ? 'Try a different student name or clear the search.'
                  : 'Individual rankings will appear once results are published.'
              }
              icon={<Award className="h-5 w-5" />}
            />
          ) : (
            <>
              {/* Desktop Table */}
              <Card className="hidden overflow-hidden p-0 md:block">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-line bg-cream/70 text-xs font-semibold tracking-wide text-ink-soft uppercase">
                      <tr>
                        <th scope="col" className="px-5 py-3.5">Rank</th>
                        <th scope="col" className="px-5 py-3.5">Student</th>
                        <th scope="col" className="px-5 py-3.5">Department</th>
                        <th scope="col" className="px-5 py-3.5">Year</th>
                        <th scope="col" className="px-5 py-3.5 text-right">Points</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {individualQuery.data.map((row) => (
                        <tr key={row.studentId} className="hover:bg-cream/40">
                          <td className="px-5 py-3.5 font-bold text-ink">
                            #{row.rank}
                          </td>
                          <td className="px-5 py-3.5">
                            <Link
                              to={`/students/${encodeURIComponent(row.studentId)}`}
                              className="font-semibold text-ink hover:text-coral hover:underline"
                            >
                              {row.studentName}
                            </Link>
                          </td>
                          <td className="px-5 py-3.5 text-ink-soft">
                            {row.departmentName}
                          </td>
                          <td className="px-5 py-3.5 text-ink-soft">
                            {row.year}
                          </td>
                          <td className="px-5 py-3.5 text-right font-bold text-violet">
                            {row.points}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              {/* Mobile Stacked Cards */}
              <div className="space-y-3 md:hidden">
                {individualQuery.data.map((row) => (
                  <Card key={row.studentId} className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <Badge variant="violet">#{row.rank}</Badge>
                        <Link
                          to={`/students/${encodeURIComponent(row.studentId)}`}
                          className="block pt-1 font-display text-base font-bold text-ink hover:text-coral hover:underline"
                        >
                          {row.studentName}
                        </Link>
                      </div>
                      <span className="text-base font-bold text-violet">
                        {row.points} pts
                      </span>
                    </div>
                    <p className="text-xs text-ink-soft">
                      {row.departmentName} · {row.year}
                    </p>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
