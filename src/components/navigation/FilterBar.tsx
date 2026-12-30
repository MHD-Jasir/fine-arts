import { cn } from '../../lib/utils'

export interface FilterOption<T extends string = string> {
  value: T
  label: string
}

interface FilterSelectProps<T extends string> {
  id: string
  label: string
  value: T
  onChange: (value: T) => void
  options: readonly FilterOption<T>[]
  className?: string
}

export function FilterSelect<T extends string>({
  id,
  label,
  value,
  onChange,
  options,
  className,
}: FilterSelectProps<T>) {
  return (
    <div className={cn('min-w-[150px]', className)}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-ink-soft">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}

interface FilterPillsProps<T extends string> {
  label: string
  value: T
  onChange: (value: T) => void
  options: readonly FilterOption<T>[]
  className?: string
}

export function FilterPills<T extends string>({
  label,
  value,
  onChange,
  options,
  className,
}: FilterPillsProps<T>) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <span className="block text-xs font-semibold text-ink-soft">{label}</span>
      <div
        role="group"
        aria-label={label}
        className="flex flex-wrap gap-2"
      >
        {options.map((opt) => {
          const active = opt.value === value
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt.value)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-medium transition sm:text-sm',
                active
                  ? 'border-ink bg-ink text-cream'
                  : 'border-line bg-paper text-ink-soft hover:border-ink/30 hover:text-ink',
              )}
            >
              {opt.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
