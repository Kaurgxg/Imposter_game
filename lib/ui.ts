import { cn } from '@/lib/utils'

// Small shared style recipes so every button, card and input in the app
// looks like it belongs to the same playful, chunky sticker family.

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'mint' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition-all duration-150 select-none ' +
  'disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40'

const pressable =
  'border-2 border-ink shadow-[0_4px_0_0_var(--ink)] hover:-translate-y-0.5 hover:shadow-[0_6px_0_0_var(--ink)] ' +
  'active:translate-y-1 active:shadow-[0_0_0_0_var(--ink)] disabled:translate-y-0 disabled:shadow-[0_4px_0_0_var(--ink)]'

const buttonVariants: Record<ButtonVariant, string> = {
  primary: cn('bg-primary text-primary-foreground', pressable),
  secondary: cn('bg-card text-ink', pressable),
  accent: cn('bg-coral text-ink', pressable),
  mint: cn('bg-mint text-ink', pressable),
  ghost: 'text-ink hover:bg-ink/5 active:bg-ink/10',
}

const buttonSizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-12 px-5 text-base',
  lg: 'h-14 px-6 text-lg',
}

export function buttonStyles(options: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}): string {
  const { variant = 'primary', size = 'md', className } = options
  return cn(buttonBase, buttonVariants[variant], buttonSizes[size], className)
}

export const cardStyles =
  'rounded-3xl border-2 border-ink/10 bg-card p-5 text-card-foreground sm:p-6'

export const fieldLabelStyles = 'text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft'

export const inputStyles =
  'w-full rounded-2xl border-2 border-ink/15 bg-cream/60 px-4 py-3 text-base text-ink placeholder:text-ink-soft/80 ' +
  'transition-colors focus:border-ink focus:bg-card focus:outline-none focus:ring-4 focus:ring-ring/20 ' +
  'disabled:opacity-60'
