import { useEffect, useState, type ChangeEvent } from 'react'
import { CheckCircle2, Image as ImageIcon, Save, Upload } from 'lucide-react'
import { Badge } from '../../components/data-display/Badge'
import { Card } from '../../components/data-display/Card'
import { SectionHeading } from '../../components/data-display/SectionHeading'
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { LoadingSkeleton } from '../../components/feedback/LoadingSkeleton'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'
import {
  requestTemplateUploadUrl,
  uploadFileToSignedUrl,
} from '../../features/admin/templates/api'
import {
  useActivateTemplate,
  useAdminTemplates,
  useRegisterTemplate,
  useUpdateTemplateLayout,
} from '../../features/admin/templates/queries'
import type {
  PosterTemplateLayout,
  PosterTextFieldConfig,
  ResultTemplate,
} from '../../features/admin/templates/types'
import { renderPosterToDataUrl } from '../../lib/poster-renderer'

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const MAX_FILE_BYTES = 5 * 1024 * 1024

export function AdminTemplatesPage() {
  const { hasPermission } = useAdminAuth()
  const canWrite = hasPermission('templates:write') || hasPermission('events:write')

  const templatesQuery = useAdminTemplates()
  const registerMutation = useRegisterTemplate()
  const updateLayoutMutation = useUpdateTemplateLayout()
  const activateMutation = useActivateTemplate()

  const [selectedTemplate, setSelectedTemplate] =
    useState<ResultTemplate | null>(null)
  const [layoutDraft, setLayoutDraft] = useState<PosterTemplateLayout | null>(
    null,
  )
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [templateName, setTemplateName] = useState('')
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploadDimensions, setUploadDimensions] = useState<{
    width: number
    height: number
  }>({ width: 1080, height: 1350 })
  const [activateTarget, setActivateTarget] = useState<ResultTemplate | null>(
    null,
  )
  const [isUploading, setIsUploading] = useState(false)
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  useEffect(() => {
    if (!selectedTemplate && templatesQuery.data?.[0]) {
      setSelectedTemplate(templatesQuery.data[0])
      setLayoutDraft(templatesQuery.data[0].layout)
    }
  }, [selectedTemplate, templatesQuery.data])

  useEffect(() => {
    if (!selectedTemplate || !layoutDraft) return
    let cancelled = false
    void renderPosterToDataUrl({
      imageUrl: selectedTemplate.imageUrl || undefined,
      width: selectedTemplate.width,
      height: selectedTemplate.height,
      layout: layoutDraft,
      data: {
        eventTitle: 'Sample Event Title (Preview Only)',
        positionLabels: '1st Place · 2nd Place',
        winnerNames:
          'Sample Winner One (English)\nSample Group Team (Computer Science)',
        festivalDate: 'Gulrang 2026 · MAMO College',
      },
    })
      .then((url) => {
        if (!cancelled) setPreviewUrl(url)
      })
      .catch(() => {
        if (!cancelled) setPreviewUrl(null)
      })

    return () => {
      cancelled = true
    }
  }, [selectedTemplate, layoutDraft])

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFeedback(null)
    const file = e.target.files?.[0] ?? null
    if (!file) {
      setUploadFile(null)
      return
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      setFeedback({
        type: 'error',
        message: 'Only PNG, JPEG, and WebP images are allowed.',
      })
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      setFeedback({
        type: 'error',
        message: 'Template image must be 5 MB or smaller.',
      })
      return
    }
    setUploadFile(file)
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      setUploadDimensions({
        width: img.naturalWidth || 1080,
        height: img.naturalHeight || 1350,
      })
      URL.revokeObjectURL(objectUrl)
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
    }
    img.src = objectUrl
  }

  const handleUploadTemplate = async () => {
    if (!uploadFile || !templateName.trim()) return
    setFeedback(null)
    setIsUploading(true)
    try {
      const signed = await requestTemplateUploadUrl(
        uploadFile.name,
        uploadFile.type,
      )
      await uploadFileToSignedUrl(signed.uploadUrl, uploadFile)
      const created = await registerMutation.mutateAsync({
        name: templateName.trim(),
        storagePath: signed.storagePath,
        width: uploadDimensions.width,
        height: uploadDimensions.height,
        layout: layoutDraft ?? { fields: [] },
      })
      setSelectedTemplate(created)
      setLayoutDraft(created.layout)
      setTemplateName('')
      setUploadFile(null)
      setFeedback({
        type: 'success',
        message: 'Template uploaded and registered.',
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to upload template.',
      })
    } finally {
      setIsUploading(false)
    }
  }

  const updateField = (
    index: number,
    patch: Partial<PosterTextFieldConfig>,
  ) => {
    if (!layoutDraft) return
    setLayoutDraft({
      fields: layoutDraft.fields.map((f, i) =>
        i === index ? { ...f, ...patch } : f,
      ),
    })
  }

  const handleSaveLayout = async () => {
    if (!selectedTemplate || !layoutDraft) return
    setFeedback(null)
    try {
      const updated = await updateLayoutMutation.mutateAsync({
        templateId: selectedTemplate.templateId,
        layout: layoutDraft,
      })
      setSelectedTemplate(updated)
      setFeedback({ type: 'success', message: 'Template layout saved.' })
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to save template layout.',
      })
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        as="h1"
        eyebrow="Result Posters"
        title="Result Template Management"
        subtitle="Upload trusted poster templates, configure text layout coordinates, preview with sample text, and activate."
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
          <h2 className="font-display text-lg font-bold text-ink">
            Upload New Template (PNG, JPEG, WebP · Max 5 MB)
          </h2>
          <div className="grid gap-3 sm:grid-cols-3 sm:items-end">
            <div>
              <label
                htmlFor="tpl-name"
                className="mb-1 block text-xs font-semibold text-ink-soft"
              >
                Template Name *
              </label>
              <input
                id="tpl-name"
                type="text"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="e.g. Gulrang Official 2026"
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink"
              />
            </div>
            <div>
              <label
                htmlFor="tpl-file"
                className="mb-1 block text-xs font-semibold text-ink-soft"
              >
                Image File *
              </label>
              <input
                id="tpl-file"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="block w-full rounded-xl border border-line bg-paper px-3 py-1.5 text-xs text-ink"
              />
            </div>
            <button
              type="button"
              disabled={!uploadFile || !templateName.trim() || isUploading}
              onClick={() => void handleUploadTemplate()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-cream disabled:opacity-50"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              {isUploading ? 'Uploading...' : 'Upload Template'}
            </button>
          </div>
        </Card>
      ) : null}

      {templatesQuery.isLoading ? (
        <LoadingSkeleton lines={5} label="Loading templates" />
      ) : templatesQuery.isError ? (
        <ErrorState
          error={templatesQuery.error}
          onRetry={() => void templatesQuery.refetch()}
        />
      ) : !templatesQuery.data || templatesQuery.data.length === 0 ? (
        <EmptyState
          title="No result templates uploaded"
          description="Upload a PNG, JPEG, or WebP template above."
          icon={<ImageIcon className="h-5 w-5" />}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="space-y-3">
            <h2 className="font-display text-lg font-bold text-ink">
              Templates
            </h2>
            <ul className="space-y-2">
              {templatesQuery.data.map((tpl) => (
                <li
                  key={tpl.templateId}
                  className="rounded-xl border border-line bg-cream/50 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {tpl.imageUrl ? (
                        <img
                          src={tpl.imageUrl}
                          alt={`${tpl.name} thumbnail`}
                          className="h-10 w-10 rounded-lg border border-line object-cover"
                        />
                      ) : null}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTemplate(tpl)
                          setLayoutDraft(tpl.layout)
                        }}
                        className="text-left text-sm font-semibold text-ink hover:text-coral"
                      >
                        {tpl.name}
                      </button>
                    </div>
                    {tpl.active ? (
                      <Badge variant="pine">Active</Badge>
                    ) : (
                      <Badge variant="neutral">Inactive</Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-ink-soft">
                    {tpl.width} × {tpl.height}px
                  </p>
                  {canWrite && !tpl.active ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTemplate(tpl)
                        setLayoutDraft(tpl.layout)
                        setActivateTarget(tpl)
                      }}
                      className="mt-2 inline-flex items-center gap-1 rounded-lg bg-pine px-2.5 py-1 text-xs font-semibold text-cream"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Preview & Activate
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          </Card>

          {selectedTemplate && layoutDraft ? (
            <Card className="space-y-4 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-ink">
                  Layout Editor · {selectedTemplate.name}
                </h2>
                {canWrite ? (
                  <button
                    type="button"
                    disabled={updateLayoutMutation.isPending}
                    onClick={() => void handleSaveLayout()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2 text-xs font-semibold text-cream disabled:opacity-50"
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    Save Layout
                  </button>
                ) : null}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  {layoutDraft.fields.map((field, index) => (
                    <div
                      key={field.key}
                      className="space-y-2 rounded-xl border border-line bg-cream/40 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-ink">
                          {field.label}
                        </span>
                        <label className="inline-flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={field.enabled}
                            onChange={(e) =>
                              updateField(index, { enabled: e.target.checked })
                            }
                          />
                          Enabled
                        </label>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <label>
                          X
                          <input
                            type="number"
                            value={field.x}
                            onChange={(e) =>
                              updateField(index, { x: Number(e.target.value) })
                            }
                            className="mt-0.5 w-full rounded-lg border border-line bg-paper px-2 py-1"
                          />
                        </label>
                        <label>
                          Y
                          <input
                            type="number"
                            value={field.y}
                            onChange={(e) =>
                              updateField(index, { y: Number(e.target.value) })
                            }
                            className="mt-0.5 w-full rounded-lg border border-line bg-paper px-2 py-1"
                          />
                        </label>
                        <label>
                          Max W
                          <input
                            type="number"
                            value={field.maxWidth}
                            onChange={(e) =>
                              updateField(index, {
                                maxWidth: Number(e.target.value),
                              })
                            }
                            className="mt-0.5 w-full rounded-lg border border-line bg-paper px-2 py-1"
                          />
                        </label>
                        <label>
                          Size
                          <input
                            type="number"
                            value={field.fontSize}
                            onChange={(e) =>
                              updateField(index, {
                                fontSize: Number(e.target.value),
                              })
                            }
                            className="mt-0.5 w-full rounded-lg border border-line bg-paper px-2 py-1"
                          />
                        </label>
                        <label>
                          Align
                          <select
                            value={field.align}
                            onChange={(e) =>
                              updateField(index, {
                                align: e.target.value as 'left' | 'center' | 'right',
                              })
                            }
                            className="mt-0.5 w-full rounded-lg border border-line bg-paper px-2 py-1"
                          >
                            <option value="left">Left</option>
                            <option value="center">Center</option>
                            <option value="right">Right</option>
                          </select>
                        </label>
                        <label>
                          Font Family
                          <select
                            value={field.fontFamily}
                            onChange={(e) =>
                              updateField(index, { fontFamily: e.target.value })
                            }
                            className="mt-0.5 w-full rounded-lg border border-line bg-paper px-2 py-1"
                          >
                            <option value="Outfit, sans-serif">Outfit</option>
                            <option value="Fraunces, serif">Fraunces</option>
                            <option value="Georgia, serif">Georgia</option>
                            <option value="Arial, sans-serif">Arial</option>
                          </select>
                        </label>
                        <label>
                          Weight
                          <select
                            value={field.fontWeight}
                            onChange={(e) =>
                              updateField(index, {
                                fontWeight: e.target.value as '400' | '600' | '700',
                              })
                            }
                            className="mt-0.5 w-full rounded-lg border border-line bg-paper px-2 py-1"
                          >
                            <option value="400">Regular (400)</option>
                            <option value="600">Semibold (600)</option>
                            <option value="700">Bold (700)</option>
                          </select>
                        </label>
                        <label>
                          Line Height
                          <input
                            type="number"
                            step="0.05"
                            min="0.8"
                            max="3"
                            value={field.lineHeight}
                            onChange={(e) =>
                              updateField(index, {
                                lineHeight: Number(e.target.value),
                              })
                            }
                            className="mt-0.5 w-full rounded-lg border border-line bg-paper px-2 py-1"
                          />
                        </label>
                        <label>
                          Color
                          <input
                            type="color"
                            value={field.color}
                            onChange={(e) =>
                              updateField(index, { color: e.target.value })
                            }
                            className="mt-0.5 h-7 w-full rounded-lg border border-line bg-paper p-0.5"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-ink-soft uppercase">
                    Sample Text Preview (Not Real Result Data)
                  </p>
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Sample poster layout preview"
                      className="w-full rounded-xl border border-line object-contain"
                    />
                  ) : (
                    <div className="rounded-xl border border-dashed border-line p-8 text-center text-xs text-ink-soft">
                      Rendering sample preview...
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ) : null}
        </div>
      )}
      <ConfirmDialog
        open={Boolean(activateTarget)}
        title="Activate Result Template"
        description={
          activateTarget
            ? `Activate "${activateTarget.name}" as the public result poster template? This replaces the currently active template.`
            : ''
        }
        confirmLabel="Confirm & Activate"
        variant="primary"
        isPending={activateMutation.isPending}
        onConfirm={() => {
          if (!activateTarget) return
          void activateMutation
            .mutateAsync(activateTarget.templateId)
            .then(() => {
              setActivateTarget(null)
              setFeedback({
                type: 'success',
                message: 'Result template activated.',
              })
            })
            .catch((err) => {
              setActivateTarget(null)
              setFeedback({
                type: 'error',
                message:
                  err instanceof Error
                    ? err.message
                    : 'Unable to activate template.',
              })
            })
        }}
        onCancel={() => setActivateTarget(null)}
      />
    </div>
  )
}
