import { useEffect, useState } from 'react'
import { Download, Image as ImageIcon, Maximize2, X } from 'lucide-react'
import type { PublicEventResultDetail } from '../../features/public/results/types'
import { renderPosterToDataUrl } from '../../lib/poster-renderer'
import { slugifyFilename } from '../../lib/utils'
import { Card } from './Card'

interface PublicPosterGeneratorProps {
  result: PublicEventResultDetail
}

export function PublicPosterGenerator({ result }: PublicPosterGeneratorProps) {
  const [posterDataUrl, setPosterDataUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [isFullSize, setIsFullSize] = useState(false)

  const template = result.poster?.template

  useEffect(() => {
    if (!isOpen || !template) return
    let cancelled = false
    setError(null)

    const positionLabels = result.positions.map((p) => p.label).join(' · ')
    const winnerNames = result.positions
      .map((pos) => {
        const names = pos.winners
          .map((w) =>
            result.classification === 'group'
              ? `${w.departmentName} (${w.students.map((s) => s.name).join(', ')})`
              : `${w.students.map((s) => s.name).join(', ')} (${w.departmentName})`,
          )
          .join(' | ')
        return `${pos.label}: ${names}`
      })
      .join('\n')

    void renderPosterToDataUrl({
      imageUrl: template.imageUrl || undefined,
      width: template.width,
      height: template.height,
      layout: template.layout,
      data: {
        eventTitle: result.eventName,
        positionLabels,
        winnerNames,
        festivalDate: result.poster?.festivalDate,
      },
    })
      .then((url) => {
        if (!cancelled) setPosterDataUrl(url)
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to render result poster.',
          )
        }
      })

    return () => {
      cancelled = true
    }
  }, [isOpen, template, result])

  if (!result.poster?.available) return null

  if (!template && result.poster.downloadUrl) {
    return (
      <a
        href={result.poster.downloadUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-xl border border-line bg-cream px-4 py-2 text-sm font-semibold text-ink transition hover:bg-line/50"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        Result Poster
      </a>
    )
  }

  if (!template) return null

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-xl border border-line bg-cream px-4 py-2 text-sm font-semibold text-ink transition hover:bg-line/50"
      >
        <ImageIcon className="h-4 w-4" aria-hidden="true" />
        {isOpen ? 'Hide Result Poster' : 'Generate Result Poster'}
      </button>

      {isOpen ? (
        <Card className="space-y-3">
          {error ? (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          ) : posterDataUrl ? (
            <>
              <img
                src={posterDataUrl}
                alt={`${result.eventName} result poster`}
                className="max-h-[480px] w-auto rounded-xl border border-line object-contain"
              />
              <div className="flex flex-wrap gap-2">
                <a
                  href={posterDataUrl}
                  download={`${slugifyFilename(result.eventName)}-poster.png`}
                  className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-cream hover:bg-ink/90"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download PNG Poster
                </a>
                <button
                  type="button"
                  onClick={() => setIsFullSize(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2 text-sm font-semibold text-ink hover:bg-cream"
                >
                  <Maximize2 className="h-4 w-4" aria-hidden="true" />
                  View Full Size
                </button>
              </div>
              {isFullSize ? (
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Full size result poster"
                  className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4"
                >
                  <button
                    type="button"
                    onClick={() => setIsFullSize(false)}
                    aria-label="Close full size poster"
                    className="fixed top-4 right-4 rounded-full bg-paper p-2 text-ink shadow-md"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <img
                    src={posterDataUrl}
                    alt={`${result.eventName} full size poster`}
                    className="max-h-[92vh] max-w-[95vw] rounded-xl object-contain"
                  />
                </div>
              ) : null}
            </>
          ) : (
            <p className="text-sm text-ink-soft">Rendering poster...</p>
          )}
        </Card>
      ) : null}
    </div>
  )
}
