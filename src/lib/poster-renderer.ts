import type {
  PosterTemplateLayout,
  PosterTextFieldConfig,
} from '../features/admin/templates/types'

export interface PosterRenderData {
  eventTitle: string
  positionLabels: string
  winnerNames: string
  festivalDate?: string
}

/**
 * Wraps a single paragraph of text to fit within maxWidth on a 2D Canvas context.
 */
export function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const paragraphs = text.split('\n')
  const lines: string[] = []

  for (const paragraph of paragraphs) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean)
    if (words.length === 0) {
      lines.push('')
      continue
    }

    let current = words[0]
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate
      } else {
        lines.push(current)
        current = words[i]
      }
    }
    lines.push(current)
  }

  return lines
}

export function drawPosterField(
  ctx: CanvasRenderingContext2D,
  field: PosterTextFieldConfig,
  text: string,
): void {
  if (!field.enabled || !text.trim()) return

  ctx.save()
  ctx.font = `${field.fontWeight} ${field.fontSize}px ${field.fontFamily}`
  ctx.fillStyle = field.color
  ctx.textAlign = field.align
  ctx.textBaseline = 'top'

  const lines = wrapCanvasLines(ctx, text, Math.max(40, field.maxWidth))
  const stepY = field.fontSize * field.lineHeight

  lines.forEach((line, index) => {
    ctx.fillText(line, field.x, field.y + index * stepY, field.maxWidth)
  })

  ctx.restore()
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () =>
      reject(new Error('Unable to load poster template image.'))
    img.src = src
  })
}

export async function renderPosterToDataUrl(options: {
  imageUrl?: string
  width: number
  height: number
  layout: PosterTemplateLayout
  data: PosterRenderData
}): Promise<string> {
  const canvas = document.createElement('canvas')
  canvas.width = options.width
  canvas.height = options.height

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Browser Canvas 2D context is unavailable.')
  }

  if (options.imageUrl) {
    const img = await loadImageElement(options.imageUrl)
    canvas.width = img.naturalWidth || options.width
    canvas.height = img.naturalHeight || options.height
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  } else {
    ctx.fillStyle = '#fbf6ea'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.strokeStyle = '#e6dcc8'
    ctx.lineWidth = 6
    ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48)
  }

  for (const field of options.layout.fields) {
    const text =
      field.key === 'eventTitle'
        ? options.data.eventTitle
        : field.key === 'positionLabels'
          ? options.data.positionLabels
          : field.key === 'winnerNames'
            ? options.data.winnerNames
            : options.data.festivalDate ?? ''

    drawPosterField(ctx, field, text)
  }

  return canvas.toDataURL('image/png')
}
