import { CircleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ErrorBanner({ message, className }: { message: string | null | undefined; className?: string }) {
  if (!message) return null
  return (
    <p
      role="alert"
      className={cn(
        'flex items-start gap-2.5 rounded-2xl border-2 border-coral/60 bg-coral/15 px-4 py-3 text-sm font-medium leading-relaxed text-ink',
        className,
      )}
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden="true" />
      <span>{message}</span>
    </p>
  )
}
