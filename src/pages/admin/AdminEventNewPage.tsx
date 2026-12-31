import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, CalendarPlus, Info } from 'lucide-react'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { useCreateOnstageEvent } from '../../features/admin/events/queries'
import {
  onstageEventSchema,
  type OnstageEventFormValues,
} from '../../features/admin/events/schemas'

export function AdminEventNewPage() {
  const navigate = useNavigate()
  const createMutation = useCreateOnstageEvent()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OnstageEventFormValues>({
    resolver: zodResolver(onstageEventSchema),
    defaultValues: {
      name: '',
      code: '',
      participationType: 'individual',
      description: '',
    },
  })

  const onSubmit = async (values: OnstageEventFormValues) => {
    setSubmitError(null)
    try {
      const created = await createMutation.mutateAsync({
        name: values.name,
        code: values.code || undefined,
        participationType: values.participationType,
        stageType: 'onstage',
        description: values.description || undefined,
      })
      navigate(`/admin/events/${encodeURIComponent(created.eventId)}`)
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to create event.',
      )
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        to="/admin/events"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to events
      </Link>

      <SectionHeading
        as="h1"
        eyebrow="Programs"
        title="Create Onstage Event"
        subtitle="Add a manual onstage competition item."
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-mask/30 bg-mask/10 p-3.5 text-xs text-ink">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-mask" aria-hidden="true" />
        <p>
          Offstage items should be imported from the supplied JSON source via{' '}
          <Link to="/admin/imports" className="font-semibold underline">
            JSON Imports
          </Link>
          .
        </p>
      </div>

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
              htmlFor="event-name"
              className="mb-1.5 block text-xs font-semibold text-ink-soft"
            >
              Event Name *
            </label>
            <input
              id="event-name"
              type="text"
              {...register('name')}
              className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
              placeholder="e.g. Mappilapattu"
            />
            {errors.name ? (
              <p className="mt-1 text-xs text-danger">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="event-code"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Event Code (Optional)
              </label>
              <input
                id="event-code"
                type="text"
                {...register('code')}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
                placeholder="e.g. ON-01"
              />
            </div>

            <div>
              <label
                htmlFor="event-participation"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Participation Type *
              </label>
              <select
                id="event-participation"
                {...register('participationType')}
                className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
              >
                <option value="individual">Individual</option>
                <option value="group">Group</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="event-stage"
              className="mb-1.5 block text-xs font-semibold text-ink-soft"
            >
              Stage Type
            </label>
            <input
              id="event-stage"
              type="text"
              value="Onstage"
              readOnly
              className="w-full rounded-xl border border-line bg-cream px-3.5 py-2.5 text-sm text-ink-soft"
            />
          </div>

          <div>
            <label
              htmlFor="event-description"
              className="mb-1.5 block text-xs font-semibold text-ink-soft"
            >
              Description (Optional)
            </label>
            <textarea
              id="event-description"
              rows={3}
              {...register('description')}
              className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
              placeholder="Optional notes or rules summary..."
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSubmitting || createMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink/90 disabled:opacity-50"
            >
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              {isSubmitting || createMutation.isPending
                ? 'Creating...'
                : 'Create Onstage Event'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  )
}
