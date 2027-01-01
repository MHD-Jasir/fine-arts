import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Archive, Eye, Megaphone, Send } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import {
  useAdminAnnouncements,
  useArchiveAnnouncement,
  useCreateAnnouncementDraft,
  usePublishAnnouncement,
  useUpdateAnnouncementDraft,
} from '../../features/admin/announcements/queries'
import {
  announcementFormSchema,
  type AnnouncementFormValues,
} from '../../features/admin/announcements/schemas'
import type { AdminAnnouncement } from '../../features/admin/announcements/types'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'
import { useAdminEvents } from '../../features/admin/events/queries'
import { formatDateTime } from '../../lib/utils'

export function AdminAnnouncementsPage() {
  const { hasPermission } = useAdminAuth()
  const canWrite = hasPermission('announcements:write') || hasPermission('events:write')

  const announcementsQuery = useAdminAnnouncements()
  const eventsQuery = useAdminEvents()
  const createDraft = useCreateAnnouncementDraft()
  const updateDraft = useUpdateAnnouncementDraft()
  const publishMutation = usePublishAnnouncement()
  const archiveMutation = useArchiveAnnouncement()

  const [editing, setEditing] = useState<AdminAnnouncement | null>(null)
  const [archiveTarget, setArchiveTarget] = useState<AdminAnnouncement | null>(
    null,
  )
  const [showPreview, setShowPreview] = useState(false)
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const {
    register,
    watch,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AnnouncementFormValues>({
    resolver: zodResolver(announcementFormSchema),
    defaultValues: {
      title: '',
      body: '',
      type: 'general',
      priority: 'normal',
      relatedEventId: '',
      expiresAt: '',
    },
  })

  const previewValues = watch()

  const onSubmit = async (values: AnnouncementFormValues) => {
    setFeedback(null)
    try {
      const payload = {
        ...values,
        relatedEventId: values.relatedEventId || undefined,
        expiresAt: values.expiresAt || null,
      }
      if (editing) {
        await updateDraft.mutateAsync({
          announcementId: editing.announcementId,
          payload,
        })
        setEditing(null)
        setFeedback({ type: 'success', message: 'Draft updated.' })
      } else {
        await createDraft.mutateAsync(payload)
        setFeedback({ type: 'success', message: 'Draft saved.' })
      }
      reset()
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to save announcement.',
      })
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        as="h1"
        eyebrow="Communications"
        title="Announcement Management"
        subtitle="Create drafts, preview public appearance, publish notices, and archive expired items."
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
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">
              {editing ? `Edit Draft: ${editing.title}` : 'New Announcement Draft'}
            </h2>
            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-cream px-3 py-1.5 text-xs font-semibold text-ink"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              {showPreview ? 'Hide Preview' : 'Preview Public Appearance'}
            </button>
          </div>

          {showPreview ? (
            <div className="rounded-xl border border-coral/30 bg-cream/60 p-4">
              <div className="flex items-center gap-2">
                <Badge
                  variant={previewValues.priority === 'high' ? 'coral' : 'violet'}
                >
                  {previewValues.priority === 'high'
                    ? 'Priority'
                    : previewValues.type}
                </Badge>
                <span className="text-xs text-ink-soft">Public Preview</span>
              </div>
              <p className="mt-2 font-display text-lg font-bold text-ink">
                {previewValues.title || 'Announcement Title'}
              </p>
              <p className="mt-1 whitespace-pre-line text-sm text-ink-soft">
                {previewValues.body || 'Announcement body preview...'}
              </p>
            </div>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
            <div>
              <label
                htmlFor="ann-title"
                className="mb-1 block text-xs font-semibold text-ink-soft"
              >
                Title *
              </label>
              <input
                id="ann-title"
                type="text"
                {...register('title')}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink"
              />
              {errors.title ? (
                <p className="mt-1 text-xs text-danger">{errors.title.message}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="ann-body"
                className="mb-1 block text-xs font-semibold text-ink-soft"
              >
                Body *
              </label>
              <textarea
                id="ann-body"
                rows={3}
                {...register('body')}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink"
              />
              {errors.body ? (
                <p className="mt-1 text-xs text-danger">{errors.body.message}</p>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <label
                  htmlFor="ann-type"
                  className="mb-1 block text-xs font-semibold text-ink-soft"
                >
                  Type
                </label>
                <select
                  id="ann-type"
                  {...register('type')}
                  className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                >
                  <option value="general">General</option>
                  <option value="schedule">Schedule</option>
                  <option value="result">Result</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="ann-priority"
                  className="mb-1 block text-xs font-semibold text-ink-soft"
                >
                  Priority
                </label>
                <select
                  id="ann-priority"
                  {...register('priority')}
                  className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                >
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="ann-event"
                  className="mb-1 block text-xs font-semibold text-ink-soft"
                >
                  Related Event
                </label>
                <select
                  id="ann-event"
                  {...register('relatedEventId')}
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
                  htmlFor="ann-expiry"
                  className="mb-1 block text-xs font-semibold text-ink-soft"
                >
                  Expiry (Optional)
                </label>
                <input
                  id="ann-expiry"
                  type="datetime-local"
                  {...register('expiresAt')}
                  className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              {editing ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(null)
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
                className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-cream"
              >
                {editing ? 'Update Draft' : 'Save Draft'}
              </button>
            </div>
          </form>
        </Card>
      ) : null}

      {announcementsQuery.isLoading ? (
        <LoadingSkeleton lines={5} label="Loading announcements" />
      ) : announcementsQuery.isError ? (
        <ErrorState
          error={announcementsQuery.error}
          onRetry={() => void announcementsQuery.refetch()}
        />
      ) : !announcementsQuery.data || announcementsQuery.data.length === 0 ? (
        <EmptyState
          title="No announcements yet"
          description="Create a draft announcement above."
          icon={<Megaphone className="h-5 w-5" />}
        />
      ) : (
        <div className="space-y-3">
          {announcementsQuery.data.map((item) => (
            <Card
              key={item.announcementId}
              className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      item.status === 'Published'
                        ? 'pine'
                        : item.status === 'Archived'
                          ? 'neutral'
                          : 'amber'
                    }
                  >
                    {item.status}
                  </Badge>
                  <Badge variant="violet">{item.type}</Badge>
                  {item.priority === 'high' ? (
                    <Badge variant="coral">High Priority</Badge>
                  ) : null}
                </div>
                <p className="font-display text-base font-bold text-ink">
                  {item.title}
                </p>
                <p className="text-xs text-ink-soft">
                  {item.publishedAt
                    ? `Published ${formatDateTime(item.publishedAt)}`
                    : 'Not published yet'}
                  {item.expiresAt
                    ? ` · Expires ${formatDateTime(item.expiresAt)}`
                    : ''}
                </p>
              </div>

              {canWrite ? (
                <div className="flex flex-wrap gap-2">
                  {item.status === 'Draft' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(item)
                          reset({
                            title: item.title,
                            body: item.body,
                            type: item.type,
                            priority: item.priority,
                            relatedEventId: item.relatedEventId ?? '',
                            expiresAt: item.expiresAt ?? '',
                          })
                        }}
                        className="rounded-xl border border-line bg-cream px-3 py-1.5 text-xs font-semibold text-ink"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void publishMutation.mutateAsync(item.announcementId)
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-pine px-3 py-1.5 text-xs font-semibold text-cream"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        Publish
                      </button>
                    </>
                  ) : null}
                  {item.status !== 'Archived' ? (
                    <button
                      type="button"
                      onClick={() => setArchiveTarget(item)}
                      className="inline-flex items-center gap-1 rounded-xl border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft hover:text-ink"
                    >
                      <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                      Archive
                    </button>
                  ) : null}
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      )}
      <ConfirmDialog
        open={Boolean(archiveTarget)}
        title="Archive Announcement"
        description={
          archiveTarget
            ? `Archive "${archiveTarget.title}"? Archived announcements are hidden from the public notice board.`
            : ''
        }
        confirmLabel="Archive"
        isPending={archiveMutation.isPending}
        onConfirm={() => {
          if (!archiveTarget) return
          void archiveMutation
            .mutateAsync(archiveTarget.announcementId)
            .then(() => {
              setArchiveTarget(null)
              setFeedback({ type: 'success', message: 'Announcement archived.' })
            })
            .catch((err) => {
              setArchiveTarget(null)
              setFeedback({
                type: 'error',
                message:
                  err instanceof Error
                    ? err.message
                    : 'Unable to archive announcement.',
              })
            })
        }}
        onCancel={() => setArchiveTarget(null)}
      />
    </div>
  )
}
