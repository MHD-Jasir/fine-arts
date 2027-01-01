import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { CardGridSkeleton } from '../../components/feedback/LoadingSkeleton'
import { FilterSelect } from '../../components/navigation/FilterBar'
import { SearchInput } from '../../components/navigation/SearchInput'
import { usePublicResults } from '../../features/public/results/hooks'
import type {
  EventClassification,
  StageType,
} from '../../features/public/results/types'
import { formatDateTime } from '../../lib/utils'

const STAGE_OPTIONS = [
  { value: '', label: 'All stages' },
  { value: 'onstage', label: 'Onstage' },
  { value: 'offstage', label: 'Offstage' },
] as const

const CLASSIFICATION_OPTIONS = [
  { value: '', label: 'Individual & Group' },
  { value: 'individual', label: 'Individual' },
  { value: 'group', label: 'Group' },
] as const

export function ResultsPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [stageType, setStageType] = useState<StageType | ''>('')
  const [classification, setClassification] = useState<EventClassification | ''>('')
  const [department, setDepartment] = useState('')
  const [student, setStudent] = useState('')

  const query = usePublicResults({
    search: search.trim() || undefined,
    category: category || undefined,
    stageType,
    classification,
    department: department.trim() || undefined,
    student: student.trim() || undefined,
  })

  // Only show active published results
  const publishedResults = useMemo(
    () => (query.data ?? []).filter((item) => item.status === 'published'),
    [query.data],
  )

  const categoryOptions = useMemo(() => {
    const categories = Array.from(
      new Set(publishedResults.map((item) => item.category).filter(Boolean)),
    ).sort()
    return [
      { value: '', label: 'All categories' },
      ...categories.map((cat) => ({ value: cat, label: cat })),
    ]
  }, [publishedResults])

  const hasActiveFilters = Boolean(
    search || category || stageType || classification || department || student,
  )

  const clearFilters = () => {
    setSearch('')
    setCategory('')
    setStageType('')
    setClassification('')
    setDepartment('')
    setStudent('')
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        as="h1"
        eyebrow="Official Declarations"
        title="Published Results"
        subtitle="Browse active published results across On-Stage and Off-Stage Individual and Group programs."
      />

      {/* Four Primary Result Views (Spec 4.3) */}
      <div className="grid gap-3 sm:grid-cols-2">
        <Card className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-coral">
            On-Stage Programs
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setStageType('onstage')
                setClassification('individual')
              }}
              className={
                stageType === 'onstage' && classification === 'individual'
                  ? 'rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-cream'
                  : 'rounded-xl border border-line bg-cream px-4 py-2 text-sm font-semibold text-ink hover:bg-line/50'
              }
            >
              On-Stage · Individual
            </button>
            <button
              type="button"
              onClick={() => {
                setStageType('onstage')
                setClassification('group')
              }}
              className={
                stageType === 'onstage' && classification === 'group'
                  ? 'rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-cream'
                  : 'rounded-xl border border-line bg-cream px-4 py-2 text-sm font-semibold text-ink hover:bg-line/50'
              }
            >
              On-Stage · Group
            </button>
          </div>
        </Card>

        <Card className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-violet">
            Off-Stage Programs
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setStageType('offstage')
                setClassification('individual')
              }}
              className={
                stageType === 'offstage' && classification === 'individual'
                  ? 'rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-cream'
                  : 'rounded-xl border border-line bg-cream px-4 py-2 text-sm font-semibold text-ink hover:bg-line/50'
              }
            >
              Off-Stage · Individual
            </button>
            <button
              type="button"
              onClick={() => {
                setStageType('offstage')
                setClassification('group')
              }}
              className={
                stageType === 'offstage' && classification === 'group'
                  ? 'rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-cream'
                  : 'rounded-xl border border-line bg-cream px-4 py-2 text-sm font-semibold text-ink hover:bg-line/50'
              }
            >
              Off-Stage · Group
            </button>
          </div>
        </Card>
      </div>

      <Card className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SearchInput
            id="results-search-event"
            label="Program / Event"
            value={search}
            onChange={setSearch}
            placeholder="Search event name..."
          />
          <SearchInput
            id="results-search-department"
            label="Department"
            value={department}
            onChange={setDepartment}
            placeholder="Filter by department..."
          />
          <SearchInput
            id="results-search-student"
            label="Student"
            value={student}
            onChange={setStudent}
            placeholder="Filter by student name..."
          />
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <FilterSelect
            id="results-filter-category"
            label="Category"
            value={category}
            onChange={setCategory}
            options={categoryOptions}
          />
          <FilterSelect
            id="results-filter-stage"
            label="Stage"
            value={stageType}
            onChange={setStageType}
            options={STAGE_OPTIONS}
          />
          <FilterSelect
            id="results-filter-classification"
            label="Entry Type"
            value={classification}
            onChange={setClassification}
            options={CLASSIFICATION_OPTIONS}
          />

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl border border-line bg-cream px-3.5 py-2.5 text-sm font-medium text-ink transition hover:bg-line/50"
            >
              Reset filters
            </button>
          ) : null}
        </div>
      </Card>

      {query.isLoading ? (
        <CardGridSkeleton count={6} label="Loading published results" />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : publishedResults.length === 0 ? (
        <EmptyState
          title={
            hasActiveFilters
              ? 'No matching published results'
              : 'No results published yet'
          }
          description={
            hasActiveFilters
              ? 'Try clearing or adjusting your search and filter criteria.'
              : 'Active published results will appear here once declared.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-cream"
              >
                Clear filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {publishedResults.map((item) => (
            <Link
              key={item.eventId}
              to={`/results/${encodeURIComponent(item.eventId)}`}
              className="group flex flex-col justify-between rounded-2xl border border-line bg-paper p-5 transition hover:border-coral/40 hover:shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="pine" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                    Published
                  </Badge>
                  <Badge variant="violet">{item.category}</Badge>
                </div>
                <h2 className="font-display text-lg font-bold text-ink group-hover:text-coral">
                  {item.eventName}
                </h2>
                <div className="flex flex-wrap gap-2 text-xs text-ink-soft">
                  <span>{item.stageType === 'onstage' ? 'Onstage' : 'Offstage'}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {item.classification === 'group' ? 'Group' : 'Individual'}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-ink-soft">
                <span>{formatDateTime(item.publishedAt)}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-coral">
                  Details
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
