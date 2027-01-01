import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, CalendarPlus } from 'lucide-react'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { useCreateProgram } from '../../features/admin/events/queries'
import {
  programSchema,
  type ProgramFormValues,
} from '../../features/admin/events/schemas'

export function AdminEventNewPage() {
  const navigate = useNavigate()
  const createMutation = useCreateProgram()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProgramFormValues>({
    resolver: zodResolver(programSchema),
    defaultValues: {
      name: '',
      code: '',
      stageType: 'onstage',
      participationType: 'individual',
      date: '',
      startTime: '',
      endTime: '',
      venue: '',
      description: '',
      instructions: '',
    },
  })

  const onSubmit = async (values: ProgramFormValues) => {
    setSubmitError(null)
    try {
      const created = await createMutation.mutateAsync({
        name: values.name,
        code: values.code || undefined,
        stageType: values.stageType,
        participationType: values.participationType,
        date: values.date || undefined,
        startTime: values.startTime || undefined,
        endTime: values.endTime || undefined,
        venue: values.venue || undefined,
        description: values.description || undefined,
        instructions: values.instructions || undefined,
      })
      navigate(`/admin/programs/${encodeURIComponent(created.eventId)}`)
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to create program.',
      )
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        to="/admin/programs"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to programs
      </Link>

      <SectionHeading
        as="h1"
        eyebrow="Programs"
        title="Create Program"
        subtitle="Add an On-Stage or Off-Stage competition program."
      />

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {submitError ? (
            <div
              role="alert"
              className="rounded-xl border border-danger/25 bg-danger/10 p-3 text-sm text-danger"
            >
              {submitError}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="program-name"
              className="mb-1.5 block text-xs font-semibold text-ink-soft"
            >
              Program Name *
            </label>
            <input
              id="program-name"
              type="text"
              {...register('name')}
              className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
              placeholder="e.g. Mappilapattu or Essay Writing"
            />
            {errors.name ? (
              <p className="mt-1 text-xs text-danger">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="program-stage"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Category *
              </label>
              <select
                id="program-stage"
                {...register('stageType')}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
              >
                <option value="onstage">On-Stage</option>
                <option value="offstage">Off-Stage</option>
              </select>
              {errors.stageType ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.stageType.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="program-participation"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Type *
              </label>
              <select
                id="program-participation"
                {...register('participationType')}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
              >
                <option value="individual">Individual</option>
                <option value="group">Group</option>
              </select>
              {errors.participationType ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.participationType.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="program-code"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Program Code (Optional)
              </label>
              <input
                id="program-code"
                type="text"
                {...register('code')}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
                placeholder="e.g. ON-01 or OFF-04"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="program-date"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Date
              </label>
              <input
                id="program-date"
                type="date"
                {...register('date')}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="program-venue"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Venue
              </label>
              <input
                id="program-venue"
                type="text"
                {...register('venue')}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
                placeholder="e.g. Main Auditorium"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="program-start"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Start Time
              </label>
              <input
                id="program-start"
                type="time"
                {...register('startTime')}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="program-end"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                End Time
              </label>
              <input
                id="program-end"
                type="time"
                {...register('endTime')}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="program-description"
              className="mb-1.5 block text-xs font-semibold text-ink-soft"
            >
              Description (Optional)
            </label>
            <textarea
              id="program-description"
              rows={2}
              {...register('description')}
              className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
              placeholder="Brief overview of the program..."
            />
          </div>

          <div>
            <label
              htmlFor="program-instructions"
              className="mb-1.5 block text-xs font-semibold text-ink-soft"
            >
              Instructions (Optional)
            </label>
            <textarea
              id="program-instructions"
              rows={2}
              {...register('instructions')}
              className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
              placeholder="Time limits, participant rules, or reporting instructions..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link
              to="/admin/programs"
              className="rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-semibold text-ink hover:bg-cream"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting || createMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink/90 disabled:opacity-50"
            >
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              {isSubmitting || createMutation.isPending
                ? 'Creating...'
                : 'Create Program'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  )
}
