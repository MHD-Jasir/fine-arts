import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export type BadgeVariant =
  | 'neutral'
  | 'coral'
  | 'amber'
  | 'gold'
  | 'violet'
  | 'mask'
  | 'pine'
  | 'danger'

const variantStyles: Record<BadgeVariant, string> = {
  neutral: 'border-line bg-paper text-ink-soft',
  coral: 'border-coral/25 bg-coral/10 text-coral',
  amber: 'border-amber/30 bg-amber/12 text-ink',
  gold: 'border-gold/40 bg-gold/15 text-ink',
  violet: 'border-violet/25 bg-violet/10 text-violet',
  mask: 'border-mask/25 bg-mask/10 text-mask',
  pine: 'border-pine/25 bg-pine/10 text-pine',
  danger: 'border-danger/25 bg-danger/10 text-danger',
}

interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
  icon?: ReactNode
  className?: string
}

export function Badge({
  children,
  variant = 'neutral',
  icon,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5',
        variantStyles[variant],
        className,
      )}
    >
      {icon ? <span className="shrink-0" aria-hidden="true">{icon}</span> : null}
      <span>{children}</span>
    </span>
  )
}
