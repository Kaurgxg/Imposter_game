import { cn } from '@/lib/utils'

// Accessible, touch-friendly radio options. The real <input type="radio">
// stays in the DOM (visually hidden) so keyboard and screen-reader users
// get native radio behaviour, while the visible pill or card shows the state.

interface ChoiceProps {
  name: string
  checked: boolean
  onChange: () => void
  children?: React.ReactNode
  className?: string
}

export function ChoiceChip({ name, checked, onChange, children, className }: ChoiceProps) {
  return (
    <label className={cn('relative cursor-pointer select-none', className)}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="inline-flex min-h-11 w-full items-center justify-center rounded-2xl border-2 border-ink/15 bg-cream/60 px-4 text-sm font-semibold text-ink transition-all duration-150 hover:border-ink/40 peer-checked:border-ink peer-checked:bg-butter peer-checked:shadow-[0_3px_0_0_var(--ink)] peer-focus-visible:ring-4 peer-focus-visible:ring-ring/40">
        {children}
      </span>
    </label>
  )
}

interface ChoiceCardProps extends ChoiceProps {
  icon?: React.ReactNode
  title: string
  description: string
}

export function ChoiceCard({ name, checked, onChange, icon, title, description, className }: ChoiceCardProps) {
  return (
    <label className={cn('relative h-full cursor-pointer', className)}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="flex h-full flex-col gap-1.5 rounded-3xl border-2 border-ink/15 bg-cream/60 p-4 transition-all duration-150 hover:border-ink/40 peer-checked:border-ink peer-checked:bg-lavender/45 peer-checked:shadow-[0_4px_0_0_var(--ink)] peer-focus-visible:ring-4 peer-focus-visible:ring-ring/40">
        <span className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-ink">
          {icon}
          {title}
        </span>
        <span className="text-sm leading-relaxed text-ink-soft">{description}</span>
      </span>
    </label>
  )
}
