import Link from 'next/link'
import { cn } from '@/lib/utils'
import { EggMascot } from './egg-mascot'

type LogoSize = 'sm' | 'md' | 'xl'

const sizeStyles: Record<LogoSize, { badge: string; egg: string; text: string; gap: string }> = {
  sm: { badge: 'size-8 rounded-xl', egg: 'h-5', text: 'text-lg', gap: 'gap-2' },
  md: { badge: 'size-10 rounded-2xl', egg: 'h-6', text: 'text-2xl', gap: 'gap-2.5' },
  xl: { badge: 'size-14 rounded-2xl', egg: 'h-9', text: 'text-4xl sm:text-5xl', gap: 'gap-3' },
}

interface LogoProps {
  size?: LogoSize
  tone?: 'dark' | 'light'
  className?: string
}

// The wordmark plus a little egg badge. "tone=light" is used on the dark footer.
export function Logo({ size = 'md', tone = 'dark', className }: LogoProps) {
  const styles = sizeStyles[size]

  return (
    <span className={cn('inline-flex items-center font-display font-extrabold tracking-tight', styles.gap, className)}>
      <span
        className={cn(
          'grid shrink-0 -rotate-6 place-items-center border-2 border-ink bg-lavender shadow-[0_3px_0_0_var(--ink)]',
          styles.badge,
        )}
      >
        <EggMascot expression="suspicious" idle="none" blink={false} className={cn('w-auto', styles.egg)} />
      </span>
      <span className={cn('whitespace-nowrap', styles.text, tone === 'light' ? 'text-cream' : 'text-ink')}>
        The{' '}
        <span className={cn('relative inline-block', tone === 'light' ? 'text-coral' : 'text-coral-deep')}>
          Imposter
          <svg
            aria-hidden="true"
            viewBox="0 0 100 8"
            preserveAspectRatio="none"
            className="absolute -bottom-[0.18em] left-0 h-[0.28em] w-full text-butter"
          >
            <path d="M2 5Q26 1 50 4T98 3" stroke="currentColor" strokeWidth="3.4" fill="none" strokeLinecap="round" />
          </svg>
        </span>
      </span>
    </span>
  )
}

export function LogoLink({ className, size = 'md', tone = 'dark' }: LogoProps) {
  return (
    <Link href="/" className={cn('inline-flex items-center rounded-2xl', className)} aria-label="The Imposter — home">
      <Logo size={size} tone={tone} />
    </Link>
  )
}
