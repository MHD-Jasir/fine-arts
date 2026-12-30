import { useState } from 'react'
import { cn } from '../../lib/utils'

interface BrandLogoProps {
  src: string
  alt: string
  fallbackLabel: string
  className?: string
  imgClassName?: string
}

/**
 * Renders a brand logo preserving its natural aspect ratio.
 * If the asset is unavailable, displays a clearly labelled logo slot rather than a generic icon.
 */
export function BrandLogo({
  src,
  alt,
  fallbackLabel,
  className,
  imgClassName,
}: BrandLogoProps) {
  const [hasError, setHasError] = useState(false)

  if (hasError || !src) {
    return (
      <span
        role="img"
        aria-label={alt}
        className={cn(
          'inline-flex items-center justify-center rounded-lg border border-dashed border-ink/25 bg-paper px-2.5 py-1 text-xs font-semibold tracking-wide text-ink-soft',
          className,
        )}
      >
        {fallbackLabel}
      </span>
    )
  }

  return (
    <span className={cn('inline-flex items-center justify-center shrink-0', className)}>
      <img
        src={src}
        alt={alt}
        onError={() => setHasError(true)}
        className={cn('h-full w-auto max-w-full object-contain', imgClassName)}
      />
    </span>
  )
}
