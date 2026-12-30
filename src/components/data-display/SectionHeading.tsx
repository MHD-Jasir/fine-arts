import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface SectionHeadingProps {
  title: string
  subtitle?: string
  eyebrow?: string
  action?: ReactNode
  as?: 'h1' | 'h2' | 'h3'
  className?: string
}

export function SectionHeading({
  title,
  subtitle,
  eyebrow,
  action,
  as: Heading = 'h2',
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
    >
      <div className="space-y-1">
        {eyebrow ? (
          <p className="text-xs font-semibold tracking-widest text-coral uppercase">
            {eyebrow}
          </p>
        ) : null}
        <Heading className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {title}
        </Heading>
        {subtitle ? (
          <p className="max-w-2xl text-sm text-ink-soft sm:text-base">
            {subtitle}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
